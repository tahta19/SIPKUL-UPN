import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { calculateAHP, calculateSAW } from './utils/spkEngine';
import {
  LayoutDashboard,
  Database,
  Scale,
  Calculator,
  SlidersHorizontal,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Award,
  Search
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';

const SAATY_OPTIONS = [
  { val: 9, label: '9 - Mutlak lebih penting' },
  { val: 7, label: '7 - Sangat lebih penting' },
  { val: 5, label: '5 - Lebih penting' },
  { val: 3, label: '3 - Sedikit lebih penting' },
  { val: 1, label: '1 - Sama penting' },
  { val: 0.333333, label: '1/3 (0.33) - Sedikit kurang penting' },
  { val: 0.2, label: '1/5 (0.20) - Kurang penting' },
  { val: 0.142857, label: '1/7 (0.14) - Sangat kurang penting' },
  { val: 0.111111, label: '1/9 (0.11) - Mutlak kurang penting' }
];

export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [criteria, setCriteria] = useState([]);
  const [pairwise, setPairwise] = useState([]);
  const [alternatives, setAlternatives] = useState([]);

  // State Form Tambah Alternatif
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newAlt, setNewAlt] = useState({
    code: '',
    name: '',
    c1_price: '',
    c2_distance: '',
    c3_rating: '',
    c4_menu_count: '',
    c5_service_score: 3
  });

  // State Tab SAW
  const [sawStep, setSawStep] = useState('R');

  // State Simulator Sensitivitas
  const [simWeights, setSimWeights] = useState(null);

  // Ambil data awal dari Supabase
  const fetchData = async () => {
    setLoading(true);
    const [critRes, pairRes, altRes] = await Promise.all([
      supabase.from('criteria').select('*').order('id', { ascending: true }),
      supabase.from('pairwise_comparisons').select('*'),
      supabase.from('alternatives').select('*').order('id', { ascending: true })
    ]);

    if (critRes.data) setCriteria(critRes.data);
    if (pairRes.data) setPairwise(pairRes.data);
    if (altRes.data) setAlternatives(altRes.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Kalkulasi AHP & SAW real-time
  const ahpResult = useMemo(() => {
    if (criteria.length === 0) return null;
    return calculateAHP(criteria, pairwise);
  }, [criteria, pairwise]);

  const sawResult = useMemo(() => {
    if (!ahpResult || alternatives.length === 0) return null;
    return calculateSAW(alternatives, ahpResult.weightMap);
  }, [alternatives, ahpResult]);

  // Sinkronkan slider sensitivitas dengan bobot AHP asli
  useEffect(() => {
    if (ahpResult?.weightMap) {
      setSimWeights({ ...ahpResult.weightMap });
    }
  }, [ahpResult]);

  // Hasil SAW untuk simulasi sensitivitas
  const simSawResult = useMemo(() => {
    if (!simWeights || alternatives.length === 0) return null;
    return calculateSAW(alternatives, simWeights);
  }, [alternatives, simWeights]);

  // Handler ubah nilai pairwise di matriks AHP (otomatis hitung kebalikannya)
  const handlePairwiseChange = (rowCode, colCode, newVal) => {
    const val = Number(newVal);
    const reciprocal = Number((1 / val).toFixed(6));

    setPairwise((prev) =>
      prev.map((item) => {
        if (item.row_code === rowCode && item.col_code === colCode) {
          return { ...item, value: val };
        }
        if (item.row_code === colCode && item.col_code === rowCode) {
          return { ...item, value: reciprocal };
        }
        return item;
      })
    );
  };

  // Simpan perubahan pairwise & bobot ke Supabase
  const saveAhpToDatabase = async () => {
    if (!ahpResult) return;
    setSaving(true);
    try {
      for (const item of pairwise) {
        await supabase
          .from('pairwise_comparisons')
          .update({ value: item.value })
          .eq('row_code', item.row_code)
          .eq('col_code', item.col_code);
      }
      for (const crit of criteria) {
        await supabase
          .from('criteria')
          .update({ ahp_weight: Number(ahpResult.weightMap[crit.code].toFixed(6)) })
          .eq('code', crit.code);
      }
      alert('Matriks Pairwise dan Bobot AHP berhasil disimpan ke Supabase!');
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    }
    setSaving(false);
  };

  // Tambah alternatif baru ke Supabase
  const handleAddAlternative = async (e) => {
    e.preventDefault();
    const nextCode = newAlt.code || `A${alternatives.length + 1}`;
    setSaving(true);
    const { error } = await supabase.from('alternatives').insert([
      {
        code: nextCode,
        name: newAlt.name,
        c1_price: Number(newAlt.c1_price),
        c2_distance: Number(newAlt.c2_distance),
        c3_rating: Number(newAlt.c3_rating),
        c4_menu_count: Number(newAlt.c4_menu_count),
        c5_service_score: Number(newAlt.c5_service_score)
      }
    ]);
    setSaving(false);

    if (error) {
      alert('Error tambah data: ' + error.message);
    } else {
      setNewAlt({
        code: '',
        name: '',
        c1_price: '',
        c2_distance: '',
        c3_rating: '',
        c4_menu_count: '',
        c5_service_score: 3
      });
      setShowAddForm(false);
      fetchData();
    }
  };

  // Hapus alternatif dari Supabase
  const handleDeleteAlternative = async (id, name) => {
    if (!window.confirm(`Hapus "${name}" dari database?`)) return;
    await supabase.from('alternatives').delete().eq('id', id);
    fetchData();
  };

  // Handler ubah slider sensitivitas (auto-normalize total = 1)
  const handleSliderChange = (targetCode, newVal) => {
    const val = Math.min(0.95, Math.max(0.01, Number(newVal)));
    const remaining = 1 - val;
    const otherCodes = Object.keys(simWeights).filter((k) => k !== targetCode);
    const otherSum = otherCodes.reduce((sum, k) => sum + simWeights[k], 0);

    const updated = { [targetCode]: val };
    otherCodes.forEach((k) => {
      updated[k] =
        otherSum > 0
          ? (simWeights[k] / otherSum) * remaining
          : remaining / otherCodes.length;
    });
    setSimWeights(updated);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-700 font-medium">
        Memuat data SIPKUL-UPN dari Supabase...
      </div>
    );
  }

  const top1 = sawResult?.ranked?.[0];
  const filteredAlternatives = alternatives.filter(
    (a) =>
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800 font-sans">
      {/* SIDEBAR KIRI */}
      <aside className="w-64 bg-[#0F172A] text-slate-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#EA580C] flex items-center justify-center text-white font-bold text-lg">
              S
            </div>
            <div>
              <h1 className="text-white font-bold tracking-tight text-lg">
                SIPKUL-UPN
              </h1>
              <p className="text-xs text-slate-400">SPK Kuliner AHP–SAW</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {[
            { id: 'dashboard', label: '1. Dashboard', icon: LayoutDashboard },
            { id: 'master', label: '2. Data Master', icon: Database },
            { id: 'ahp', label: '3. Pembobotan AHP', icon: Scale },
            { id: 'saw', label: '4. Perhitungan SAW', icon: Calculator },
            { id: 'evaluasi', label: '5. Hasil & Sensitivitas', icon: SlidersHorizontal }
          ].map((item) => {
            const Icon = item.icon;
            const active = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-[#EA580C] text-white shadow-sm'
                    : 'hover:bg-slate-800/70 text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          Terhubung ke <span className="text-emerald-400 font-semibold">Supabase Cloud</span>
        </div>
      </aside>

      {/* AREA KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* HEADER ATAS */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {activeMenu === 'dashboard' && 'Dashboard Ringkasan Keputusan'}
              {activeMenu === 'master' && 'Manajemen Data Master (Kriteria & Alternatif)'}
              {activeMenu === 'ahp' && 'Modul Pembobotan Kriteria (AHP White-Box)'}
              {activeMenu === 'saw' && 'Modul Perhitungan Pemeringkatan (SAW White-Box)'}
              {activeMenu === 'evaluasi' && 'Hasil Akhir & Analisis Sensitivitas'}
            </h2>
            <p className="text-xs text-slate-500">
              Studi Kasus: Pemilihan Tempat Makan Sekitar Kampus UPN &quot;Veteran&quot; Jawa Timur
            </p>
          </div>

          <div className="flex items-center gap-3">
            {ahpResult && (
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  ahpResult.isConsistent
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {ahpResult.isConsistent ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                CR: {ahpResult.cr.toFixed(4)} ({ahpResult.isConsistent ? 'KONSISTEN' : 'TIDAK KONSISTEN'})
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
              {alternatives.length} Alternatif Aktif
            </span>
          </div>
        </header>

        {/* ISI HALAMAN */}
        <main className="p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* ================= MENU 1: DASHBOARD ================= */}
          {activeMenu === 'dashboard' && ahpResult && sawResult && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs font-medium text-slate-500">Total Kriteria</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{criteria.length} Kriteria</p>
                  <p className="text-xs text-slate-500 mt-1">2 Cost • 3 Benefit</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs font-medium text-slate-500">Total Alternatif</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{alternatives.length} Tempat</p>
                  <p className="text-xs text-slate-500 mt-1">Tersimpan di Supabase</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs font-medium text-slate-500">Consistency Ratio (CR)</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
                    {ahpResult.cr.toFixed(4)}
                  </p>
                  <p className="text-xs text-emerald-600 mt-1">Batas Syarat: ≤ 0,1000</p>
                </div>
                <div className="bg-orange-50/70 p-5 rounded-xl border border-orange-200">
                  <p className="text-xs font-semibold text-[#EA580C] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Rekomendasi Peringkat #1
                  </p>
                  <p className="text-base font-bold text-slate-900 mt-1 truncate">
                    {top1 ? `${top1.code} - ${top1.name}` : '-'}
                  </p>
                  <p className="text-xs font-semibold text-slate-700 mt-1 tabular-nums">
                    Skor Preferensi (Vi): {top1 ? top1.score.toFixed(4) : '-'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200">
                  <h3 className="font-bold text-slate-900 text-sm mb-4">
                    Bobot Prioritas Kriteria (Hasil AHP)
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={criteria.map((c) => ({
                          name: `${c.code} (${c.name})`,
                          bobot: Number(((ahpResult.weightMap[c.code] || 0) * 100).toFixed(2))
                        }))}
                        layout="vertical"
                        margin={{ left: 20, right: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis type="number" unit="%" tick={{ fontSize: 12 }} />
                        <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(v) => `${v}%`} />
                        <Bar dataKey="bobot" fill="#EA580C" radius={[0, 6, 6, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200">
                  <h3 className="font-bold text-slate-900 text-sm mb-4">
                    Top 5 Rekomendasi Tempat Makan (Skor SAW)
                  </h3>
                  <div className="space-y-3">
                    {sawResult.ranked.slice(0, 5).map((item) => (
                      <div
                        key={item.code}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/80"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              item.rank === 1
                                ? 'bg-[#EA580C] text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            #{item.rank}
                          </span>
                          <div className="truncate">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              Rp {Number(item.c1_price).toLocaleString('id-ID')} • {item.c2_distance}m • ★ {item.c3_rating}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-sm text-slate-900 tabular-nums ml-3">
                          {item.score.toFixed(4)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= MENU 2: DATA MASTER ================= */}
          {activeMenu === 'master' && (
            <div className="space-y-6">
              {/* Tabel Kriteria */}
              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h3 className="font-bold text-slate-900 text-sm mb-3">
                  Daftar Kriteria & Skala Penilaian
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Nama Kriteria</th>
                        <th className="py-3 px-4">Atribut</th>
                        <th className="py-3 px-4">Definisi & Skala Penilaian</th>
                        <th className="py-3 px-4 text-right">Bobot AHP</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {criteria.map((c) => (
                        <tr key={c.code}>
                          <td className="py-3 px-4 font-bold">{c.code}</td>
                          <td className="py-3 px-4 font-medium">{c.name}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${
                                c.attribute === 'cost'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {c.attribute}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 text-xs">{c.scale_description}</td>
                          <td className="py-3 px-4 text-right font-bold text-[#EA580C] tabular-nums">
                            {((ahpResult?.weightMap[c.code] || 0) * 100).toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabel & Form Alternatif */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Cari kode atau nama tempat..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#EA580C] hover:bg-orange-700 text-white text-sm font-semibold rounded-lg transition"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Alternatif Baru
                  </button>
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleAddAlternative}
                    className="p-4 bg-orange-50/60 border border-orange-200 rounded-xl space-y-4"
                  >
                    <h4 className="font-bold text-sm text-slate-900">
                      Input Data Tempat Makan Baru (Otomatis Tersimpan ke Supabase)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder={`Kode (misal A${alternatives.length + 1})`}
                        value={newAlt.code}
                        onChange={(e) => setNewAlt({ ...newAlt, code: e.target.value })}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nama Tempat Makan *"
                        value={newAlt.name}
                        onChange={(e) => setNewAlt({ ...newAlt, name: e.target.value })}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg md:col-span-3"
                      />
                      <input
                        type="number"
                        required
                        placeholder="C1: Harga (Rp) *"
                        value={newAlt.c1_price}
                        onChange={(e) => setNewAlt({ ...newAlt, c1_price: e.target.value })}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        required
                        placeholder="C2: Jarak (meter) *"
                        value={newAlt.c2_distance}
                        onChange={(e) => setNewAlt({ ...newAlt, c2_distance: e.target.value })}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="5"
                        required
                        placeholder="C3: Rating (1.0 - 5.0) *"
                        value={newAlt.c3_rating}
                        onChange={(e) => setNewAlt({ ...newAlt, c3_rating: e.target.value })}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          required
                          placeholder="C4: Jml Menu *"
                          value={newAlt.c4_menu_count}
                          onChange={(e) => setNewAlt({ ...newAlt, c4_menu_count: e.target.value })}
                          className="w-1/2 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                        />
                        <select
                          value={newAlt.c5_service_score}
                          onChange={(e) => setNewAlt({ ...newAlt, c5_service_score: e.target.value })}
                          className="w-1/2 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              Layanan: {n}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-1.5 text-sm text-slate-600 hover:bg-slate-200 rounded-lg"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-1.5 text-sm bg-[#EA580C] text-white font-semibold rounded-lg"
                      >
                        {saving ? 'Menyimpan...' : 'Simpan ke Database'}
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto max-h-[500px]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200 sticky top-0">
                      <tr>
                        <th className="py-3 px-4">Kode</th>
                        <th className="py-3 px-4">Nama Tempat Makan</th>
                        <th className="py-3 px-4 text-right">C1 Harga</th>
                        <th className="py-3 px-4 text-right">C2 Jarak</th>
                        <th className="py-3 px-4 text-right">C3 Rating</th>
                        <th className="py-3 px-4 text-right">C4 Menu</th>
                        <th className="py-3 px-4 text-right">C5 Layanan</th>
                        <th className="py-3 px-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAlternatives.map((alt) => (
                        <tr key={alt.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-4 font-bold">{alt.code}</td>
                          <td className="py-2.5 px-4 font-medium">{alt.name}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums">
                            Rp {Number(alt.c1_price).toLocaleString('id-ID')}
                          </td>
                          <td className="py-2.5 px-4 text-right tabular-nums">{alt.c2_distance} m</td>
                          <td className="py-2.5 px-4 text-right tabular-nums">{alt.c3_rating}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums">{alt.c4_menu_count}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums">{alt.c5_service_score}</td>
                          <td className="py-2.5 px-4 text-center">
                            <button
                              onClick={() => handleDeleteAlternative(alt.id, alt.name)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                              title="Hapus Alternatif"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= MENU 3: PEMBOBOTAN AHP ================= */}
          {activeMenu === 'ahp' && ahpResult && (
            <div className="space-y-6">
              {/* Step 1: Input Pairwise Matrix */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">
                      Step 1: Matriks Perbandingan Berpasangan (Input Skala Saaty 1–9)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Ubah dropdown di segitiga kanan atas; nilai kebalikan (resiprokal) dan bobot otomatis terhitung.
                    </p>
                  </div>
                  <button
                    onClick={saveAhpToDatabase}
                    disabled={saving || !ahpResult.isConsistent}
                    className="px-4 py-2 bg-[#EA580C] disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg transition"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan Bobot ke Database'}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-slate-200">
                    <thead className="bg-slate-900 text-white text-xs">
                      <tr>
                        <th className="p-3 text-left">Kriteria</th>
                        {criteria.map((c) => (
                          <th key={c.code} className="p-3 text-right">
                            {c.code} ({c.name})
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {criteria.map((rowCrit, i) => (
                        <tr key={rowCrit.code}>
                          <td className="p-3 font-bold bg-slate-50">
                            {rowCrit.code} - {rowCrit.name}
                          </td>
                          {criteria.map((colCrit, j) => {
                            const val = ahpResult.matrix[i][j];
                            if (i === j) {
                              return (
                                <td
                                  key={colCrit.code}
                                  className="p-3 text-right bg-slate-100 font-semibold text-slate-500 tabular-nums"
                                >
                                  1.0000
                                </td>
                              );
                            }
                            if (i < j) {
                              return (
                                <td key={colCrit.code} className="p-2 text-right">
                                  <select
                                    value={val}
                                    onChange={(e) =>
                                      handlePairwiseChange(rowCrit.code, colCrit.code, e.target.value)
                                    }
                                    className="px-2 py-1.5 border border-orange-300 bg-orange-50/40 rounded text-xs font-semibold text-slate-900"
                                  >
                                    {SAATY_OPTIONS.map((opt) => (
                                      <option key={opt.val} value={opt.val}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              );
                            }
                            return (
                              <td
                                key={colCrit.code}
                                className="p-3 text-right text-slate-600 tabular-nums"
                              >
                                {val.toFixed(4)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                      <tr className="bg-slate-100 font-bold">
                        <td className="p-3">JUMLAH KOLOM</td>
                        {ahpResult.colSums.map((sum, idx) => (
                          <td key={idx} className="p-3 text-right tabular-nums">
                            {sum.toFixed(4)}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step 2: Normalisasi & Eigenvector */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  Step 2: Matriks Normalisasi & Bobot Prioritas (Eigenvector)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-slate-200">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b">
                      <tr>
                        <th className="p-3 text-left">Kriteria</th>
                        {criteria.map((c) => (
                          <th key={c.code} className="p-3 text-right">
                            {c.code}
                          </th>
                        ))}
                        <th className="p-3 text-right bg-orange-50 text-[#EA580C]">
                          Bobot Prioritas (W)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {criteria.map((c, i) => (
                        <tr key={c.code}>
                          <td className="p-3 font-semibold">{c.code} - {c.name}</td>
                          {ahpResult.normalizedMatrix[i].map((val, j) => (
                            <td key={j} className="p-3 text-right tabular-nums">
                              {val.toFixed(4)}
                            </td>
                          ))}
                          <td className="p-3 text-right font-bold bg-orange-50/60 text-[#EA580C] tabular-nums">
                            {ahpResult.weights[i].toFixed(4)} ({(ahpResult.weights[i] * 100).toFixed(2)}%)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Step 3 & 4: Uji Konsistensi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Step 3: Weighted Sum & Consistency Vector
                  </h3>
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="p-2.5 text-left">Kriteria</th>
                        <th className="p-2.5 text-right">Weighted Sum</th>
                        <th className="p-2.5 text-right">Consistency Vec</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {criteria.map((c, i) => (
                        <tr key={c.code}>
                          <td className="p-2.5 font-medium">{c.code}</td>
                          <td className="p-2.5 text-right tabular-nums">
                            {ahpResult.weightedSum[i].toFixed(4)}
                          </td>
                          <td className="p-2.5 text-right tabular-nums">
                            {ahpResult.consistencyVector[i].toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Step 4: Pengujian Rasio Konsistensi (CR ≤ 0,10)
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-500">Lambda Maks (λmaks)</span>
                      <p className="font-bold text-base tabular-nums">{ahpResult.lambdaMax.toFixed(4)}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-500">Random Index (RI, n={criteria.length})</span>
                      <p className="font-bold text-base tabular-nums">{ahpResult.ri.toFixed(2)}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-500">Consistency Index (CI)</span>
                      <p className="font-bold text-base tabular-nums">{ahpResult.ci.toFixed(4)}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-500">Consistency Ratio (CR)</span>
                      <p className="font-bold text-base tabular-nums">{ahpResult.cr.toFixed(4)}</p>
                    </div>
                  </div>
                  <div
                    className={`p-3.5 rounded-lg text-xs font-semibold ${
                      ahpResult.isConsistent
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}
                  >
                    {ahpResult.isConsistent
                      ? `VALID & KONSISTEN: Nilai CR (${ahpResult.cr.toFixed(4)}) ≤ 0,10. Bobot siap digunakan pada tahap SAW.`
                      : `TIDAK KONSISTEN: Nilai CR (${ahpResult.cr.toFixed(4)}) > 0,10. Silakan perbaiki perbandingan pada Step 1.`}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= MENU 4: PERHITUNGAN SAW ================= */}
          {activeMenu === 'saw' && sawResult && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  {[
                    { id: 'X', label: '1. Matriks Keputusan (X)' },
                    { id: 'R', label: '2. Matriks Ternormalisasi (R)' },
                    { id: 'V', label: '3. Matriks Terbobot & Skor (Vi)' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSawStep(tab.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                        sawStep === tab.id
                          ? 'bg-[#EA580C] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <div className="text-xs text-slate-500">
                  Acuan: MIN C1={sawResult.refs.C1?.toLocaleString('id-ID')} | MIN C2={sawResult.refs.C2}m | MAX C3={sawResult.refs.C3} | MAX C4={sawResult.refs.C4} | MAX C5={sawResult.refs.C5}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[560px]">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-900 text-white text-xs sticky top-0">
                    <tr>
                      <th className="p-3">Kode</th>
                      <th className="p-3">Nama Tempat Makan</th>
                      <th className="p-3 text-right">C1 (Harga)</th>
                      <th className="p-3 text-right">C2 (Jarak)</th>
                      <th className="p-3 text-right">C3 (Rating)</th>
                      <th className="p-3 text-right">C4 (Menu)</th>
                      <th className="p-3 text-right">C5 (Layanan)</th>
                      {sawStep === 'V' && (
                        <>
                          <th className="p-3 text-right bg-[#EA580C]">Nilai Preferensi (Vi)</th>
                          <th className="p-3 text-center bg-[#EA580C]">Rank</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sawResult.rows.map((row) => (
                      <tr key={row.code} className="hover:bg-slate-50">
                        <td className="p-3 font-bold">{row.code}</td>
                        <td className="p-3 font-medium">{row.name}</td>
                        {sawStep === 'X' && (
                          <>
                            <td className="p-3 text-right tabular-nums">
                              {Number(row.c1_price).toLocaleString('id-ID')}
                            </td>
                            <td className="p-3 text-right tabular-nums">{row.c2_distance}</td>
                            <td className="p-3 text-right tabular-nums">{row.c3_rating}</td>
                            <td className="p-3 text-right tabular-nums">{row.c4_menu_count}</td>
                            <td className="p-3 text-right tabular-nums">{row.c5_service_score}</td>
                          </>
                        )}
                        {sawStep === 'R' && (
                          <>
                            <td className="p-3 text-right tabular-nums">{row.r.C1.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.r.C2.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.r.C3.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.r.C4.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.r.C5.toFixed(4)}</td>
                          </>
                        )}
                        {sawStep === 'V' && (
                          <>
                            <td className="p-3 text-right tabular-nums">{row.w.C1.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.w.C2.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.w.C3.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.w.C4.toFixed(4)}</td>
                            <td className="p-3 text-right tabular-nums">{row.w.C5.toFixed(4)}</td>
                            <td className="p-3 text-right font-bold text-[#EA580C] tabular-nums">
                              {row.score.toFixed(4)}
                            </td>
                            <td className="p-3 text-center font-bold">#{row.rank}</td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= MENU 5: HASIL & SENSITIVITAS ================= */}
          {activeMenu === 'evaluasi' && sawResult && simSawResult && simWeights && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Panel Kiri: Slider Bobot */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5 h-fit">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">
                    Simulator Sensitivitas Bobot
                  </h3>
                  <button
                    onClick={() => setSimWeights({ ...ahpResult.weightMap })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Geser bobot salah satu kriteria. Sistem otomatis menyeimbangkan kriteria lain agar total bobot tetap <strong>1,0000 (100%)</strong>.
                </p>

                <div className="space-y-4">
                  {criteria.map((c) => (
                    <div key={c.code} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{c.code} - {c.name}</span>
                        <span className="text-[#EA580C] tabular-nums">
                          {(simWeights[c.code] * 100).toFixed(2)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.01"
                        max="0.90"
                        step="0.01"
                        value={simWeights[c.code] || 0}
                        onChange={(e) => handleSliderChange(c.code, e.target.value)}
                        className="w-full accent-[#EA580C]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Panel Kanan: Perbandingan Peringkat */}
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h3 className="font-bold text-slate-900 text-sm">
                  Perbandingan Peringkat Awal (AHP) vs. Hasil Simulasi
                </h3>
                <div className="overflow-x-auto max-h-[560px]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-600 border-b sticky top-0">
                      <tr>
                        <th className="p-3">Kode</th>
                        <th className="p-3">Nama Tempat Makan</th>
                        <th className="p-3 text-center">Rank Awal</th>
                        <th className="p-3 text-center">Rank Simulasi</th>
                        <th className="p-3 text-right">Skor Simulasi</th>
                        <th className="p-3 text-center">Perubahan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {simSawResult.ranked.map((simItem) => {
                        const origItem = sawResult.rows.find((r) => r.code === simItem.code);
                        const diff = (origItem?.rank || simItem.rank) - simItem.rank;
                        return (
                          <tr key={simItem.code} className="hover:bg-slate-50">
                            <td className="p-3 font-bold">{simItem.code}</td>
                            <td className="p-3 font-medium">{simItem.name}</td>
                            <td className="p-3 text-center font-semibold text-slate-600">
                              #{origItem?.rank}
                            </td>
                            <td className="p-3 text-center font-bold text-slate-900">
                              #{simItem.rank}
                            </td>
                            <td className="p-3 text-right tabular-nums">
                              {simItem.score.toFixed(4)}
                            </td>
                            <td className="p-3 text-center">
                              {diff > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                  ▲ +{diff}
                                </span>
                              )}
                              {diff < 0 && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                                  ▼ {diff}
                                </span>
                              )}
                              {diff === 0 && (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                                  = Tetap
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}