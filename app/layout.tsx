'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { LayoutDashboard, Home, Users, Receipt, CreditCard, Wallet, LogOut, FileText } from 'lucide-react'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await supabase.auth.signOut()
    document.cookie = 'sb-access-token=; path=/; max-age=0'
    router.push('/login')
  }

  const menus = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Data Unit', path: '/units', icon: <Home size={20} /> },
    { name: 'Data Penyewa', path: '/tenants', icon: <Users size={20} /> },
    { name: 'Tagihan', path: '/invoices', icon: <Receipt size={20} /> },
    { name: 'Pembayaran', path: '/payments', icon: <CreditCard size={20} /> },
    { name: 'Pengeluaran', path: '/expenses', icon: <Wallet size={20} /> },
    { name: 'Laporan', path: '/reports', icon: <FileText size={20} /> }, // <-- Menu Laporan Ditambahkan
  ]

  if (pathname === '/login' || pathname === '/receipt') {
    return <html lang="en"><body>{children}</body></html>
  }

  return (
    <html lang="en">
      <body className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800">
        
        {/* HEADER KHUSUS HP (Tema Anime) */}
        <div className="md:hidden bg-white/80 backdrop-blur-md border-b border-pink-100 sticky top-0 z-50 print:hidden">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-pink-500 to-violet-500 p-1.5 rounded-xl text-white shadow-sm shadow-pink-200">
                <Home size={18} />
              </div>
              <h1 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">Kontrakan.ku</h1>
            </div>
            <button onClick={handleLogout} className="text-pink-500 bg-pink-50 p-2 rounded-xl hover:bg-pink-100 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
          
          <div className="flex overflow-x-auto px-2 pb-2 gap-2 hide-scrollbar">
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 transform active:scale-95 ${
                  pathname === menu.path
                    ? 'bg-gradient-to-r from-pink-100 to-violet-100 text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:bg-white'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </div>
        </div>

        {/* SIDEBAR LAPTOP (Tema Anime) */}
        <aside className="w-64 bg-white/80 backdrop-blur-md border-r border-pink-100 hidden md:flex flex-col h-screen sticky top-0 shadow-sm print:hidden">
          <div className="p-6 border-b border-pink-50 flex items-center gap-3">
            <div className="bg-gradient-to-tr from-pink-500 to-violet-500 p-2.5 rounded-2xl text-white shadow-lg shadow-pink-200">
              <Home size={22} />
            </div>
            <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 tracking-tight">Kontrakan.ku</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <p className="text-xs font-bold text-pink-400 mb-3 px-4 uppercase tracking-widest">Menu Utama</p>
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 transform hover:scale-[1.03] active:scale-95 ${
                  pathname === menu.path
                    ? 'bg-gradient-to-r from-pink-100 to-violet-100 text-violet-700 shadow-md shadow-pink-200'
                    : 'text-slate-500 hover:bg-white hover:shadow-sm'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-pink-50">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm text-pink-600 hover:bg-pink-50 rounded-2xl font-bold transition-all duration-300 active:scale-95"
            >
              <LogOut size={20} />
              Keluar Aplikasi
            </button>
          </div>
        </aside>

        {/* KONTEN UTAMA */}
        <main className="flex-1 p-4 md:p-10 max-w-full overflow-x-hidden">
          {children}
        </main>
      </body>
    </html>
  )
}