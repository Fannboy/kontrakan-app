'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Receipt, Sparkles, MessageCircle, AlertCircle, Printer, Plus, X, Edit } from 'lucide-react'

type Invoice = {
  id: string; 
  bulan: string; 
  nominal: number; 
  status: string;
  jatuh_tempo: string;
  tenants: { nama: string; no_hp: string; units: { nama: string; lokasi: string } }
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [tenants, setTenants] = useState<any[]>([])
  const [bulan, setBulan] = useState('')
  const [loading, setLoading] = useState(true)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  
  const [manualTenantId, setManualTenantId] = useState('')
  const [manualBulan, setManualBulan] = useState('')
  const [manualNominal, setManualNominal] = useState('')
  const [manualStatus, setManualStatus] = useState('belum_bayar')

  async function load() {
    setLoading(true)
    const { data } = await supabase
      .from('invoices')
      .select('*, tenants(nama, no_hp, units(nama, lokasi))')
      .order('created_at', { ascending: false })
    setInvoices(data || [])

    const { data: tData } = await supabase.from('tenants').select('id, nama, units(nama, lokasi)').eq('aktif', true)
    setTenants(tData || [])

    setLoading(false)
  }

  useEffect(() => {
    load()
    const d = new Date()
    const currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    setBulan(currentMonth)
  }, [])

  async function generate() {
    if (!confirm(`Buat tagihan otomatis untuk bulan ${bulan}?`)) return
    const { data: t } = await supabase.from('tenants').select('id, units(harga_sewa)').eq('aktif', true)
    if (!t || t.length === 0) return alert('Tidak ada penyewa aktif.')

    const newInvs = t.map((x: any) => ({ 
      tenant_id: x.id, 
      bulan, 
      nominal: x.units.harga_sewa, 
      jatuh_tempo: `${bulan}-10`, 
      status: 'belum_bayar' 
    }))
    
    const { error } = await supabase.from('invoices').insert(newInvs)
    if (error) alert(error.message.includes('duplicate') ? 'Sebagian/semua tagihan bulan ini sudah ada!' : error.message)
    else { alert('Tagihan otomatis berhasil dibuat!'); load() }
  }

  function bukaModalTambah() {
    setEditId(null)
    setManualTenantId('')
    setManualNominal('')
    setManualBulan(bulan)
    setManualStatus('belum_bayar')
    setIsModalOpen(true)
  }

  function bukaModalEdit(inv: Invoice) {
    setEditId(inv.id)
    supabase.from('invoices').select('tenant_id').eq('id', inv.id).single().then(({data}) => {
      if(data) setManualTenantId(data.tenant_id)
    })
    
    setManualBulan(inv.bulan)
    setManualNominal(inv.nominal.toString())
    setManualStatus(inv.status)
    setIsModalOpen(true)
  }

  async function simpanManual(e: React.FormEvent) {
    e.preventDefault()
    if (!manualTenantId || !manualNominal || !manualBulan) return alert('Isi semua form!')

    if (editId) {
      const { error } = await supabase.from('invoices').update({
        nominal: Number(manualNominal),
        status: manualStatus
      }).eq('id', editId)
      
      if (error) alert(error.message)
      else { alert('Tagihan berhasil diubah!'); setIsModalOpen(false); load() }
    } else {
      const { error } = await supabase.from('invoices').insert({
        tenant_id: manualTenantId,
        bulan: manualBulan,
        nominal: Number(manualNominal),
        jatuh_tempo: `${manualBulan}-10`,
        status: manualStatus
      })
  
      if (error) alert(error.message.includes('duplicate') ? 'Tagihan untuk penyewa & bulan ini sudah ada!' : error.message)
      else { alert('Tagihan manual berhasil dibuat!'); setIsModalOpen(false); load() }
    }
  }

  const cekStatus = (inv: Invoice) => {
    if (inv.status === 'lunas') return { text: 'Lunas', color: 'bg-emerald-200/50 text-emerald-800' }
    if (inv.status === 'sebagian') return { text: 'Sebagian', color: 'bg-amber-200/50 text-amber-800' }
    
    const today = new Date()
    today.setHours(0,0,0,0)
    const jatuhTempo = new Date(inv.jatuh_tempo)
    
    if (today > jatuhTempo) {
      return { text: 'Terlambat', color: 'bg-rose-200/50 text-rose-800 animate-pulse' }
    }
    return { text: 'Belum Bayar', color: 'bg-slate-200/50 text-slate-700' }
  }

  const tagihWA = (inv: Invoice) => {
    if (!inv.tenants || !inv.tenants.nama) return alert('Data penyewa tidak ditemukan.')
    const status = cekStatus(inv)
    const tglJatuhTempo = new Date(inv.jatuh_tempo).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    const lokasiKontrakan = inv.tenants.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : (inv.tenants.units?.nama || '-')
    const pesan = `Assalamualaikum / Halo Bapak/Ibu ${inv.tenants.nama},\n\nSemoga Bapak/Ibu dalam keadaan sehat selalu. \n\nKami dari pengelola Kontrakan.ku ingin mengingatkan terkait tagihan sewa untuk Kontrakan ${lokasiKontrakan}.\n\nBerikut rinciannya:\n- Periode: ${inv.bulan}\n- Jatuh Tempo: ${tglJatuhTempo}\n- Nominal: Rp ${inv.nominal.toLocaleString('id-ID')}\n\nSaat ini status tagihan Bapak/Ibu tercatat: ${status.text === 'Lunas' ? 'Sudah Lunas' : status.text === 'Terlambat' ? 'Terlambat (Mohon segera dibayar)' : 'Belum Bayar'}.\n\nMohon kesediaannya untuk melakukan pembayaran. Terima kasih.`
    let noHp = inv.tenants.no_hp || ''
    if (noHp.startsWith('0')) noHp = '62' + noHp.slice(1)
    window.open(`https://wa.me/${noHp}?text=${encodeURIComponent(pesan)}`, '_blank')
  }

  return (
    <div className="max-w-5xl mx-auto relative pb-10">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-drop-in">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">Tagihan Sewa</h1>
          <p className="text-slate-500 font-medium mt-1">Buat tagihan otomatis dan pantau tunggakan.</p>
        </div>
        <button onClick={bukaModalTambah} className="w-full md:w-auto h-11 px-6 glass-button text-violet-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 active-squash hover-stretch">
          <Plus size={18} /> Tambah Tagihan Manual
        </button>
      </div>

      {/* Kotak Generate Liquid Glass */}
      <div className="glass-panel p-6 mb-8 flex flex-col md:flex-row items-end gap-4 relative overflow-hidden animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="flex-1 w-full relative z-10">
          <label className="block text-sm font-bold text-slate-700 mb-2">Generate Otomatis (1 Bulan Penuh)</label>
          <input type="month" className="w-full h-12 px-4 glass-input rounded-xl font-bold text-lg" value={bulan} onChange={(e) => setBulan(e.target.value)} />
        </div>
        <button onClick={generate} className="h-12 px-8 glass-button text-violet-700 font-bold rounded-xl flex items-center gap-2 transition-all duration-300 w-full md:w-auto justify-center relative z-10 transform hover-stretch active-squash">
          <Sparkles size={18} className="text-yellow-500" /> Generate
        </button>
      </div>

      {/* Tabel Liquid Glass */}
      <div className="glass-panel overflow-hidden animate-drop-in" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead className="bg-white/40 border-b border-white/50 text-slate-600">
              <tr>
                <th className="p-4 font-bold">Penyewa</th>
                <th className="p-4 font-bold">Kontrakan</th>
                <th className="p-4 font-bold">Bulan</th>
                <th className="p-4 font-bold">Nominal</th>
                <th className="p-4 font-bold">Status</th>
                <th className="p-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/30">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500 font-medium">Memuat data...</td></tr>
              ) : invoices.map((inv, i) => {
                const status = cekStatus(inv)
                return (
                  <tr 
                    key={inv.id} 
                    className="transition-colors duration-200 hover:bg-white/30 animate-elastic-pop"
                    style={{ animationDelay: `${0.3 + (i * 0.05)}s` }}
                  >
                    <td className="p-4 font-bold text-slate-800 flex items-center gap-3 whitespace-nowrap">
                      <div className={`p-2 rounded-xl ${status.text === 'Terlambat' ? 'bg-rose-200/50 text-rose-700' : 'bg-violet-200/50 text-violet-700'}`}>
                        {status.text === 'Terlambat' ? <AlertCircle size={18} /> : <Receipt size={18} />}
                      </div>
                      {inv.tenants?.nama || '-'}
                    </td>
                    <td className="p-4 text-slate-700 whitespace-nowrap font-medium">
                      {inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama || '-'}
                    </td>
                    <td className="p-4 text-slate-600 whitespace-nowrap font-medium">{inv.bulan}</td>
                    <td className="p-4 font-bold text-slate-800 whitespace-nowrap">Rp {inv.nominal.toLocaleString('id-ID')}</td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider ${status.color}`}>
                        {status.text}
                      </span>
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-1.5">
                      <button onClick={() => bukaModalEdit(inv)} className="p-2 text-violet-600 glass-button rounded-xl transition-colors active-squash" title="Edit Tagihan">
                        <Edit size={18} />
                      </button>
                      {status.text !== 'Lunas' && (
                        <button onClick={() => tagihWA(inv)} className="px-4 py-2 glass-button text-emerald-700 rounded-xl text-sm font-bold transition-all duration-300 transform hover-stretch active-squash flex items-center gap-2 whitespace-nowrap">
                          <MessageCircle size={16} /> Tagih
                        </button>
                      )}
                      {status.text === 'Lunas' && (
                        <button onClick={() => window.open(`/receipt?id=${inv.id}`, '_blank')} className="px-4 py-2 glass-button text-slate-700 rounded-xl text-sm font-bold transition-all duration-300 transform hover-stretch active-squash flex items-center gap-2 whitespace-nowrap">
                          <Printer size={16} /> Cetak
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT LIQUID GLASS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md overflow-hidden animate-drop-in">
            <div className="flex justify-between items-center p-6 border-b border-white/40">
              <h2 className="font-extrabold text-xl text-slate-800">{editId ? 'Edit Tagihan' : 'Tambah Tagihan'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 glass-button p-2 rounded-full active-squash"><X size={20} /></button>
            </div>
            <form onSubmit={simpanManual} className="p-6 space-y-5">
              {!editId && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Pilih Penyewa</label>
                  <select className="w-full h-11 px-4 glass-input rounded-xl font-medium" value={manualTenantId} onChange={(e) => setManualTenantId(e.target.value)} required>
                    <option value="">-- Pilih Penyewa --</option>
                    {tenants.map(t => (
                      <option key={t.id} value={t.id}>{t.nama} ({t.units?.nama})</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Bulan Tagihan</label>
                <input type="month" disabled={!!editId} className={`w-full h-11 px-4 rounded-xl glass-input font-medium ${editId ? 'opacity-50' : ''}`} value={manualBulan} onChange={(e) => setManualBulan(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nominal Tagihan (Rp)</label>
                <input type="number" className="w-full h-11 px-4 glass-input rounded-xl font-bold text-lg" value={manualNominal} onChange={(e) => setManualNominal(e.target.value)} required />
              </div>
              {editId && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Status Tagihan</label>
                  <select className="w-full h-11 px-4 glass-input rounded-xl font-medium" value={manualStatus} onChange={(e) => setManualStatus(e.target.value)}>
                    <option value="belum_bayar">Belum Bayar</option>
                    <option value="sebagian">Sebagian</option>
                    <option value="lunas">Lunas</option>
                  </select>
                </div>
              )}
              <button type="submit" className="w-full h-12 glass-button text-violet-700 font-bold rounded-xl mt-2 transition-all duration-300 transform hover-stretch active-squash">
                {editId ? 'Simpan Perubahan' : 'Simpan Tagihan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}