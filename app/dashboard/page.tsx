'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { TrendingUp, TrendingDown, AlertCircle, Home, ArrowRight, UserX } from 'lucide-react'
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

// Komponen Live Counter (Angka berjalan)
function LiveCounter({ end, duration = 1500 }: { end: number, duration?: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let startTime: number | null = null;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const percentage = Math.min(progress / duration, 1);
      
      // Efek Elastic (melambat di akhir)
      const easeOutQuart = 1 - Math.pow(1 - percentage, 4);
      
      setCount(Math.floor(end * easeOutQuart));

      if (percentage < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <>{count.toLocaleString('id-ID')}</>;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [pemasukan, setPemasukan] = useState(0)
  const [pengeluaran, setPengeluaran] = useState(0)
  const [tunggakan, setTunggakan] = useState(0)
  const [totalUnit, setTotalUnit] = useState(0)
  const [unitTerisi, setUnitTerisi] = useState(0)
  const [tunggakanList, setTunggakanList] = useState<any[]>([])
  const [chartData, setChartData] = useState<any[]>([])

  async function loadDashboardData() {
    setLoading(true)
    const now = new Date()
    const bulanIni = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    const { data: invsLunas } = await supabase.from('invoices').select('nominal').eq('status', 'lunas').eq('bulan', bulanIni)
    setPemasukan(invsLunas?.reduce((sum, p) => sum + p.nominal, 0) || 0)

    const { data: exps } = await supabase.from('expenses').select('nominal').gte('tanggal', `${bulanIni}-01`).lte('tanggal', `${bulanIni}-31`)
    setPengeluaran(exps?.reduce((sum, e) => sum + e.nominal, 0) || 0)

    const { data: invs } = await supabase.from('invoices')
      .select('nominal, bulan, tenants(nama, units(nama, lokasi))')
      .neq('status', 'lunas')
      .order('bulan', { ascending: true })
    
    setTunggakan(invs?.reduce((sum, i) => sum + i.nominal, 0) || 0)
    setTunggakanList(invs || [])

    const { data: units } = await supabase.from('units').select('*').order('lokasi', { ascending: true })
    setTotalUnit(units?.length || 0)
    setUnitTerisi(units?.filter(u => u.status === 'terisi').length || 0)

    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({
        name: d.toLocaleDateString('id-ID', { month: 'short' }),
        fullMonth: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      })
    }

    const chartStats = await Promise.all(months.map(async (m) => {
      const { data: p } = await supabase.from('invoices').select('nominal').eq('status', 'lunas').eq('bulan', m.fullMonth)
      const { data: e } = await supabase.from('expenses').select('nominal').gte('tanggal', `${m.fullMonth}-01`).lte('tanggal', `${m.fullMonth}-31`)
      return {
        name: m.name,
        Pemasukan: p?.reduce((sum, x) => sum + x.nominal, 0) || 0,
        Pengeluaran: e?.reduce((sum, x) => sum + x.nominal, 0) || 0,
      }
    }))
    setChartData(chartStats)
    setLoading(false)
  }

  useEffect(() => { loadDashboardData() }, [])

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 animate-drop-in">Ringkasan</h1>
        <p className="text-slate-500 font-medium mt-1">Pantau arus kas dan status kontrakan kamu hari ini.</p>
      </div>

      {/* Kartu Keuangan dengan Efek Staggered Pop (Muncul Bergantian) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Pemasukan */}
        <div className="bg-gradient-to-br from-emerald-400 to-teal-500 p-6 rounded-3xl shadow-lg shadow-emerald-200/50 text-white relative overflow-hidden transform hover:scale-[1.03] transition-transform duration-300 animate-elastic-pop">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-emerald-50 mb-2">Pemasukan Bulan Ini</p>
              <p className="text-3xl font-extrabold">
                Rp {loading ? '0' : <LiveCounter end={pemasukan} />}
              </p>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        {/* Pengeluaran */}
        <div className="bg-gradient-to-br from-rose-400 to-pink-500 p-6 rounded-3xl shadow-lg shadow-pink-200/50 text-white relative overflow-hidden transform hover:scale-[1.03] transition-transform duration-300 animate-elastic-pop" style={{ animationDelay: '0.1s' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-pink-50 mb-2">Pengeluaran Bulan Ini</p>
              <p className="text-3xl font-extrabold">
                Rp {loading ? '0' : <LiveCounter end={pengeluaran} />}
              </p>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <TrendingDown size={24} />
            </div>
          </div>
        </div>

        {/* Tunggakan */}
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-6 rounded-3xl shadow-lg shadow-amber-200/50 text-white relative overflow-hidden transform hover:scale-[1.03] transition-transform duration-300 animate-elastic-pop" style={{ animationDelay: '0.2s' }}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-amber-50 mb-2">Total Tunggakan</p>
              <p className="text-3xl font-extrabold">
                Rp {loading ? '0' : <LiveCounter end={tunggakan} />}
              </p>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Grafik */}
        <div className="lg:col-span-2">
          <div className="bg-white/70 backdrop-blur-md p-6 rounded-3xl border border-white shadow-xl shadow-slate-200/50 h-full animate-drop-in" style={{ animationDelay: '0.3s' }}>
            <h2 className="text-lg font-bold text-slate-800 mb-6">Arus Kas 6 Bulan Terakhir</h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `Rp${value / 1000}rb`} />
                  <Tooltip 
                    cursor={{ fill: '#fdf2f8' }}
                    formatter={(value: any) => `Rp ${value.toLocaleString('id-ID')}`}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="Pemasukan" fill="#ec4899" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Pengeluaran" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sidebar Kanan */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-6 rounded-3xl shadow-xl shadow-violet-300/50 text-white relative overflow-hidden animate-elastic-pop" style={{ animationDelay: '0.4s' }}>
            <Home size={100} className="absolute -bottom-6 -right-6 text-white/10" />
            <p className="text-sm font-medium text-violet-200 mb-1">Status Kontrakan</p>
            <div className="flex items-end gap-2 mt-2">
              <p className="text-5xl font-extrabold">{loading ? '0' : <LiveCounter end={unitTerisi} />}</p>
              <p className="text-lg text-violet-200 mb-1">/ {totalUnit} Terisi</p>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-md p-6 rounded-3xl border border-white shadow-lg shadow-slate-200/50 animate-drop-in" style={{ animationDelay: '0.5s' }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-800">Tunggakan</h2>
              <Link href="/invoices" className="text-sm text-pink-600 hover:text-pink-700 font-bold flex items-center gap-1">
                Lihat <ArrowRight size={14} />
              </Link>
            </div>
            
            <div className="space-y-3">
              {tunggakanList.length === 0 ? (
                <div className="text-center py-6 text-slate-400 font-medium">Semua tagihan lunas! 🎉</div>
              ) : (
                tunggakanList.slice(0, 3).map((inv, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-white rounded-2xl border border-slate-100 shadow-sm animate-elastic-pop" style={{ animationDelay: `${0.6 + (i * 0.1)}s` }}>
                    <div className="flex items-center gap-3">
                      <div className="bg-pink-100 p-2 rounded-xl text-pink-600"><UserX size={16} /></div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{inv.tenants?.nama}</p>
                        <p className="text-xs text-slate-500">{inv.tenants?.units?.nama} ({inv.bulan})</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-pink-600 text-sm">Rp {inv.nominal.toLocaleString('id-ID')}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}