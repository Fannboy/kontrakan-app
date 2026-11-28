'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { TrendingUp, TrendingDown, AlertCircle, Home, ArrowRight, UserX, DoorOpen, MapPin } from 'lucide-react'
import Link from 'next/link'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [pemasukan, setPemasukan] = useState(0)
  const [pengeluaran, setPengeluaran] = useState(0)
  const [tunggakan, setTunggakan] = useState(0)
  const [totalUnit, setTotalUnit] = useState(0)
  const [unitTerisi, setUnitTerisi] = useState(0)
  const [tunggakanList, setTunggakanList] = useState<any[]>([])
  const [kosongList, setKosongList] = useState<any[]>([])
  const [chartData, setChartData] = useState<any[]>([])

  async function loadDashboardData() {
    setLoading(true)
    const now = new Date()
    const bulanIni = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

    // 1. Pemasukan Bulan Ini
    const { data: invsLunas } = await supabase.from('invoices').select('nominal').eq('status', 'lunas').eq('bulan', bulanIni)
    setPemasukan(invsLunas?.reduce((sum, p) => sum + p.nominal, 0) || 0)

    // 2. Pengeluaran Bulan Ini
    const { data: exps } = await supabase.from('expenses').select('nominal').gte('tanggal', `${bulanIni}-01`).lte('tanggal', `${bulanIni}-31`)
    setPengeluaran(exps?.reduce((sum, e) => sum + e.nominal, 0) || 0)

    // 3. Data Tunggakan
    const { data: invs } = await supabase.from('invoices')
      .select('nominal, bulan, tenants(nama, units(nama, lokasi))')
      .neq('status', 'lunas')
      .order('bulan', { ascending: true })
    
    setTunggakan(invs?.reduce((sum, i) => sum + i.nominal, 0) || 0)
    setTunggakanList(invs || [])

    // 4. Data Unit & Daftar yang Kosong
    const { data: units } = await supabase.from('units').select('*').order('lokasi', { ascending: true })
    setTotalUnit(units?.length || 0)
    setUnitTerisi(units?.filter(u => u.status === 'terisi').length || 0)
    
    // Ambil unit yang kosong saja
    const unitsKosong = units?.filter(u => u.status === 'kosong') || []
    setKosongList(unitsKosong)

    // 5. Data Grafik (6 Bulan Terakhir)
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
        <h1 className="text-3xl font-bold text-slate-800">Ringkasan</h1>
        <p className="text-slate-500 mt-1">Pantau arus kas dan status kontrakan kamu hari ini.</p>
      </div>

      {/* Kartu Keuangan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full opacity-50"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-2">Pemasukan Bulan Ini</p>
              <p className="text-3xl font-bold text-emerald-600">
                {loading ? '...' : `Rp ${pemasukan.toLocaleString('id-ID')}`}
              </p>
            </div>
            <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full opacity-50"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-2">Pengeluaran Bulan Ini</p>
              <p className="text-3xl font-bold text-rose-600">
                {loading ? '...' : `Rp ${pengeluaran.toLocaleString('id-ID')}`}
              </p>
            </div>
            <div className="bg-rose-100 p-3 rounded-xl text-rose-600">
              <TrendingDown size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full opacity-50"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-2">Total Tunggakan</p>
              <p className="text-3xl font-bold text-amber-500">
                {loading ? '...' : `Rp ${tunggakan.toLocaleString('id-ID')}`}
              </p>
            </div>
            <div className="bg-amber-100 p-3 rounded-xl text-amber-500">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Kolom Kiri: Grafik */}
        <div className="lg:col-span-2">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-full">
            <h2 className="text-lg font-bold text-slate-800 mb-6">Arus Kas 6 Bulan Terakhir</h2>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `Rp${value / 1000}rb`} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    formatter={(value: any) => `Rp ${value.toLocaleString('id-ID')}`}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="Pemasukan" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="Pengeluaran" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Status & List */}
        <div className="space-y-6">
          {/* Status Unit */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-md text-white relative overflow-hidden">
            <Home size={80} className="absolute -bottom-4 -right-4 text-slate-700 opacity-30" />
            <p className="text-sm font-medium text-slate-300 mb-1">Status Kontrakan</p>
            <div className="flex items-end gap-2 mt-2">
              <p className="text-4xl font-bold">{loading ? '...' : unitTerisi}</p>
              <p className="text-lg text-slate-400 mb-1">/ {totalUnit} Terisi</p>
            </div>
          </div>

          {/* Daftar Tunggakan Mini */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-800">Tunggakan</h2>
              <Link href="/invoices" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                Lihat <ArrowRight size={14} />
              </Link>
            </div>
            
            <div className="space-y-3">
              {tunggakanList.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">Semua tagihan lunas! 🎉</div>
              ) : (
                tunggakanList.slice(0, 3).map((inv, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="bg-rose-100 p-2 rounded-lg text-rose-600"><UserX size={16} /></div>
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{inv.tenants?.nama}</p>
                        <p className="text-xs text-slate-500">{inv.tenants?.units?.lokasi ? `${inv.tenants.units.lokasi} - ${inv.tenants.units.nama}` : inv.tenants?.units?.nama} ({inv.bulan})</p>
                      </div>
                    </div>
                    <p className="font-semibold text-rose-600 text-sm">Rp {inv.nominal.toLocaleString('id-ID')}</p>
                  </div>
                ))
              )}
              {tunggakanList.length > 3 && (
                <p className="text-center text-xs text-slate-400 pt-2">+ {tunggakanList.length - 3} tunggakan lainnya</p>
              )}
            </div>
          </div>

          {/* Daftar Kontrakan Kosong */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-slate-800">Kontrakan Kosong</h2>
              <Link href="/units" className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
                Lihat <ArrowRight size={14} />
              </Link>
            </div>
            
            <div className="space-y-3">
              {kosongList.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">Semua kontrakan terisi! 🎉</div>
              ) : (
                kosongList.slice(0, 3).map((unit, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-100 p-2 rounded-lg text-amber-600"><DoorOpen size={16} /></div>
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{unit.nama}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={10} /> {unit.lokasi || '-'}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-1 rounded-md">Kosong</span>
                  </div>
                ))
              )}
              {kosongList.length > 3 && (
                <p className="text-center text-xs text-slate-400 pt-2">+ {kosongList.length - 3} kontrakan kosong lainnya</p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}