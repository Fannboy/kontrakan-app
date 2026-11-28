'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { LayoutDashboard, Home, Users, Receipt, CreditCard, Wallet, LogOut } from 'lucide-react'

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
  ]

  if (pathname === '/login' || pathname === '/receipt') {
    return <html lang="en"><body>{children}</body></html>
  }

  return (
    <html lang="en">
      <body className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800">
        
        {/* HEADER KHUSUS HP */}
        <div className="md:hidden bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg text-white">
                <Home size={18} />
              </div>
              <h1 className="text-lg font-bold">Kontrakan<span className="text-blue-600">.ku</span></h1>
            </div>
            <button onClick={handleLogout} className="text-red-500 bg-red-50 p-2 rounded-lg">
              <LogOut size={18} />
            </button>
          </div>
          
          <div className="flex overflow-x-auto px-2 pb-2 gap-1 hide-scrollbar">
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  pathname === menu.path
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </div>
        </div>

        {/* SIDEBAR LAPTOP */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col h-screen sticky top-0 shadow-sm">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Home size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">Kontrakan<span className="text-blue-600">.ku</span></h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            <p className="text-xs font-semibold text-slate-400 mb-2 px-3 uppercase tracking-wider">Menu Utama</p>
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  pathname === menu.path
                    ? 'bg-blue-50 text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-3 text-sm text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors"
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