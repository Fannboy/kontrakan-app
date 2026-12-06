'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CalendarDays, Trash2, Wallet, Save, Edit, X } from 'lucide-react'

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [today, setToday] = useState('')

  // State Form
  const [kategori, setKategori] = useState('')
  const [nominal, setNominal] = useState('')
  const [catatan, setCatatan] = useState('')
  const [editId, setEditId] = useState<string | null>(null)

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
    if (!kategori || !nominal) return alert('Isi Kategori dan Nominal!')

    if (editId) {
      // Mode Edit
      const { error } = await supabase.from('expenses').update({ 
        kategori, nominal: Number(nominal), catatan 
      }).eq('id', editId)
      
      if (error) alert(error.message)
      else { resetForm(); load() }
    } else {
      // Mode Tambah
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
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Catat Pengeluaran</h1>
        <p className="text-slate-500 text-sm md:text-base mt-1">Catat biaya operasional atau perbaikan.</p>
      </div>

      <div className={`p-5 md:p-6 rounded-2xl shadow-sm border mb-6 md:mb-8 ${editId ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200'}`}>
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Tanggal</label>
            <div className="w-full h-11 flex items-center px-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 font-medium">
              <CalendarDays size={18} className="mr-3 text-rose-500" /> {today || '...'}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Kategori</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="Listrik, Kebersihan, dll" value={kategori} onChange={(e) => setKategori(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Nominal (Rp)</label>
            <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="150000" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Catatan (Opsional)</label>
            <input type="text" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500" placeholder="Beli cat tembok" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
          </div>
          <div className="md:col-span-2 pt-2 flex gap-2">
            <button type="submit" className={`flex-1 md:flex-none h-11 px-6 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md ${editId ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}>
              {editId ? 'Simpan Perubahan' : <><Save size={18} /> Simpan Pengeluaran</>}
            </button>
            {editId && (
              <button type="button" onClick={resetForm} className="h-11 px-4 bg-white border border-slate-300 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-100">
                Batal <X size={18} className="ml-1" />
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-semibold">Tanggal</th>
                <th className="p-4 font-semibold">Kategori</th>
                <th className="p-4 font-semibold">Catatan</th>
                <th className="p-4 font-semibold">Nominal</th>
                <th className="p-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Memuat data...</td></tr>
              ) : expenses.map((exp) => (
                <tr key={exp.id} className={`hover:bg-slate-50/50 ${editId === exp.id ? 'bg-blue-50/50' : ''}`}>
                  <td className="p-4 text-slate-600 whitespace-nowrap">{new Date(exp.tanggal).toLocaleDateString('id-ID')}</td>
                  <td className="p-4 font-medium text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-rose-50 p-2 rounded-lg text-rose-600"><Wallet size={18} /></div>
                    {exp.kategori}
                  </td>
                  <td className="p-4 text-slate-500 whitespace-nowrap">{exp.catatan || '-'}</td>
                  <td className="p-4 font-bold text-rose-600 whitespace-nowrap">Rp {exp.nominal.toLocaleString('id-ID')}</td>
                  <td className="p-4 text-right flex items-center justify-end gap-1">
                    <button onClick={() => handleEdit(exp)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => hapus(exp.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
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