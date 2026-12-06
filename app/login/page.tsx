'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail, Sparkles } from 'lucide-react'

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
      {/* Dekorasi Background Anime */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-pink-200 rounded-full blur-[100px] opacity-60 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-200 rounded-full blur-[100px] opacity-60 animate-pulse"></div>

      <Card className="w-full max-w-md shadow-2xl shadow-violet-200/50 border-2 border-white/60 backdrop-blur-lg bg-white/80 relative z-10 rounded-3xl">
        <CardHeader className="space-y-2 text-center pb-6 pt-8">
          {/* Ikon Gembok Gradasi dengan Animasi Mengapung */}
          <div className="mx-auto animate-float bg-gradient-to-tr from-pink-500 to-violet-500 w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-2 shadow-lg shadow-pink-300 relative">
            <Lock size={28} />
            <Sparkles size={16} className="absolute -top-1 -right-1 text-yellow-300" />
          </div>
          <CardTitle className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600">
            Selamat Datang
          </CardTitle>
          <CardDescription className="text-slate-500 font-medium">
            Masuk untuk mengelola kontrakan Anda
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-pink-400" />
                <Input 
                  type="email" 
                  placeholder="admin@email.com" 
                  className="pl-12 h-12 bg-white/60 border-pink-100 focus:border-violet-400 focus:ring-violet-400 rounded-xl transition-all font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Password</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-pink-400" />
                <Input 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-12 h-12 bg-white/60 border-pink-100 focus:border-violet-400 focus:ring-violet-400 rounded-xl transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            {/* Efek Shake (Getar) jika Error */}
            {error && (
              <p className="text-sm font-bold text-rose-500 bg-rose-50 p-3 rounded-xl border border-rose-100 text-center animate-shake">
                {error}
              </p>
            )}
            
            {/* Tombol dengan Efek Squash & Stretch dan Slash Impact */}
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold shadow-lg shadow-violet-300 transition-all duration-300 bg-gradient-to-r from-pink-500 to-violet-500 text-white rounded-xl mt-2 hover-stretch active-squash relative overflow-hidden group" 
              disabled={loading}
            >
              {/* Efek Slash (Kilat Putih) saat Loading */}
              {loading && <span className="absolute inset-0 animate-slash"></span>}
              
              {loading ? (
                <span className="flex items-center gap-2 relative z-10">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Memproses...
                </span>
              ) : (
                <span className="relative z-10">Masuk ke Dashboard</span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}