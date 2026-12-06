'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { CreditCard, CheckCircle2, Star } from 'lucide-react'

export default function PaymentsPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [invoiceId, setInvoiceId] = useState('')
  const [nominal, setNominal] = useState('')
  const [metode, setMetode] = useState('tunai')
  
  // State untuk animasi
  const [shake, setShake] = useState(false)

  async function load() {
    setLoading(true)
    const { data } = await supabase.from('invoices').select('*, tenants(nama, units(nama, lokasi))').neq('status', 'lunas').order('created_at', { ascending: false })
    setInvoices(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function simpan(e: React.FormEvent) {
    e.preventDefault()
    
    // Efek getar jika tidak diisi
    if (!invoiceId || !nominal) {
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return alert('Isi form terlebih dahulu!')
    }

    const inv = invoices.find(i => i.id === invoiceId)
    if (!inv) return

    await supabase.from('payments').insert({ invoice_id: invoiceId, nominal: Number(nominal), metode })
    const { data: p } = await supabase.from('payments').select('nominal').eq('invoice_id', invoiceId)
    const total = p?.reduce((s, x) => s + x.nominal, 0) || 0
    
    let status = total >= inv.nominal ? 'lunas' : total > 0 ? 'sebagian' : 'belum_bayar'
    await supabase.from('invoices').update({ status }).eq('id', invoiceId)
    
    alert('Berhasil dicatat!'); setInvoiceId(''); setNominal(''); load()
  }

  return (
    // Container utama dengan efek Screen Shake
    <div className={`max-w-5xl mx-auto pb-10 transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 animate-drop-in">Catat Pembayaran</h1>
        <p className="text-slate-500 font-medium mt-1">Input uang masuk dari penyewa.</p>
      </div>

      {/* Form dengan efek Drop-in dan Brush Stroke */}
      <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-white mb-8 animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <form onSubmit={simpan} className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Pilih Tagihan</label>
            <select className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white/60 transition-all font-medium animate-overshoot" value={invoiceId} onChange={(e) => {
              setInvoiceId(e.target.value)
              const inv = invoices.find(i => i.id === e.target.value)
              if (inv) setNominal(inv.nominal.toString())
            }}>
              <option value="">-- Pilih Tagihan --</option>
              {invoices.map(inv => (
                <option key={inv.id} value={inv.id}>{inv.tenants?.nama} - {inv.bulan} (Rp {inv.nominal.toLocaleString('id-ID')})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nominal Bayar (Rp)</label>
            <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white/60 transition-all font-bold text-lg animate-overshoot" value={nominal} onChange={(e) => setNominal(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Metode</label>
            <select className="w-full h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white/60 transition-all font-medium animate-overshoot" value={metode} onChange={(e) => setMetode(e.target.value)}>
              <option value="tunai">Tunai</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>
          <div className="md:col-span-2 pt-2">
            {/* Tombol dengan Squash & Stretch, Slash Impact, dan Sparkle */}
            <button type="submit" className="w-full md:w-auto h-11 px-8 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-emerald-200 transform hover-stretch active-squash relative overflow-hidden group">
              <CheckCircle2 size={18} className="relative z-10" /> 
              <span className="relative z-10">Simpan Pembayaran</span>
              <Star size={14} className="absolute top-1 right-2 text-yellow-300 animate-sparkle z-10" />
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/50 border border-white overflow-hidden animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500">
              <tr>
                <th className="p-4 font-bold">Penyewa</th>
                <th className="p-4 font-bold">Kontrakan</th>
                <th className="p-4 font-bold">Bulan</th>
                <th className="p-4 font-bold">Sisa Tagihan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : invoices.map((inv, i) => (
                <tr 
                  key={inv.id} 
                  className="transition-colors duration-200 hover:bg-emerald-50/40 animate-elastic-pop"
                  style={{ animationDelay: `${0.3 + (i * 0.05)}s` }}
                >
                  <td className="p-4 font-bold text-slate-800 flex items-center gap-3 whitespace-nowrap">
                    <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600"><CreditCard size={18} /></div>
                    {inv.tenants?.nama}
                  </td>
                  <td className="p-4 text-slate-700 whitespace-nowrap font-medium">
                    {inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama || '-'}
                  </td>
                  <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{inv.bulan}</td>
                  <td className="p-4 font-extrabold text-rose-600 whitespace-nowrap">Rp {inv.nominal.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}