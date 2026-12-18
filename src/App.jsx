import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from './lib/supabaseClient';
import { calculateAHP, calculateSAW } from './utils/spkEngine';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { DashboardView } from './components/modules/DashboardView';
import { DataMasterView } from './components/modules/DataMasterView';
import { AhpView } from './components/modules/AhpView';
import { SawView } from './components/modules/SawView';
import { EvaluasiView } from './components/modules/EvaluasiView';

export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sawInitialStep, setSawInitialStep] = useState('R');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [criteria, setCriteria] = useState([]);
  const [pairwise, setPairwise] = useState([]);
  const [alternatives, setAlternatives] = useState([]);

  const fetchData = useCallback(async () => {
    const [critRes, pairRes, altRes] = await Promise.all([
      supabase.from('criteria').select('*').order('id', { ascending: true }),
      supabase.from('pairwise_comparisons').select('*'),
      supabase.from('alternatives').select('*').order('id', { ascending: true })
    ]);

    if (critRes.data) setCriteria(critRes.data);
    if (pairRes.data) setPairwise(pairRes.data);
    if (altRes.data) setAlternatives(altRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      supabase.from('criteria').select('*').order('id', { ascending: true }),
      supabase.from('pairwise_comparisons').select('*'),
      supabase.from('alternatives').select('*').order('id', { ascending: true })
    ]).then(([critRes, pairRes, altRes]) => {
      if (!isMounted) return;
      if (critRes.data) setCriteria(critRes.data);
      if (pairRes.data) setPairwise(pairRes.data);
      if (altRes.data) setAlternatives(altRes.data);
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const ahpResult = useMemo(() => {
    if (criteria.length === 0) return null;
    return calculateAHP(criteria, pairwise);
  }, [criteria, pairwise]);

  const sawResult = useMemo(() => {
    if (!ahpResult || alternatives.length === 0) return null;
    return calculateSAW(alternatives, ahpResult.weightMap);
  }, [alternatives, ahpResult]);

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

  const handleSaveAhp = async () => {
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
          .update({
            ahp_weight: Number(ahpResult.weightMap[crit.code].toFixed(6))
          })
          .eq('code', crit.code);
      }
      alert('Matriks Pairwise dan Bobot AHP berhasil disimpan ke Supabase!');
    } catch (err) {
      alert('Gagal menyimpan: ' + err.message);
    }
    setSaving(false);
  };

  const handleAddAlternative = async (newAlt) => {
    setSaving(true);
    const { data: inserted, error } = await supabase
      .from('alternatives')
      .insert([
        {
          code: newAlt.code,
          name: newAlt.name,
          c1_price: Number(newAlt.c1_price),
          c2_distance: Number(newAlt.c2_distance),
          c3_rating: Number(newAlt.c3_rating),
          c4_menu_count: Number(newAlt.c4_menu_count),
          c5_parking_score: Number(newAlt.c5_parking_score)
        }
      ])
      .select()
      .single();

    setSaving(false);

    if (error) {
      alert('Gagal menambah data: ' + error.message);
      return { success: false };
    }

    // Ambil data terbaru & hitung ulang agar modal langsung menampilkan ranking akurat
    const { data: latestAlts } = await supabase
      .from('alternatives')
      .select('*')
      .order('id', { ascending: true });

    if (latestAlts) {
      setAlternatives(latestAlts);
    }

    const targetCode = inserted?.code || newAlt.code;
    const freshSaw =
      ahpResult && latestAlts
        ? calculateSAW(latestAlts, ahpResult.weightMap)
        : null;
    const rankedItem = freshSaw?.ranked.find((item) => item.code === targetCode);

    return {
      success: true,
      result: rankedItem || null,
      totalAlternatives: latestAlts ? latestAlts.length : alternatives.length
    };
  };

  const handleDeleteAlternative = async (id, name) => {
    if (!window.confirm(`Hapus "${name}" dari database?`)) return;
    await supabase.from('alternatives').delete().eq('id', id);
    fetchData();
  };

  const handleGoToRanking = () => {
    setSawInitialStep('V');
    setActiveMenu('saw');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-slate-700 font-medium px-4 text-center">
        Memuat data SIPKUL-UPN dari Supabase...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800 font-sans">
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeMenu={activeMenu}
          ahpResult={ahpResult}
          totalAlternatives={alternatives.length}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeMenu === 'dashboard' && (
            <DashboardView
              criteria={criteria}
              alternatives={alternatives}
              ahpResult={ahpResult}
              sawResult={sawResult}
            />
          )}

          {activeMenu === 'master' && (
            <DataMasterView
              criteria={criteria}
              alternatives={alternatives}
              ahpResult={ahpResult}
              saving={saving}
              onAddAlternative={handleAddAlternative}
              onDeleteAlternative={handleDeleteAlternative}
              onGoToRanking={handleGoToRanking}
            />
          )}

          {activeMenu === 'ahp' && (
            <AhpView
              criteria={criteria}
              ahpResult={ahpResult}
              saving={saving}
              onPairwiseChange={handlePairwiseChange}
              onSaveAhp={handleSaveAhp}
            />
          )}

          {activeMenu === 'saw' && (
            <SawView sawResult={sawResult} initialStep={sawInitialStep} />
          )}

          {activeMenu === 'evaluasi' && (
            <EvaluasiView
              criteria={criteria}
              alternatives={alternatives}
              ahpResult={ahpResult}
              sawResult={sawResult}
            />
          )}
        </main>
      </div>
    </div>
  );
}