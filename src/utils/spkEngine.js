// Indeks Konsistensi Acak (Random Index) Saaty untuk n = 1..10
const RANDOM_INDEX = {
  1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12,
  6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
};

export function calculateAHP(criteria, pairwiseRows) {
  const n = criteria.length;
  const codes = criteria.map((c) => c.code);

  // 1. Susun matriks n x n dari data pairwise
  const matrix = codes.map((rCode) =>
    codes.map((cCode) => {
      if (rCode === cCode) return 1;
      const found = pairwiseRows.find(
        (p) => p.row_code === rCode && p.col_code === cCode
      );
      return found ? Number(found.value) : 1;
    })
  );

  // 2. Jumlah tiap kolom
  const colSums = codes.map((_, j) =>
    matrix.reduce((sum, row) => sum + row[j], 0)
  );

  // 3. Matriks Normalisasi & Bobot Prioritas (rata-rata baris)
  const normalizedMatrix = matrix.map((row) =>
    row.map((val, j) => (colSums[j] === 0 ? 0 : val / colSums[j]))
  );

  const weights = normalizedMatrix.map(
    (row) => row.reduce((sum, val) => sum + val, 0) / n
  );

  // 4. Weighted Sum Vector & Consistency Vector
  const weightedSum = matrix.map((row) =>
    row.reduce((sum, val, j) => sum + val * weights[j], 0)
  );

  const consistencyVector = weightedSum.map((ws, i) =>
    weights[i] === 0 ? 0 : ws / weights[i]
  );

  const lambdaMax =
    consistencyVector.reduce((sum, val) => sum + val, 0) / n;
  const ci = n > 1 ? (lambdaMax - n) / (n - 1) : 0;
  const ri = RANDOM_INDEX[n] || 1.12;
  const cr = ri === 0 ? 0 : ci / ri;

  const weightMap = {};
  codes.forEach((code, idx) => {
    weightMap[code] = weights[idx];
  });

  return {
    codes,
    matrix,
    colSums,
    normalizedMatrix,
    weights,
    weightMap,
    weightedSum,
    consistencyVector,
    lambdaMax,
    ci,
    ri,
    cr,
    isConsistent: cr <= 0.1
  };
}

export function calculateSAW(alternatives, weightMap) {
  if (!alternatives || alternatives.length === 0) {
    return { refs: {}, rows: [], ranked: [] };
  }

  // 1. Nilai acuan MIN (Cost) dan MAX (Benefit)
  const refs = {
    C1: Math.min(...alternatives.map((a) => Number(a.c1_price))),
    C2: Math.min(...alternatives.map((a) => Number(a.c2_distance))),
    C3: Math.max(...alternatives.map((a) => Number(a.c3_rating))),
    C4: Math.max(...alternatives.map((a) => Number(a.c4_menu_count))),
    C5: Math.max(...alternatives.map((a) => Number(a.c5_service_score)))
  };

  // 2. Normalisasi (R) & Matriks Terbobot (W * R)
  const rows = alternatives.map((alt) => {
    const r1 = Number(alt.c1_price) > 0 ? refs.C1 / Number(alt.c1_price) : 0;
    const r2 = Number(alt.c2_distance) > 0 ? refs.C2 / Number(alt.c2_distance) : 0;
    const r3 = refs.C3 > 0 ? Number(alt.c3_rating) / refs.C3 : 0;
    const r4 = refs.C4 > 0 ? Number(alt.c4_menu_count) / refs.C4 : 0;
    const r5 = refs.C5 > 0 ? Number(alt.c5_service_score) / refs.C5 : 0;

    const w1 = r1 * (weightMap.C1 || 0);
    const w2 = r2 * (weightMap.C2 || 0);
    const w3 = r3 * (weightMap.C3 || 0);
    const w4 = r4 * (weightMap.C4 || 0);
    const w5 = r5 * (weightMap.C5 || 0);

    const score = w1 + w2 + w3 + w4 + w5;

    return {
      ...alt,
      r: { C1: r1, C2: r2, C3: r3, C4: r4, C5: r5 },
      w: { C1: w1, C2: w2, C3: w3, C4: w4, C5: w5 },
      score
    };
  });

  // 3. Urutkan dari skor tertinggi untuk menentukan ranking
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const rankMap = {};
  sorted.forEach((item, index) => {
    rankMap[item.code] = index + 1;
  });

  const rowsWithRank = rows.map((row) => ({
    ...row,
    rank: rankMap[row.code]
  }));

  const ranked = sorted.map((row, index) => ({
    ...row,
    rank: index + 1
  }));

  return { refs, rows: rowsWithRank, ranked };
}