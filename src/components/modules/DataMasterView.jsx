import { useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { DataTable } from '../ui/DataTable';
import { formatPercent, formatRupiah } from '../../utils/formatters';

export function DataMasterView({
  criteria,
  alternatives,
  ahpResult,
  saving,
  onAddAlternative,
  onDeleteAlternative
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newAlt, setNewAlt] = useState({
    code: '',
    name: '',
    c1_price: '',
    c2_distance: '',
    c3_rating: '',
    c4_menu_count: '',
    c5_dine_in: 1
  });

  const filteredAlternatives = alternatives.filter(
    (a) =>
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await onAddAlternative({
      ...newAlt,
      code: newAlt.code || `A${alternatives.length + 1}`,
      c5_dine_in: Number(newAlt.c5_dine_in)
    });
    if (success) {
      setNewAlt({
        code: '',
        name: '',
        c1_price: '',
        c2_distance: '',
        c3_rating: '',
        c4_menu_count: '',
        c5_dine_in: 1
      });
      setShowAddForm(false);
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
                <input
                  type="text"
                  placeholder={`Kode (misal A${alternatives.length + 1})`}
                  value={newAlt.code}
                  onChange={(e) => setNewAlt({ ...newAlt, code: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
                <input
                  type="text"
                  required
                  placeholder="Nama Tempat Makan *"
                  value={newAlt.name}
                  onChange={(e) => setNewAlt({ ...newAlt, name: e.target.value })}
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg md:col-span-3 focus:outline-none focus:border-[#EA580C]"
                />
                <input
                  type="number"
                  required
                  placeholder="C1: Harga (Rp) *"
                  value={newAlt.c1_price}
                  onChange={(e) =>
                    setNewAlt({ ...newAlt, c1_price: e.target.value })
                  }
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
                <input
                  type="number"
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
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    placeholder="C4: Jml Menu *"
                    value={newAlt.c4_menu_count}
                    onChange={(e) =>
                      setNewAlt({ ...newAlt, c4_menu_count: e.target.value })
                    }
                    className="w-1/2 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                  <select
                    value={newAlt.c5_dine_in}
                    onChange={(e) =>
                      setNewAlt({
                        ...newAlt,
                        c5_dine_in: Number(e.target.value)
                      })
                    }
                    className="w-1/2 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  >
                    <option value={1}>Dine-In: Tersedia (1)</option>
                    <option value={0}>Dine-In: Tidak (0)</option>
                  </select>
                </div>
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
              { label: 'C5 Dine-In', align: 'center' },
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
                      Number(alt.c5_dine_in) === 1 ? 'benefit' : 'neutral'
                    }
                  >
                    {Number(alt.c5_dine_in) === 1
                      ? 'Tersedia (1)'
                      : 'Tidak (0)'}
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
    </div>
  );
}