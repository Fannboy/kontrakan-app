'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User, Trash2, Save, Edit, X, Search } from 'lucide-react'

export default function TenantsPage() {
  const [tenants, setTenants] = useState<any[]>([])
  const [units, setUnits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [searchTerm, setSearchTerm] = useState('')

  const [nama, setNama] = useState('')
  const [noHp, setNoHp] = useState('')
  const [unitId, setUnitId] = useState('')
  const [tglMulai, setTglMulai] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [oldUnitId, setOldUnitId] = useState<string>('')
  
  // State untuk animasi error
  const [shake, setShake] = useState(false)

  async function loadData() {
    setLoading(true)
    const { data: tData } = await supabase.from('tenants').select('*, units(nama, lokasi)').order('created_at', { ascending: false })
    
    const { data: uData } = await supabase.from('units').select('*').or(`status.eq.kosong,id.eq.${unitId || '00000000-0000-0000-0000-000000000000'}`)
    
    setTenants(tData || [])
    setUnits(uData || [])
    setLoading(false)
  }

  useEffect(() => { loadData() }, [unitId])

  async function simpan(e: React.FormEvent) {
    e.preventDefault()
    if (!nama || !unitId || !tglMulai) {
      // Memicu screen shake jika form belum lengkap
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return alert('Isi form wajib!')
    }

    if (editId) {
      if (oldUnitId !== unitId) {
        await supabase.from('units').update({ status: 'kosong' }).eq('id', oldUnitId)
        await supabase.from('units').update({ status: 'terisi' }).eq('id', unitId)
      }
      
      const { error } = await supabase.from('tenants').update({ 
        nama, no_hp: noHp, unit_id: unitId, tgl_mulai: tglMulai 
      }).eq('id', editId)

      if (error) alert(error.message)
      else { resetForm(); loadData() }
    } else {
      const { error } = await supabase.from('tenants').insert({ nama, no_hp: noHp, unit_id: unitId, tgl_mulai: tglMulai, aktif: true })
      if (error) return alert(error.message)
      
      await supabase.from('units').update({ status: 'terisi' }).eq('id', unitId)
      resetForm(); loadData()
    }
  }

  function resetForm() {
    setNama(''); setNoHp(''); setUnitId(''); setTglMulai(''); setEditId(null); setOldUnitId('')
  }

  function handleEdit(t: any) {
    setNama(t.nama)
    setNoHp(t.no_hp || '')
    setUnitId(t.unit_id)
    setOldUnitId(t.unit_id)
    setTglMulai(t.tgl_mulai)
    setEditId(t.id)
    window.scrollTo(0, 0)
  }

  async function hapus(id: string, unitId: string) {
    if (!confirm('Hapus penyewa ini? Kontrakan akan menjadi kosong.')) return
    await supabase.from('tenants').delete().eq('id', id)
    await supabase.from('units').update({ status: 'kosong' }).eq('id', unitId)
    loadData()
  }

  const filteredTenants = tenants.filter(t => 
    t.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.no_hp && t.no_hp.includes(searchTerm))
  )

  return (
    <div className={`max-w-5xl mx-auto pb-10 transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 animate-drop-in">Data Penyewa</h1>
        <p className="text-slate-500 font-medium mt-1">Daftar orang yang menyewa kontrakan Anda.</p>
      </div>

      <div className={`p-6 rounded-3xl shadow-xl border mb-8 transition-colors duration-300 animate-drop-in ${editId ? 'bg-violet-50/80 border-violet-200 shadow-violet-200/50' : 'bg-white/80 backdrop-blur-md border-white shadow-slate-200/50'}`} style={{ animationDelay: '0.1s' }}>
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nama Penyewa</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all animate-overshoot" placeholder="Budi Santoso" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">No. HP</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all animate-overshoot" placeholder="0812345..." value={noHp} onChange={(e) => setNoHp(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Pilih Kontrakan</label>
            <select className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all font-medium animate-overshoot" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              <option value="">-- Pilih Kontrakan --</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.lokasi ? `${u.lokasi} - ${u.nama}` : u.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Tanggal Masuk</label>
            <input type="date" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all font-medium animate-overshoot" value={tglMulai} onChange={(e) => setTglMulai(e.target.value)} />
          </div>
          <div className="md:col-span-2 pt-2 flex gap-2">
            <button type="submit" className={`flex-1 md:flex-none h-11 px-6 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md transform hover-stretch active-squash ${editId ? 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-emerald-200' : 'bg-gradient-to-r from-pink-500 to-violet-500 shadow-pink-200'}`}>
              {editId ? 'Simpan Perubahan' : <><Save size={18} /> Simpan Penyewa</>}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="h-11 px-4 bg-white border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors active-squash">
                Batal <X size={18} className="ml-1" />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mb-4 relative animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-slate-400" />
        </div>
        <input
          type="text"
          className="w-full h-12 pl-12 pr-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white/80 backdrop-blur-md shadow-sm transition-all font-medium"
          placeholder="Cari nama penyewa atau nomor HP..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/50 border border-white overflow-hidden animate-drop-in" style={{ animationDelay: '0.3s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="p-4 font-bold">Nama Penyewa</th>
                <th className="p-4 font-bold">Kontak</th>
                <th className="p-4 font-bold">Kontrakan</th>
                <th className="p-4 font-bold">Tgl Masuk</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : filteredTenants.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Penyewa tidak ditemukan.</td></tr>
              ) : filteredTenants.map((t, i) => (
                <tr 
                  key={t.id} 
                  className={`transition-colors duration-200 hover:bg-pink-50/40 animate-elastic-pop ${editId === t.id ? 'bg-violet-50/60' : ''}`}
                  style={{ animationDelay: `${0.4 + (i * 0.05)}s` }}
                >
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-gradient-to-br from-pink-100 to-violet-100 p-2 rounded-xl text-violet-600 shadow-sm"><User size={18} /></div>
                    {t.nama}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{t.no_hp || '-'}</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="bg-white px-3 py-1.5 rounded-lg text-sm font-bold text-slate-700 border border-slate-100 shadow-sm">
                      {t.units?.lokasi ? `${t.units.lokasi} - ${t.units.nama}` : t.units?.nama}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{new Date(t.tgl_mulai).toLocaleDateString('id-ID')}</td>
                  <td className="p-4 text-right flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(t)} className="p-2 text-violet-500 hover:bg-violet-50 rounded-xl transition-colors active-squash" title="Edit">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => hapus(t.id, t.unit_id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors active-squash" title="Hapus">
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