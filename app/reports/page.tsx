'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Printer, TrendingUp, TrendingDown, Wallet, Download, Star } from 'lucide-react'

function LiveCounter({ end, duration = 1500 }: { end: number, duration?: number }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - percentage, 4);
      setCount(Math.floor(end * easeOutQuart));
      if (percentage < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [end, duration]);
  return <>{count.toLocaleString('id-ID')}</>;
}

export default function ReportsPage() {
  const [bulan, setBulan] = useState('')
  const [loading, setLoading] = useState(true)
  const [pemasukan, setPemasukan] = useState(0)
  const [pengeluaran, setPengeluaran] = useState(0)
  const [detailMasuk, setDetailMasuk] = useState<any[]>([])
  const [detailKeluar, setDetailKeluar] = useState<any[]>([])

  async function loadLaporan() {
    if (!bulan) return
    setLoading(true)

    const { data: invs } = await supabase
      .from('invoices')
      .select('*, tenants(nama, units(nama, lokasi))')
      .eq('status', 'lunas')
      .eq('bulan', bulan)
    
    const totalMasuk = invs?.reduce((sum, i) => sum + i.nominal, 0) || 0
    setPemasukan(totalMasuk)
    setDetailMasuk(invs || [])

    const { data: exps } = await supabase
      .from('expenses')
      .select('*')
      .gte('tanggal', `${bulan}-01`)
      .lte('tanggal', `${bulan}-31`)
      .order('tanggal', { ascending: true })
    
    const totalKeluar = exps?.reduce((sum, e) => sum + e.nominal, 0) || 0
    setPengeluaran(totalKeluar)
    setDetailKeluar(exps || [])

    setLoading(false)
  }

  useEffect(() => {
    const d = new Date()
    const currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    setBulan(currentMonth)
  }, [])

  useEffect(() => {
    loadLaporan()
  }, [bulan])

  const saldoBersih = pemasukan - pengeluaran

  const exportToExcel = () => {
    let csvContent = "Laporan Keuangan Kontrakan\n";
    csvContent += `Periode: ${bulan}\n\n`;
    
    csvContent += "PEMASUKAN\n";
    csvContent += "No,Nama Penyewa,Kontrakan,Nominal (Rp)\n";
    
    detailMasuk.forEach((inv, i) => {
      const kontrakan = inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama;
      csvContent += `${i + 1},${inv.tenants?.nama},${kontrakan},${inv.nominal}\n`;
    });
    
    csvContent += `\nTOTAL PEMASUKAN,,,${pemasukan}\n\n`;

    csvContent += "PENGELUARAN\n";
    csvContent += "No,Tanggal,Kategori,Catatan,Nominal (Rp)\n";
    
    detailKeluar.forEach((exp, i) => {
      csvContent += `${i + 1},${exp.tanggal},${exp.kategori},${exp.catatan || '-'},${exp.nominal}\n`;
    });
    
    csvContent += `\nTOTAL PENGELUARAN,,,,${pengeluaran}\n`;
    csvContent += `SALDO BERSIH,,,,${saldoBersih}\n`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Kontrakan_${bulan}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="max-w-5xl mx-auto pb-10">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden animate-drop-in">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">Laporan Bulanan</h1>
          <p className="text-slate-500 font-medium mt-1">Rekap arus kas dan keuangan kontrakan.</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={exportToExcel} className="flex-1 md:flex-none h-11 px-6 bg-white border-2 border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-sm hover-stretch active-squash relative overflow-hidden group">
            <Download size={18} className="relative z-10" /> 
            <span className="relative z-10">Export Excel</span>
            <Star size={12} className="absolute top-1 right-1 text-emerald-400 animate-sparkle z-10" />
          </button>
          
          <button onClick={() => window.print()} className="flex-1 md:flex-none h-11 px-6 bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-pink-200 transform hover-stretch active-squash">
            <Printer size={18} /> Cetak PDF
          </button>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-white mb-8 print:hidden animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Pilih Bulan Laporan</label>
        <input type="month" className="w-full md:w-1/2 h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all font-bold animate-overshoot" value={bulan} onChange={(e) => setBulan(e.target.value)} />
      </div>

      <div className="bg-white p-4 md:p-12 rounded-3xl shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0 animate-drop-in" style={{ animationDelay: '0.2s' }}>
        
        <div className="text-center border-b-2 border-slate-800 pb-6 mb-8">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 uppercase">Laporan Keuangan Kontrakan</h2>
          <p className="text-slate-500 font-medium mt-1">Periode: {bulan}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-10">
          <div className="bg-emerald-50 p-4 md:p-5 rounded-2xl border border-emerald-100 animate-elastic-pop" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-2 text-emerald-600 mb-2 font-bold text-xs md:text-sm">
              <TrendingUp size={18} /> Total Pemasukan
            </div>
            <p className="text-xl md:text-2xl font-extrabold text-emerald-700">
              Rp {loading ? '0' : <LiveCounter end={pemasukan} />}
            </p>
          </div>
          <div className="bg-rose-50 p-4 md:p-5 rounded-2xl border border-rose-100 animate-elastic-pop" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-2 text-rose-600 mb-2 font-bold text-xs md:text-sm">
              <TrendingDown size={18} /> Total Pengeluaran
            </div>
            <p className="text-xl md:text-2xl font-extrabold text-rose-700">
              Rp {loading ? '0' : <LiveCounter end={pengeluaran} />}
            </p>
          </div>
          <div className="bg-violet-50 p-4 md:p-5 rounded-2xl border border-violet-100 animate-elastic-pop" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center gap-2 text-violet-600 mb-2 font-bold text-xs md:text-sm">
              <Wallet size={18} /> Saldo Bersih
            </div>
            <p className="text-xl md:text-2xl font-extrabold text-violet-700">
              Rp {loading ? '0' : <LiveCounter end={saldoBersih} />}
            </p>
          </div>
        </div>

        {/* Rincian Pemasukan dengan Fitur Geser di HP */}
        <div className="mb-10">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-emerald-500 pl-3">Rincian Pemasukan</h3>
          
          {/* overflow-x-auto akan membuat tabel bisa digeser di HP, tapi tidak muncul saat di print */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3 border border-slate-200 font-bold text-sm">No</th>
                  <th className="p-3 border border-slate-200 font-bold text-sm">Nama Penyewa</th>
                  <th className="p-3 border border-slate-200 font-bold text-sm">Kontrakan</th>
                  <th className="p-3 border border-slate-200 font-bold text-right text-sm">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {detailMasuk.length === 0 ? (
                  <tr><td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200 text-sm">Tidak ada pemasukan.</td></tr>
                ) : detailMasuk.map((inv, i) => (
                  <tr key={inv.id} className="animate-elastic-pop" style={{ animationDelay: `${0.6 + (i * 0.05)}s` }}>
                    <td className="p-3 border border-slate-200 text-sm">{i + 1}</td>
                    <td className="p-3 border border-slate-200 font-medium text-sm">{inv.tenants?.nama}</td>
                    <td className="p-3 border border-slate-200 text-sm">{inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama}</td>
                    <td className="p-3 border border-slate-200 text-right font-medium text-sm">Rp {inv.nominal.toLocaleString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rincian Pengeluaran dengan Fitur Geser di HP */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-rose-500 pl-3">Rincian Pengeluaran</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3 border border-slate-200 font-bold text-sm">No</th>
                  <th className="p-3 border border-slate-200 font-bold text-sm">Tanggal</th>
                  <th className="p-3 border border-slate-200 font-bold text-sm">Kategori</th>
                  <th className="p-3 border border-slate-200 font-bold text-sm">Catatan</th>
                  <th className="p-3 border border-slate-200 font-bold text-right text-sm">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {detailKeluar.length === 0 ? (
                  <tr><td colSpan={5} className="p-4 text-center text-slate-500 border border-slate-200 text-sm">Tidak ada pengeluaran.</td></tr>
                ) : detailKeluar.map((exp, i) => (
                  <tr key={exp.id} className="animate-elastic-pop" style={{ animationDelay: `${0.8 + (i * 0.05)}s` }}>
                    <td className="p-3 border border-slate-200 text-sm">{i + 1}</td>
                    <td className="p-3 border border-slate-200 text-sm">{new Date(exp.tanggal).toLocaleDateString('id-ID')}</td>
                    <td className="p-3 border border-slate-200 font-medium text-sm">{exp.kategori}</td>
                    <td className="p-3 border border-slate-200 text-slate-500 text-sm">{exp.catatan || '-'}</td>
                    <td className="p-3 border border-slate-200 text-right font-medium text-sm">Rp {exp.nominal.toLocaleString('id-ID')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-16 flex justify-end text-center text-sm">
          <div>
            <p className="text-slate-600 mb-16">Mengetahui,</p>
            <p className="font-bold text-slate-800 border-t border-slate-400 pt-2 px-8">Pengelola Kontrakan</p>
          </div>
        </div>

      </div>
    </div>
  )
}