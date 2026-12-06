'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Printer, ArrowLeft, CheckCircle2, Star } from 'lucide-react'

function ReceiptContent() {
  const searchParams = useSearchParams()
  const invoiceId = searchParams.get('id')
  const router = useRouter()
  
  const [invoice, setInvoice] = useState<any>(null)
  const [payment, setPayment] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!invoiceId) return
    
    async function loadData() {
      const { data: invData } = await supabase
        .from('invoices')
        .select('*, tenants(nama, units(nama))')
        .eq('id', invoiceId)
        .single()
      
      setInvoice(invData)

      const { data: payData } = await supabase
        .from('payments')
        .select('*')
        .eq('invoice_id', invoiceId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      setPayment(payData)
      setLoading(false)
    }
    loadData()
  }, [invoiceId])

  if (loading) return <div className="p-10 text-center font-medium text-slate-500">Memuat kuitansi...</div>
  if (!invoice) return <div className="p-10 text-center text-rose-500">Data tagihan tidak ditemukan.</div>

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-4 print:p-0 print:bg-white relative overflow-hidden">
      
      {/* Tombol Navigasi Liquid Glass (Disembunyikan saat di-print) */}
      <div className="fixed top-4 left-4 print:hidden flex gap-2 z-50 animate-drop-in">
        <button onClick={() => router.back()} className="glass-button p-2 px-4 rounded-xl flex items-center gap-2 text-sm font-bold text-slate-600 active-squash">
          <ArrowLeft size={18} /> Kembali
        </button>
        <button onClick={() => window.print()} className="glass-button p-2 px-4 rounded-xl flex items-center gap-2 text-sm font-bold text-pink-600 active-squash hover-stretch relative overflow-hidden group">
          <Printer size={18} className="relative z-10" /> 
          <span className="relative z-10">Cetak Kuitansi</span>
          <Star size={12} className="absolute top-1 right-1 text-yellow-400 animate-sparkle z-10" />
        </button>
      </div>

      {/* Kertas Kuitansi Liquid Glass (Berubah jadi putih saat di-print) */}
      <div className="glass-panel w-full max-w-md p-8 print:shadow-none print:w-full print:max-w-full print:rounded-none print:border-none print:bg-white print:p-8 relative z-10 animate-drop-in" style={{ animationDelay: '0.1s' }}>
        
        {/* Header Kuitansi */}
        <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-6">
          <h1 className="text-2xl font-bold text-slate-800">KUITANSI SEWA</h1>
          <p className="text-slate-500 font-medium mt-1">Kontrakan.ku</p>
        </div>

        {/* Status Lunas */}
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 text-emerald-700 glass-button px-4 py-2 rounded-full font-bold transform -rotate-2 animate-elastic-pop">
            <CheckCircle2 size={24} />
            LUNAS
          </div>
        </div>

        {/* Detail Transaksi */}
        <div className="space-y-3 text-sm text-slate-700">
          <div className="flex justify-between">
            <span className="text-slate-500">No. Kuitansi</span>
            <span className="font-mono font-bold">{invoice.id.split('-')[0].toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tanggal Bayar</span>
            <span className="font-bold">
              {payment ? new Date(payment.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Nama Penyewa</span>
            <span className="font-extrabold text-slate-900">{invoice.tenants?.nama}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Kontrakan</span>
            <span className="font-bold">{invoice.tenants?.units?.nama}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Periode Sewa</span>
            <span className="font-bold">{invoice.bulan}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Metode Bayar</span>
            <span className="font-bold capitalize">{payment?.metode || 'Tunai'}</span>
          </div>
        </div>

        {/* Total */}
        <div className="mt-6 pt-4 border-t-2 border-dashed border-slate-300">
          <div className="flex justify-between items-center">
            <span className="text-slate-600 font-bold">Total Dibayar</span>
            <span className="text-2xl font-extrabold text-slate-900">
              Rp {(payment?.nominal || invoice.nominal).toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* Footer Tanda Tangan */}
        <div className="mt-10 flex justify-between items-end text-center text-sm">
          <div>
            <p className="text-slate-500 mb-12">Penyewa</p>
            <p className="font-bold text-slate-800 border-t border-slate-400 pt-1 px-4">{invoice.tenants?.nama}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-12">Pengelola</p>
            <p className="font-bold text-slate-800 border-t border-slate-400 pt-1 px-4">Admin</p>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-400">
          <p>Terima kasih atas pembayaran Anda.</p>
          <p>Kuitansi ini sah dan dibuat secara otomatis oleh sistem.</p>
        </div>

      </div>
    </div>
  )
}

export default function ReceiptPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-medium text-slate-500">Memuat halaman...</div>}>
      <ReceiptContent />
    </Suspense>
  )
}