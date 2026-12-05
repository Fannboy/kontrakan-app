'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Trash2, Plus, MapPin } from 'lucide-react'

type Unit = { id: string; nama: string; lokasi: string; harga_sewa: number; status: string }

export default function UnitsPage() {
  const [units, setUnits] = useState<Unit[]>([])
  const [nama, setNama] = useState('')
  const [lokasi, setLokasi] = useState('')
  const [harga, setHarga] = useState('')
  const [loading, setLoading] = useState(true)

  async function loadUnits() {
    setLoading(true)
    const { data } = await supabase.from('units').select('*').order('created_at')
    setUnits(data || [])
    setLoading(false)
  }

  useEffect(() => { loadUnits() }, [])

  async function tambahUnit(e: React.FormEvent) {
    e.preventDefault()
    if (!nama || !harga) return alert('Isi nama dan harga!')
    
    const { error } = await supabase.from('units').insert({ 
      nama, 
      lokasi, 
      harga_sewa: Number(harga), 
      status: 'kosong' 
    })
    
    if (error) alert(error.message)
    else { setNama(''); setLokasi(''); setHarga(''); loadUnits() }
  }

  async function hapusUnit(id: string) {
    if (!confirm('Hapus unit ini?')) return
    await supabase.from('units').delete().eq('id', id)
    loadUnits()
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Data Kontrakan</h1>
        <p className="text-slate-500 text-sm md:text-base mt-1">Kelola daftar kontrakan beserta lokasinya.</p>
      </div>

      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 md:mb-8">
        <form onSubmit={tambahUnit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Lokasi / Daerah</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Cth: Jl. Merdeka" value={lokasi} onChange={(e) => setLokasi(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">No. Pintu / Nama</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Cth: Pintu 01" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Harga Sewa (Rp)</label>
            <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="800000" value={harga} onChange={(e) => setHarga(e.target.value)} />
          </div>
          <div>
            <button type="submit" className="w-full h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md mt-2 md:mt-0">
              <Plus size={18} /> Tambah
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-semibold">No</th>
                <th className="p-4 font-semibold">Lokasi</th>
                <th className="p-4 font-semibold">Nama / Pintu</th>
                <th className="p-4 font-semibold">Harga Sewa</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500">Memuat data...</td></tr>
              ) : units.map((unit, i) => (
                <tr key={unit.id} className="hover:bg-slate-50/50">
                  <td className="p-4 text-slate-500 whitespace-nowrap">{i + 1}</td>
                  <td className="p-4 text-slate-700 font-medium flex items-center gap-2 whitespace-nowrap">
                    <MapPin size={16} className="text-blue-500" /> {unit.lokasi || '-'}
                  </td>
                  <td className="p-4 font-medium text-slate-800 whitespace-nowrap">{unit.nama}</td>
                  <td className="p-4 text-slate-700 whitespace-nowrap">Rp {unit.harga_sewa.toLocaleString('id-ID')}</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${unit.status === 'terisi' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                      {unit.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => hapusUnit(unit.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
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