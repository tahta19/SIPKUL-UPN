import { useState, useMemo } from 'react';
import { Plus, Trash2, Search, Award, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import {
  formatDecimal,
  formatPercent,
  formatRupiah,
  PRICE_OPTIONS,
  PARKING_OPTIONS,
  formatParkingLabel
} from '../../utils/formatters';

export function DataMasterView({
  criteria,
  alternatives,
  ahpResult,
  saving,
  onAddAlternative,
  onDeleteAlternative,
  onGoToRanking
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalResult, setModalResult] = useState(null);
  const [newAlt, setNewAlt] = useState({
    name: '',
    c1_price: 25000,
    c2_distance: '',
    c3_rating: '',
    c4_menu_count: '',
    c5_parking_score: 3
  });

  // Hitung kode otomatis dari angka terbesar yang ada di database (misal A34 -> A35)
  const nextCode = useMemo(() => {
    if (!alternatives || alternatives.length === 0) return 'A1';
    const maxNum = alternatives.reduce((max, alt) => {
      const match = String(alt.code || '').match(/\d+/);
      const num = match ? parseInt(match[0], 10) : 0;
      return num > max ? num : max;
    }, 0);
    return `A${maxNum + 1}`;
  }, [alternatives]);

  const filteredAlternatives = alternatives.filter(
    (a) =>
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    const distance = Number(newAlt.c2_distance);
    const rating = Number(newAlt.c3_rating);
    const menuCount = Number(newAlt.c4_menu_count);

    // Validasi tambahan agar tidak bisa 0 atau minus
    if (!newAlt.name.trim()) {
      alert('Nama Tempat Makan wajib diisi.');
      return;
    }
    if (distance <= 0) {
      alert('C2 (Jarak) harus lebih dari 0 meter.');
      return;
    }
    if (rating < 1 || rating > 5) {
      alert('C3 (Rating) harus berada di antara 1.0 hingga 5.0.');
      return;
    }
    if (menuCount <= 0) {
      alert('C4 (Jumlah Menu) harus lebih dari 0.');
      return;
    }

    const response = await onAddAlternative({
      ...newAlt,
      name: newAlt.name.trim(),
      code: nextCode,
      c1_price: Number(newAlt.c1_price),
      c2_distance: distance,
      c3_rating: rating,
      c4_menu_count: menuCount,
      c5_parking_score: Number(newAlt.c5_parking_score)
    });

    if (response?.success) {
      setNewAlt({
        name: '',
        c1_price: 25000,
        c2_distance: '',
        c3_rating: '',
        c4_menu_count: '',
        c5_parking_score: 3
      });
      setShowAddForm(false);

      if (response.result) {
        setModalResult({
          item: response.result,
          total: response.totalAlternatives
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Bagian 1: Tabel Kriteria */}
      <Card
        title="Daftar Kriteria & Skala Penilaian"
        subtitle="Atribut Cost & Benefit beserta bobot AHP aktif"
      >
        <DataTable
          maxHeight="max-h-none"
          headers={[
            { label: 'Kode' },
            { label: 'Nama Kriteria' },
            { label: 'Atribut' },
            { label: 'Definisi & Skala Penilaian' },
            { label: 'Bobot AHP', align: 'right' }
          ]}
        >
          {criteria.map((c) => (
            <tr key={c.code} className="hover:bg-slate-50/80">
              <td className="py-3 px-4 font-bold text-slate-900">{c.code}</td>
              <td className="py-3 px-4 font-medium text-slate-800">{c.name}</td>
              <td className="py-3 px-4">
                <Badge variant={c.attribute === 'cost' ? 'cost' : 'benefit'}>
                  {c.attribute.toUpperCase()}
                </Badge>
              </td>
              <td className="py-3 px-4 text-slate-600 text-xs">
                {c.scale_description}
              </td>
              <td className="py-3 px-4 text-right font-bold text-[#EA580C] tabular-nums">
                {formatPercent(ahpResult?.weightMap[c.code] || 0)}
              </td>
            </tr>
          ))}
        </DataTable>
      </Card>

      {/* Bagian 2: Tabel & Form Alternatif */}
      <Card
        title={`Data Alternatif Tempat Makan (${alternatives.length})`}
        subtitle="Kelola daftar tempat makan yang terhubung langsung ke Supabase"
        action={
          <Button onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="w-4 h-4" />
            Tambah Alternatif Baru
          </Button>
        }
      >
        <div className="space-y-4">
          {showAddForm && (
            <form
              onSubmit={handleSubmit}
              className="p-4 bg-orange-50/60 border border-orange-200 rounded-xl space-y-4"
            >
              <h4 className="font-bold text-sm text-slate-900">
                Input Data Tempat Makan Baru
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* Kode Otomatis & Tidak Bisa Diedit */}
                <input
                  type="text"
                  value={nextCode}
                  required
                  readOnly
                  disabled
                  title="Kode terisi otomatis berdasarkan nomor terakhir di database"
                  className="px-3 py-2 text-sm bg-slate-100 text-slate-600 font-bold border border-slate-300 rounded-lg cursor-not-allowed"
                />
                <input
                  type="text"
                  required
                  placeholder="Nama Tempat Makan *"
                  value={newAlt.name}
                  onChange={(e) => setNewAlt({ ...newAlt, name: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg md:col-span-3 focus:outline-none focus:border-[#EA580C]"
                />
                {/* Dropdown Range Harga Google Maps */}
                <select
                  required
                  value={newAlt.c1_price}
                  onChange={(e) =>
                    setNewAlt({ ...newAlt, c1_price: Number(e.target.value) })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                >
                  {PRICE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      C1: {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="C2: Jarak (meter) *"
                  value={newAlt.c2_distance}
                  onChange={(e) =>
                    setNewAlt({ ...newAlt, c2_distance: e.target.value })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  required
                  placeholder="C3: Rating (1.0 - 5.0) *"
                  value={newAlt.c3_rating}
                  onChange={(e) =>
                    setNewAlt({ ...newAlt, c3_rating: e.target.value })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="C4: Jml Menu *"
                  value={newAlt.c4_menu_count}
                  onChange={(e) =>
                    setNewAlt({ ...newAlt, c4_menu_count: e.target.value })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
                <select
                  required
                  value={newAlt.c5_parking_score}
                  onChange={(e) =>
                    setNewAlt({
                      ...newAlt,
                      c5_parking_score: Number(e.target.value)
                    })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg md:col-span-4 focus:outline-none focus:border-[#EA580C]"
                >
                  {PARKING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      C5 Parkir: {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowAddForm(false)}
                >
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan ke Database'}
                </Button>
              </div>
            </form>
          )}

          {/* Pencarian */}
          <div className="relative max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari kode atau nama tempat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
            />
          </div>

          {/* Tabel Alternatif */}
          <DataTable
            maxHeight="max-h-[480px]"
            headers={[
              { label: 'Kode' },
              { label: 'Nama Tempat Makan' },
              { label: 'C1 Harga', align: 'right' },
              { label: 'C2 Jarak', align: 'right' },
              { label: 'C3 Rating', align: 'right' },
              { label: 'C4 Menu', align: 'right' },
              { label: 'C5 Parkir', align: 'center' },
              { label: 'Aksi', align: 'center' }
            ]}
          >
            {filteredAlternatives.map((alt) => (
              <tr key={alt.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-4 font-bold text-slate-900">
                  {alt.code}
                </td>
                <td className="py-2.5 px-4 font-medium text-slate-800">
                  {alt.name}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">
                  {formatRupiah(alt.c1_price)}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">
                  {alt.c2_distance} m
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">
                  {alt.c3_rating}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">
                  {alt.c4_menu_count}
                </td>
                <td className="py-2.5 px-4 text-center">
                  <Badge
                    variant={
                      Number(alt.c5_parking_score) >= 3 ? 'benefit' : 'neutral'
                    }
                  >
                    {formatParkingLabel(alt.c5_parking_score, true)}
                  </Badge>
                </td>
                <td className="py-2.5 px-4 text-center">
                  <button
                    onClick={() => onDeleteAlternative(alt.id, alt.name)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    title="Hapus Alternatif"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      </Card>

      {/* Modal Hasil Perhitungan SAW setelah Tambah Alternatif */}
      {modalResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full overflow-hidden">
            {/* Header Modal */}
            <div className="p-5 bg-orange-50/70 border-b border-orange-100 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#EA580C] text-white flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Alternatif Berhasil Ditambahkan!
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {modalResult.item.code} - {modalResult.item.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalResult(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                title="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Isi Hasil Peringkat */}
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <p className="text-xs text-slate-500 font-medium">
                    Peringkat Saat Ini
                  </p>
                  <p className="text-2xl font-bold text-[#EA580C] mt-1 tabular-nums">
                    #{modalResult.item.rank}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    dari {modalResult.total} tempat
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                  <p className="text-xs text-slate-500 font-medium">
                    Nilai Preferensi (Vi)
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                    {formatDecimal(modalResult.item.score, 4)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Skor akhir SAW
                  </p>
                </div>
              </div>

              {/* Rincian Data Input & Nilai Terbobot */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
                <p className="font-semibold text-slate-700 mb-2">
                  Rincian Data & Nilai Terbobot:
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    C1 Harga ({formatRupiah(modalResult.item.c1_price)})
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatDecimal(modalResult.item.w.C1, 4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    C2 Jarak ({modalResult.item.c2_distance} m)
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatDecimal(modalResult.item.w.C2, 4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    C3 Rating (★ {modalResult.item.c3_rating})
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatDecimal(modalResult.item.w.C3, 4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    C4 Variasi Menu ({modalResult.item.c4_menu_count})
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatDecimal(modalResult.item.w.C4, 4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">
                    C5 Parkir ({formatParkingLabel(modalResult.item.c5_parking_score, true)})
                  </span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatDecimal(modalResult.item.w.C5, 4)}
                  </span>
                </div>
              </div>
            </div>

            {/* Tombol Aksi Modal */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setModalResult(null)}>
                Tutup
              </Button>
              <Button
                onClick={() => {
                  setModalResult(null);
                  if (onGoToRanking) onGoToRanking();
                }}
              >
                Lihat Pemeringkatan
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}