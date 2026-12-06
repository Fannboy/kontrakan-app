'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarDays, Trash2, Wallet, Save, Edit, X } from 'lucide-react'

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [today, setToday] = useState('')

  const [kategori, setKategori] = useState('')
  const [nominal, setNominal] = useState('')
  const [catatan, setCatatan] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  
  const [shake, setShake] = useState(false)

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('expenses').select('*').order('tanggal', { ascending: false })
    setExpenses(data || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
    setToday(new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
  }, [])

  async function simpan(e: React.FormEvent) {
    e.preventDefault()
    
    if (!kategori || !nominal) {
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return alert('Isi Kategori dan Nominal!')
    }

    if (editId) {
      const { error } = await supabase.from('expenses').update({ 
        kategori, nominal: Number(nominal), catatan 
      }).eq('id', editId)
      
      if (error) alert(error.message)
      else { resetForm(); load() }
    } else {
      const dateDb = new Date().toISOString().split('T')[0]
      const { error } = await supabase.from('expenses').insert({ 
        tanggal: dateDb, kategori, nominal: Number(nominal), catatan 
      })
      if (error) alert(error.message)
      else { resetForm(); load() }
    }
  }

  function resetForm() {
    setKategori(''); setNominal(''); setCatatan(''); setEditId(null)
  }

  function handleEdit(exp: any) {
    setKategori(exp.kategori)
    setNominal(exp.nominal.toString())
    setCatatan(exp.catatan || '')
    setEditId(exp.id)
    window.scrollTo(0, 0)
  }

  async function hapus(id: string) {
    if (!confirm('Hapus data ini?')) return
    await supabase.from('expenses').delete().eq('id', id)
    load()
  }

  return (
    <div className={`max-w-5xl mx-auto pb-10 transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-pink-600 animate-drop-in">Catat Pengeluaran</h1>
        <p className="text-slate-500 font-medium mt-1">Catat biaya operasional atau perbaikan.</p>
      </div>

      {/* Form Liquid Glass */}
      <div className={`p-6 rounded-3xl mb-8 transition-all duration-300 animate-drop-in glass-panel ${editId ? 'ring-2 ring-rose-400/50' : ''}`} style={{ animationDelay: '0.1s' }}>
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Tanggal</label>
            <div className="w-full h-11 flex items-center px-4 glass-input rounded-xl text-slate-700 font-bold">
              <CalendarDays size={18} className="mr-3 text-rose-500" /> {today || '...'}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Kategori</label>
            <input type="text" className="w-full h-11 px-4 glass-input rounded-xl font-medium" placeholder="Listrik, Kebersihan, dll" value={kategori} onChange={(e) => setKategori(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nominal (Rp)</label>
            <input type="number" className="w-full h-11 px-4 glass-input rounded-xl font-bold text-lg" placeholder="150000" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Catatan (Opsional)</label>
            <input type="text" className="w-full h-11 px-4 glass-input rounded-xl font-medium" placeholder="Beli cat tembok" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </div>
          <div className="md:col-span-2 pt-2 flex gap-2">
            <button type="submit" className="flex-1 md:flex-none h-11 px-6 glass-button text-rose-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 transform hover-stretch active-squash">
              {editId ? 'Simpan Perubahan' : <><Save size={18} /> Simpan Pengeluaran</>}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="h-11 px-4 glass-button text-slate-600 rounded-xl flex items-center justify-center active-squash">
                Batal <X size={18} className="ml-1" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabel Liquid Glass */}
      <div className="glass-panel overflow-hidden animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-white/40 border-b border-white/50 text-slate-600">
              <tr>
                <th className="p-4 font-bold">Tanggal</th>
                <th className="p-4 font-bold">Kategori</th>
                <th className="p-4 font-bold">Catatan</th>
                <th className="p-4 font-bold">Nominal</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/30">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : expenses.map((exp, i) => (
                <tr 
                  key={exp.id} 
                  className={`transition-colors duration-200 hover:bg-white/30 animate-elastic-pop ${editId === exp.id ? 'bg-rose-100/50' : ''}`}
                  style={{ animationDelay: `${0.3 + (i * 0.05)}s` }}
                >
                  <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{new Date(exp.tanggal).toLocaleDateString('id-ID')}</td>
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-rose-200/50 p-2 rounded-xl text-rose-700"><Wallet size={18} /></div>
                    {exp.kategori}
                  </td>
                  <td className="p-4 text-slate-500 whitespace-nowrap font-medium">{exp.catatan || '-'}</td>
                  <td className="p-4 font-extrabold text-rose-600 whitespace-nowrap">Rp {exp.nominal.toLocaleString('id-ID')}</td>
                  <td className="p-4 text-right flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(exp)} className="p-2 text-violet-600 glass-button rounded-xl transition-colors active-squash" title="Edit">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => hapus(exp.id)} className="p-2 text-rose-600 glass-button rounded-xl transition-colors active-squash" title="Hapus">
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