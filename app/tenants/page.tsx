'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User, Trash2, Save } from 'lucide-react'

export default function TenantsPage() {
  const [tenants, setTenants] = useState<any[]>([])
  const [units, setUnits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [nama, setNama] = useState('')
  const [noHp, setNoHp] = useState('')
  const [unitId, setUnitId] = useState('')
  const [tglMulai, setTglMulai] = useState('')

  async function loadData() {
    setLoading(true)
    const { data: tData } = await supabase.from('tenants').select('*, units(nama, lokasi)').order('created_at', { ascending: false })
    const { data: uData } = await supabase.from('units').select('*').eq('status', 'kosong')
    setTenants(tData || [])
    setUnits(uData || [])
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function simpan(e: React.FormEvent) {
    e.preventDefault()
    if (!nama || !unitId || !tglMulai) return alert('Isi form wajib!')
    await supabase.from('tenants').insert({ nama, no_hp: noHp, unit_id: unitId, tgl_mulai: tglMulai, aktif: true })
    await supabase.from('units').update({ status: 'terisi' }).eq('id', unitId)
    setNama(''); setNoHp(''); setUnitId(''); setTglMulai('')
    loadData()
  }

  async function hapus(id: string, unitId: string) {
    if (!confirm('Hapus penyewa ini?')) return
    await supabase.from('tenants').delete().eq('id', id)
    await supabase.from('units').update({ status: 'kosong' }).eq('id', unitId)
    loadData()
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Data Penyewa</h1>
        <p className="text-slate-500 text-sm md:text-base mt-1">Daftar orang yang menyewa kontrakan Anda.</p>
      </div>

      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 md:mb-8">
        {/* Form otomatis jadi 1 kolom di HP, 2 kolom di laptop */}
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Nama Penyewa</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Budi Santoso" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">No. HP</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="0812345..." value={noHp} onChange={(e) => setNoHp(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Kontrakan Kosong</label>
            <select className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              <option value="">-- Pilih Kontrakan --</option>
              {units.map(u => <option key={u.id} value={u.id}>{u.lokasi ? `${u.lokasi} - ${u.nama}` : u.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tanggal Masuk</label>
            <input type="date" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" value={tglMulai} onChange={(e) => setTglMulai(e.target.value)} />
          </div>
          <div className="md:col-span-2 pt-2">
            {/* Tombol full width di HP */}
            <button type="submit" className="w-full md:w-auto h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md">
              <Save size={18} /> Simpan Penyewa
            </button>
          </div>
        </form>
      </div>

      {/* Tabel bisa digeser (scroll) ke kanan-kiri di HP */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-semibold">Nama Penyewa</th>
                <th className="p-4 font-semibold">Kontak</th>
                <th className="p-4 font-semibold">Kontrakan</th>
                <th className="p-4 font-semibold">Tgl Masuk</th>
                <th className="p-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Memuat data...</td></tr>
              ) : tenants.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-medium text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600"><User size={18} /></div>
                    {t.nama}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap">{t.no_hp || '-'}</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="bg-slate-100 px-3 py-1 rounded-lg text-sm font-medium text-slate-700">
                      {t.units?.lokasi ? `${t.units.lokasi} - ${t.units.nama}` : t.units?.nama}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap">{new Date(t.tgl_mulai).toLocaleDateString('id-ID')}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => hapus(t.id, t.unit_id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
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