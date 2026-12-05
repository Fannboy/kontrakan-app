'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Otomatis arahkan ke halaman login
    router.push('/login')
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <p className="text-slate-500 font-medium">Mengalihkan ke halaman login...</p>
    </div>
  )
}