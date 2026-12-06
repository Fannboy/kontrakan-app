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
  
  // State untuk animasi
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
    
    // Efek getar jika tidak diisi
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
    // Container utama dengan efek Screen Shake
    <div className={`max-w-5xl mx-auto pb-10 transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-pink-600 animate-drop-in">Catat Pengeluaran</h1>
        <p className="text-slate-500 font-medium mt-1">Catat biaya operasional atau perbaikan.</p>
      </div>

      <div className={`p-6 rounded-3xl shadow-xl border mb-8 transition-colors duration-300 animate-drop-in ${editId ? 'bg-rose-50/80 border-rose-200 shadow-rose-200/50' : 'bg-white/80 backdrop-blur-md border-white shadow-slate-200/50'}`} style={{ animationDelay: '0.1s' }}>
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Tanggal</label>
            <div className="w-full h-11 flex items-center px-4 bg-white/60 border border-slate-200 rounded-xl text-slate-600 font-bold shadow-sm">
              <CalendarDays size={18} className="mr-3 text-rose-500" /> {today || '...'}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Kategori</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white/60 transition-all font-medium animate-overshoot" placeholder="Listrik, Kebersihan, dll" value={kategori} onChange={(e) => setKategori(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nominal (Rp)</label>
            <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white/60 transition-all font-bold text-lg animate-overshoot" placeholder="150000" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Catatan (Opsional)</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white/60 transition-all font-medium animate-overshoot" placeholder="Beli cat tembok" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </div>
          <div className="md:col-span-2 pt-2 flex gap-2">
            <button type="submit" className={`flex-1 md:flex-none h-11 px-6 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-md transform hover-stretch active-squash ${editId ? 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-emerald-200' : 'bg-gradient-to-r from-rose-500 to-pink-500 shadow-pink-200'}`}>
              {editId ? 'Simpan Perubahan' : <><Save size={18} /> Simpan Pengeluaran</>}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="h-11 px-4 bg-white border border-slate-200 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors active-squash">
                Batal <X size={18} className="ml-1" />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/50 border border-white overflow-hidden animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="p-4 font-bold">Tanggal</th>
                <th className="p-4 font-bold">Kategori</th>
                <th className="p-4 font-bold">Catatan</th>
                <th className="p-4 font-bold">Nominal</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : expenses.map((exp, i) => (
                <tr 
                  key={exp.id} 
                  className={`transition-colors duration-200 hover:bg-rose-50/40 animate-elastic-pop ${editId === exp.id ? 'bg-rose-50/60' : ''}`}
                  style={{ animationDelay: `${0.3 + (i * 0.05)}s` }}
                >
                  <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{new Date(exp.tanggal).toLocaleDateString('id-ID')}</td>
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-rose-100 p-2 rounded-xl text-rose-600"><Wallet size={18} /></div>
                    {exp.kategori}
                  </td>
                  <td className="p-4 text-slate-500 whitespace-nowrap font-medium">{exp.catatan || '-'}</td>
                  <td className="p-4 font-extrabold text-rose-600 whitespace-nowrap">Rp {exp.nominal.toLocaleString('id-ID')}</td>
                  <td className="p-4 text-right flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(exp)} className="p-2 text-violet-500 hover:bg-violet-50 rounded-xl transition-colors active-squash" title="Edit">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => hapus(exp.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors active-squash" title="Hapus">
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