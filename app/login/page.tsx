'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      document.cookie = `sb-access-token=1; path=/; max-age=86400`
      window.location.href = '/dashboard'
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Dekorasi Background */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>

      <Card className="w-full max-w-md shadow-xl border-0 relative z-10">
        <CardHeader className="space-y-2 text-center pb-6 pt-8">
          <div className="mx-auto bg-blue-600 w-12 h-12 rounded-xl flex items-center justify-center text-white mb-2 shadow-lg">
            <Lock size={24} />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-800">Selamat Datang</CardTitle>
          <CardDescription className="text-slate-500">Masuk untuk mengelola kontrakan Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-600">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <Input 
                  type="email" 
                  placeholder="admin@email.com" 
                  className="pl-10 h-11 bg-slate-50"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-600">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <Input 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-10 h-11 bg-slate-50"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </div>
            {error && <p className="text-sm text-red-500 bg-red-50 p-2 rounded-md">{error}</p>}
            <Button type="submit" className="w-full h-11 text-base font-medium shadow-md transition-all hover:shadow-lg" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}