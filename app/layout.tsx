'use client'

import './globals.css'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { LayoutDashboard, Home, Users, Receipt, CreditCard, Wallet, LogOut, FileText } from 'lucide-react'

// Metadata untuk Judul & Logo
export const metadata = {
  title: "Kontrakan Bu Aliyah Sari", // <-- GANTI NAMA KONTRAKAN DI SINI
  description: "Sistem Manajemen Kontrakan",
  icons: {
    icon: "/icon.png",
  },
  manifest: "/manifest.json",
};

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
    { name: 'Laporan', path: '/reports', icon: <FileText size={20} /> },
  ]

  if (pathname === '/login' || pathname === '/receipt') {
    return <html lang="en"><body>{children}</body></html>
  }

  return (
    <html lang="en">
      <body className="flex flex-col md:flex-row min-h-screen bg-mesh text-slate-800">
        
        {/* HEADER KHUSUS HP (Liquid Glass) */}
        <div className="md:hidden glass-panel !rounded-none !border-t-0 !border-l-0 !border-r-0 sticky top-0 z-50 print:hidden">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Logo di HP */}
              <div className="glass-button p-1.5 rounded-xl text-pink-500 overflow-hidden">
                <img src="/icon.png" alt="Logo" className="w-6 h-6 object-contain" />
              </div>
              
              {/* NAMA APLIKASI DI HP */}
              <h1 className="text-lg font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">Kontrakan Pak Irfan</h1>
            </div>
            <button onClick={handleLogout} className="glass-button text-pink-500 p-2 rounded-xl active-squash">
              <LogOut size={18} />
            </button>
          </div>
          
          <div className="flex overflow-x-auto px-2 pb-2 gap-2 hide-scrollbar">
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 transform active-squash ${
                  pathname === menu.path
                    ? 'glass-button text-violet-700 shadow-sm'
                    : 'text-slate-500 hover:bg-white/40'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </div>
        </div>

        {/* SIDEBAR LAPTOP (Liquid Glass) */}
        <aside className="w-64 glass-panel !rounded-none !border-t-0 !border-l-0 !border-b-0 hidden md:flex flex-col h-screen sticky top-0 print:hidden z-40">
          <div className="p-6 border-b border-white/40 flex items-center gap-3">
            {/* Logo di Laptop */}
            <div className="glass-button p-2.5 rounded-2xl text-pink-500 overflow-hidden">
              <img src="/icon.png" alt="Logo" className="w-6 h-6 object-contain" />
            </div>
            
            {/* NAMA APLIKASI DI LAPTOP */}
            <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 tracking-tight">Kontrakan Pak Irfan</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <p className="text-xs font-bold text-pink-400 mb-3 px-4 uppercase tracking-widest">Menu Utama</p>
            {menus.map((menu) => (
              <Link
                key={menu.path}
                href={menu.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 transform hover-stretch active-squash ${
                  pathname === menu.path
                    ? 'glass-button text-violet-700 shadow-md'
                    : 'text-slate-500 hover:bg-white/40'
                }`}
              >
                {menu.icon}
                {menu.name}
              </Link>
            ))}
          </nav>

          <div className="p-4 border-t border-white/40">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm text-pink-600 glass-button rounded-2xl font-bold transition-all duration-300 active-squash"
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