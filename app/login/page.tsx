'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail, Sparkles, Star } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  // State untuk animasi Screen Shake
  const [shake, setShake] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      
      // Memicu efek Screen Shake saat error
      setShake(true)
      setTimeout(() => setShake(false), 400)
    } else {
      document.cookie = `sb-access-token=1; path=/; max-age=86400`
      window.location.href = '/dashboard'
    }
  }

  return (
    // Efek Screen Shake dipicu oleh state `shake`
    <div className={`flex min-h-screen items-center justify-center bg-slate-50 p-4 relative overflow-hidden transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      
      {/* Dekorasi Background Anime */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-pink-200 rounded-full blur-[100px] opacity-60 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-200 rounded-full blur-[100px] opacity-60 animate-pulse"></div>

      {/* Card dengan Animasi Drop-In Impact */}
      <Card className="w-full max-w-md shadow-2xl shadow-violet-200/50 border-2 border-white/60 backdrop-blur-lg bg-white/80 relative z-10 rounded-3xl animate-drop-in">
        <CardHeader className="space-y-2 text-center pb-6 pt-8">
          {/* Ikon Gembok Gradasi dengan Animasi Mengapung */}
          <div className="mx-auto animate-float bg-gradient-to-tr from-pink-500 to-violet-500 w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-2 shadow-lg shadow-pink-300 relative">
            <Lock size={28} />
          </div>
          
          {/* Judul dengan Sparkle */}
          <CardTitle className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 relative">
            Selamat Datang
            <Star className="absolute -top-3 -right-4 text-yellow-300 animate-sparkle" size={20} />
            <Star className="absolute -bottom-2 -left-2 text-pink-300 animate-sparkle" size={14} />
          </CardTitle>
          
          <CardDescription className="text-slate-500 font-medium">
            Masuk untuk mengelola kontrakan Anda
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Email</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-pink-400 group-focus-within:text-violet-500 transition-colors" />
                <Input 
                  type="email" 
                  placeholder="admin@email.com" 
                  className="pl-12 h-12 bg-white/60 border-pink-100 focus:border-violet-400 focus:ring-violet-400 rounded-xl transition-all font-medium animate-overshoot"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Password</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-pink-400 group-focus-within:text-violet-500 transition-colors" />
                <Input 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-12 h-12 bg-white/60 border-pink-100 focus:border-violet-400 focus:ring-violet-400 rounded-xl transition-all font-medium animate-overshoot"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            {/* Efek Shake (Getar) jika Error & Emote Lines */}
            {error && (
              <div className="relative">
                <p className="text-sm font-bold text-rose-500 bg-rose-50 p-3 rounded-xl border border-rose-100 text-center animate-shake">
                  {error}
                </p>
                {/* Emote lines (tanda seru) */}
                <div className="absolute -top-2 -right-2 text-rose-500 font-black text-xl animate-emote">!</div>
              </div>
            )}
            
            {/* Tombol dengan Efek Squash & Stretch, Slash Impact, dan Smoke Puff */}
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold shadow-lg shadow-violet-300 transition-all duration-300 bg-gradient-to-r from-pink-500 to-violet-500 text-white rounded-xl mt-2 hover-stretch active-squash relative overflow-hidden group" 
              disabled={loading}
            >
              {/* Efek Slash (Kilat Putih) saat Loading */}
              {loading && <span className="absolute inset-0 animate-slash"></span>}
              
              {loading ? (
                <span className="flex items-center gap-2 relative z-10">
                  {/* Efek Smoke Puff saat loading */}
                  <div className="w-4 h-4 bg-white/50 rounded-full absolute animate-smoke"></div>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin relative z-10"></div>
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