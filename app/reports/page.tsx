'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Printer, TrendingUp, TrendingDown, Wallet, Download, Star } from 'lucide-react'

// Komponen Live Counter (Angka berjalan naik)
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

  // FUNGSI EXPORT KE EXCEL (CSV)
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
      {/* HEADER (Sembunyi saat di-print) */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden animate-drop-in">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">Laporan Bulanan</h1>
          <p className="text-slate-500 font-medium mt-1">Rekap arus kas dan keuangan kontrakan.</p>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          {/* Tombol Export dengan Sparkle & Squash */}
          <button onClick={exportToExcel} className="flex-1 md:flex-none h-11 px-6 bg-white border-2 border-emerald-200 hover:bg-emerald-50 text-emerald-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-sm hover-stretch active-squash relative overflow-hidden group">
            <Download size={18} className="relative z-10" /> 
            <span className="relative z-10">Export Excel</span>
            <Star size={12} className="absolute top-1 right-1 text-emerald-400 animate-sparkle z-10" />
          </button>
          
          {/* Tombol Cetak dengan Squash */}
          <button onClick={() => window.print()} className="flex-1 md:flex-none h-11 px-6 bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-pink-200 transform hover-stretch active-squash">
            <Printer size={18} /> Cetak PDF
          </button>
        </div>
      </div>

      {/* FILTER BULAN (Sembunyi saat di-print) */}
      <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-xl shadow-slate-200/50 border border-white mb-8 print:hidden animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Pilih Bulan Laporan</label>
        <input type="month" className="w-full md:w-1/2 h-11 px-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/60 transition-all font-bold animate-overshoot" value={bulan} onChange={(e) => setBulan(e.target.value)} />
      </div>

      {/* KERTAS LAPORAN DENGAN DROP-IN */}
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-slate-200 print:shadow-none print:border-none print:p-0 animate-drop-in" style={{ animationDelay: '0.2s' }}>
        
        {/* Kop Laporan */}
        <div className="text-center border-b-2 border-slate-800 pb-6 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 uppercase">Laporan Keuangan Kontrakan</h2>
          <p className="text-slate-500 font-medium mt-1">Periode: {bulan}</p>
        </div>

        {/* Ringkasan Angka dengan Live Counter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 animate-elastic-pop" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center gap-2 text-emerald-600 mb-2 font-bold">
              <TrendingUp size={18} /> Total Pemasukan
            </div>
            <p className="text-2xl font-extrabold text-emerald-700">
              Rp {loading ? '0' : <LiveCounter end={pemasukan} />}
            </p>
          </div>
          <div className="bg-rose-50 p-5 rounded-2xl border border-rose-100 animate-elastic-pop" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-2 text-rose-600 mb-2 font-bold">
              <TrendingDown size={18} /> Total Pengeluaran
            </div>
            <p className="text-2xl font-extrabold text-rose-700">
              Rp {loading ? '0' : <LiveCounter end={pengeluaran} />}
            </p>
          </div>
          <div className="bg-violet-50 p-5 rounded-2xl border border-violet-100 animate-elastic-pop" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center gap-2 text-violet-600 mb-2 font-bold">
              <Wallet size={18} /> Saldo Bersih
            </div>
            <p className="text-2xl font-extrabold text-violet-700">
              Rp {loading ? '0' : <LiveCounter end={saldoBersih} />}
            </p>
          </div>
        </div>

        {/* Detail Pemasukan */}
        <div className="mb-10">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-emerald-500 pl-3">Rincian Pemasukan</h3>
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3 border border-slate-200 font-bold">No</th>
                <th className="p-3 border border-slate-200 font-bold">Nama Penyewa</th>
                <th className="p-3 border border-slate-200 font-bold">Kontrakan</th>
                <th className="p-3 border border-slate-200 font-bold text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {detailMasuk.length === 0 ? (
                <tr><td colSpan={4} className="p-4 text-center text-slate-500 border border-slate-200">Tidak ada pemasukan.</td></tr>
              ) : detailMasuk.map((inv, i) => (
                <tr key={inv.id} className="animate-elastic-pop" style={{ animationDelay: `${0.6 + (i * 0.05)}s` }}>
                  <td className="p-3 border border-slate-200">{i + 1}</td>
                  <td className="p-3 border border-slate-200 font-medium">{inv.tenants?.nama}</td>
                  <td className="p-3 border border-slate-200">{inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama}</td>
                  <td className="p-3 border border-slate-200 text-right font-medium">Rp {inv.nominal.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail Pengeluaran */}
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-rose-500 pl-3">Rincian Pengeluaran</h3>
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-3 border border-slate-200 font-bold">No</th>
                <th className="p-3 border border-slate-200 font-bold">Tanggal</th>
                <th className="p-3 border border-slate-200 font-bold">Kategori</th>
                <th className="p-3 border border-slate-200 font-bold">Catatan</th>
                <th className="p-3 border border-slate-200 font-bold text-right">Nominal</th>
              </tr>
            </thead>
            <tbody>
              {detailKeluar.length === 0 ? (
                <tr><td colSpan={5} className="p-4 text-center text-slate-500 border border-slate-200">Tidak ada pengeluaran.</td></tr>
              ) : detailKeluar.map((exp, i) => (
                <tr key={exp.id} className="animate-elastic-pop" style={{ animationDelay: `${0.8 + (i * 0.05)}s` }}>
                  <td className="p-3 border border-slate-200">{i + 1}</td>
                  <td className="p-3 border border-slate-200">{new Date(exp.tanggal).toLocaleDateString('id-ID')}</td>
                  <td className="p-3 border border-slate-200 font-medium">{exp.kategori}</td>
                  <td className="p-3 border border-slate-200 text-slate-500">{exp.catatan || '-'}</td>
                  <td className="p-3 border border-slate-200 text-right font-medium">Rp {exp.nominal.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Tanda Tangan */}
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