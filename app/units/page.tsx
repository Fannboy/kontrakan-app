'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trash2, Plus, MapPin, Edit, X, Search } from 'lucide-react'

type Unit = { id: string; nama: string; lokasi: string; harga_sewa: number; status: string }

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')

  const [nama, setNama] = useState('')
  const [lokasi, setLokasi] = useState('')
  const [harga, setHarga] = useState('')
  const [editId, setEditId] = useState<string | null>(null)

  async function loadUnits() {
    setLoading(true)
    const { data } = await supabase.from('units').select('*').order('created_at')
    setUnits(data || [])
    setLoading(false)
  }

  useEffect(() => { loadUnits() }, [])

  async function simpanUnit(e: React.FormEvent) {
    e.preventDefault()
    if (!nama || !harga) return alert('Isi nama dan harga!')
    
    if (editId) {
      const { error } = await supabase.from('units').update({ 
        nama, lokasi, harga_sewa: Number(harga) 
      }).eq('id', editId)
      
      if (error) alert(error.message)
      else { resetForm(); loadUnits() }
    } else {
      const { error } = await supabase.from('units').insert({ 
        nama, lokasi, harga_sewa: Number(harga), status: 'kosong' 
      })
      if (error) alert(error.message)
      else { resetForm(); loadUnits() }
    }
  }

  function resetForm() {
    setNama(''); setLokasi(''); setHarga(''); setEditId(null)
  }

  function handleEdit(unit: Unit) {
    setNama(unit.nama)
    setLokasi(unit.lokasi || '')
    setHarga(unit.harga_sewa.toString())
    setEditId(unit.id)
    window.scrollTo(0, 0)
  }

  async function hapusUnit(id: string) {
    if (!confirm('Hapus unit ini?')) return
    await supabase.from('units').delete().eq('id', id)
    loadUnits()
  }

  const filteredUnits = units.filter(u => 
    u.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.lokasi && u.lokasi.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 animate-drop-in">Data Kontrakan</h1>
        <p className="text-slate-500 font-medium mt-1">Kelola daftar kontrakan beserta lokasinya.</p>
      </div>

      <div className={`p-6 rounded-3xl shadow-xl border mb-8 transition-colors duration-300 animate-drop-in ${editId ? 'bg-violet-50/80 border-violet-200 shadow-violet-200/50' : 'bg-white/80 backdrop-blur-md border-white shadow-slate-200/50'}`}>
        <form onSubmit={simpanUnit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Lokasi / Daerah</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all animate-overshoot" placeholder="Cth: Jl. Merdeka" value={lokasi} onChange={(e) => setLokasi(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">No. Pintu / Nama</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all animate-overshoot" placeholder="Cth: Pintu 01" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Harga Sewa (Rp)</label>
            <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all animate-overshoot" placeholder="800000" value={harga} onChange={(e) => setHarga(e.target.value)} />
          </div>
          <div className="flex gap-2">
            {/* Efek Brush Stroke & Squash */}
            <button type="submit" className={`flex-1 h-11 px-6 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md transform hover-stretch active-squash relative overflow-hidden group ${editId ? 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-emerald-200' : 'bg-gradient-to-r from-pink-500 to-violet-500 shadow-pink-200'}`}>
              {editId ? 'Simpan' : <><Plus size={18} /> Tambah</>}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="h-11 px-4 bg-white border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors active-squash">
                <X size={18} />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mb-4 relative animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          className="w-full h-12 pl-12 pr-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white/80 backdrop-blur-md shadow-sm transition-all font-medium"
          placeholder="Cari nama kontrakan atau lokasi..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/50 border border-white overflow-hidden animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="p-4 font-bold">No</th>
                <th className="p-4 font-bold">Lokasi</th>
                <th className="p-4 font-bold">Nama / Pintu</th>
                <th className="p-4 font-bold">Harga Sewa</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : filteredUnits.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500 font-medium">Kontrakan tidak ditemukan.</td></tr>
              ) : filteredUnits.map((unit, i) => (
                <tr 
                  key={unit.id} 
                  // Staggered Pop Effect (Tabel muncul berurutan)
                  className={`transition-colors duration-200 hover:bg-pink-50/40 animate-elastic-pop ${editId === unit.id ? 'bg-violet-50/60' : ''}`}
                  style={{ animationDelay: `${0.3 + (i * 0.05)}s` }}
                >
                  <td className="p-4 text-slate-500 whitespace-nowrap font-medium">{i + 1}</td>
                  <td className="p-4 text-slate-700 font-bold flex items-center gap-2 whitespace-nowrap">
                    <MapPin size={16} className="text-pink-500" /> {unit.lokasi || '-'}
                  </td>
                  <td className="p-4 font-bold text-slate-800 whitespace-nowrap">{unit.nama}</td>
                  <td className="p-4 text-slate-700 whitespace-nowrap font-medium">Rp {unit.harga_sewa.toLocaleString('id-ID')}</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${unit.status === 'terisi' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {unit.status}
                    </span>
                  </td>
                  <td className="p-4 text-right flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(unit)} className="p-2 text-violet-500 hover:bg-violet-50 rounded-xl transition-colors active-squash" title="Edit">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => hapusUnit(unit.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors active-squash" title="Hapus">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}