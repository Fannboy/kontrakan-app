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

  // State Modal (Tambah & Edit)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null) // Jika ada ID, berarti mode Edit
  
  const [manualTenantId, setManualTenantId] = useState('')
  const [manualBulan, setManualBulan] = useState('')
  const [manualNominal, setManualNominal] = useState('')
  const [manualStatus, setManualStatus] = useState('belum_bayar') // Tambahan untuk edit status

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
    setManualTenantId(inv.tenants?.nama ? (inv as any).tenant_id : '') 
    // Note: Untuk edit, kita butuh tenant_id asli, pastikan data dari supabase menyertakannya
    // Kita ambil ulang tenant_id dari database karena di interface tidak ada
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
      // Mode Edit
      const { error } = await supabase.from('invoices').update({
        nominal: Number(manualNominal),
        status: manualStatus
      }).eq('id', editId)
      
      if (error) alert(error.message)
      else { alert('Tagihan berhasil diubah!'); setIsModalOpen(false); load() }
    } else {
      // Mode Tambah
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
    if (inv.status === 'lunas') return { text: 'Lunas', color: 'bg-emerald-100 text-emerald-700' }
    if (inv.status === 'sebagian') return { text: 'Sebagian', color: 'bg-amber-100 text-amber-700' }
    
    const today = new Date()
    today.setHours(0,0,0,0)
    const jatuhTempo = new Date(inv.jatuh_tempo)
    
    if (today > jatuhTempo) {
      return { text: 'Terlambat', color: 'bg-rose-100 text-rose-700 animate-pulse' }
    }
    return { text: 'Belum Bayar', color: 'bg-slate-100 text-slate-700' }
  }

  const tagihWA = (inv: Invoice) => {
    // ... (Kode WA tetap sama seperti sebelumnya)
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
    <div className="max-w-5xl mx-auto relative">
      <div className="mb-6 md:mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Tagihan Sewa</h1>
          <p className="text-slate-500 text-sm md:text-base mt-1">Buat tagihan otomatis dan pantau tunggakan.</p>
        </div>
        <button onClick={bukaModalTambah} className="w-full md:w-auto h-11 px-6 bg-blue-100 text-blue-700 hover:bg-blue-200 font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors">
          <Plus size={18} /> Tambah Tagihan Manual
        </button>
      </div>

      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-5 md:p-6 rounded-2xl shadow-md mb-6 md:mb-8 flex flex-col md:flex-row items-end gap-4">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-300 mb-2">Buat Tagihan Otomatis (1 Bulan Penuh)</label>
          <input type="month" className="w-full h-11 px-4 rounded-xl border-none focus:outline-none focus:ring-2 focus:ring-white text-slate-800 font-medium" value={bulan} onChange={(e) => setBulan(e.target.value)} />
        </div>
        <button onClick={generate} className="h-11 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl flex items-center gap-2 transition-colors shadow-lg w-full md:w-auto justify-center">
          <Sparkles size={18} className="text-yellow-300" /> Generate Otomatis
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-4 font-semibold">Penyewa</th>
                <th className="p-4 font-semibold">Kontrakan</th>
                <th className="p-4 font-semibold">Bulan</th>
                <th className="p-4 font-semibold">Nominal</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-500">Memuat data...</td></tr>
              ) : invoices.map((inv) => {
                const status = cekStatus(inv)
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-medium text-slate-800 flex items-center gap-3 whitespace-nowrap">
                      <div className={`p-2 rounded-lg ${status.text === 'Terlambat' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                        {status.text === 'Terlambat' ? <AlertCircle size={18} /> : <Receipt size={18} />}
                      </div>
                      {inv.tenants?.nama || '-'}
                    </td>
                    <td className="p-4 text-slate-700 whitespace-nowrap">
                      {inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama || '-'}
                    </td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">{inv.bulan}</td>
                    <td className="p-4 font-medium text-slate-800 whitespace-nowrap">Rp {inv.nominal.toLocaleString('id-ID')}</td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${status.color}`}>
                        {status.text}
                      </span>
                    </td>
                    <td className="p-4 text-right flex items-center justify-end gap-1">
                      <button onClick={() => bukaModalEdit(inv)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit Tagihan">
                        <Edit size={18} />
                      </button>
                      {status.text !== 'Lunas' && (
                        <button onClick={() => tagihWA(inv)} className="px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap">
                          <MessageCircle size={16} /> Tagih
                        </button>
                      )}
                      {status.text === 'Lunas' && (
                        <button onClick={() => window.open(`/receipt?id=${inv.id}`, '_blank')} className="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap">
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

      {/* MODAL TAMBAH / EDIT MANUAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h2 className="font-bold text-lg text-slate-800">{editId ? 'Edit Tagihan' : 'Tambah Tagihan Manual'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500"><X size={20} /></button>
            </div>
            <form onSubmit={simpanManual} className="p-5 space-y-4">
              
              {!editId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Penyewa</label>
                  <select className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={manualTenantId} onChange={(e) => setManualTenantId(e.target.value)} required>
                    <option value="">-- Pilih Penyewa --</option>
                    {tenants.map(t => (
                      <option key={t.id} value={t.id}>{t.nama} ({t.units?.nama})</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Bulan Tagihan</label>
                <input type="month" disabled={!!editId} className={`w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${editId ? 'bg-slate-100 text-slate-500' : ''}`} value={manualBulan} onChange={(e) => setManualBulan(e.target.value)} required />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Nominal Tagihan (Rp)</label>
                <input type="number" className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500" value={manualNominal} onChange={(e) => setManualNominal(e.target.value)} required />
              </div>

              {editId && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status Tagihan</label>
                  <select className="w-full h-11 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" value={manualStatus} onChange={(e) => setManualStatus(e.target.value)}>
                    <option value="belum_bayar">Belum Bayar</option>
                    <option value="sebagian">Sebagian</option>
                    <option value="lunas">Lunas</option>
                  </select>
                </div>
              )}

              <button type="submit" className={`w-full h-11 text-white font-medium rounded-xl mt-2 shadow-md ${editId ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {editId ? 'Simpan Perubahan' : 'Simpan Tagihan'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}