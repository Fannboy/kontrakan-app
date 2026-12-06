'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail, Star } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [shake, setShake] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      setShake(true)
      setTimeout(() => setShake(false), 400)
    } else {
      document.cookie = `sb-access-token=1; path=/; max-age=86400`
      window.location.href = '/dashboard'
    }
  }

  return (
    // Background Mesh Gradient (Cahaya di belakang kaca)
    <div className={`flex min-h-screen items-center justify-center bg-mesh p-4 relative overflow-hidden transition-all ${shake ? 'animate-screen-shake' : ''}`}>
      
      {/* Card dengan Efek Liquid Glass & Drop-in Impact */}
      <Card className="w-full max-w-md glass-panel relative z-10 animate-drop-in border-0">
        <CardHeader className="space-y-2 text-center pb-6 pt-8">
          
          {/* Ikon Gembok Liquid Glass */}
          <div className="mx-auto animate-float glass-button w-16 h-16 rounded-2xl flex items-center justify-center text-pink-500 mb-2 relative">
            <Lock size={28} />
          </div>
          
          <CardTitle className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 relative">
            Selamat Datang
            <Star className="absolute -top-3 -right-4 text-yellow-400 animate-sparkle" size={20} />
            <Star className="absolute -bottom-2 -left-2 text-pink-400 animate-sparkle" size={14} />
          </CardTitle>
          
          <CardDescription className="text-slate-600 font-medium">
            Masuk untuk mengelola kontrakan Anda
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Email</Label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-pink-400 group-focus-within:text-violet-500 transition-colors z-10" />
                <Input 
                  type="email" 
                  placeholder="admin@email.com" 
                  className="pl-12 h-12 glass-input rounded-xl font-medium relative z-0"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-slate-700 font-bold ml-1">Password</Label>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-pink-400 group-focus-within:text-violet-500 transition-colors z-10" />
                <Input 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-12 h-12 glass-input rounded-xl font-medium relative z-0"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            {error && (
              <div className="relative">
                <p className="text-sm font-bold text-rose-500 bg-rose-50/80 backdrop-blur-sm p-3 rounded-xl border border-rose-100 text-center animate-shake">
                  {error}
                </p>
                <div className="absolute -top-2 -right-2 text-rose-500 font-black text-xl animate-emote">!</div>
              </div>
            )}
            
            {/* Tombol Liquid Glass dengan Animasi */}
            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold glass-button text-pink-600 rounded-xl mt-2 hover-stretch active-squash relative overflow-hidden group" 
              disabled={loading}
            >
              {loading && <span className="absolute inset-0 animate-slash"></span>}
              
              {loading ? (
                <span className="flex items-center gap-2 relative z-10">
                  <div className="w-4 h-4 bg-pink-200 rounded-full absolute animate-smoke"></div>
                  <div className="w-4 h-4 border-2 border-pink-500 border-t-transparent rounded-full animate-spin relative z-10"></div>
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