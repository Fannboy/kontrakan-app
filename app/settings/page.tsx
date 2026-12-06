'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Settings, Save } from 'lucide-react'

export default function SettingsPage() {
  const [namaKontrakan, setNamaKontrakan] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  async function loadSettings() {
    setLoading(true)
    const { data } = await supabase.from('settings').select('value').eq('id', 'nama_kontrakan').single()
    if (data) setNamaKontrakan(data.value)
    setLoading(false)
  }

  useEffect(() => { loadSettings() }, [])

  async function simpan(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    
    const { error } = await supabase.from('settings').update({ value: namaKontrakan }).eq('id', 'nama_kontrakan')
    
    if (error) alert('Gagal menyimpan: ' + error.message)
    else {
      alert('Nama kontrakan berhasil diubah!')
      // Refresh agar sidebar langsung berubah
      window.location.href = '/dashboard' 
    }
    setSaving(false)
  }

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-violet-600 animate-drop-in">Pengaturan</h1>
        <p className="text-slate-500 font-medium mt-1">Ubah identitas kontrakan Anda.</p>
      </div>

      <div className="glass-panel p-6 md:p-8 animate-drop-in" style={{ animationDelay: '0.1s' }}>
        <form onSubmit={simpan} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">Nama Kontrakan</label>
            <div className="relative">
              <Settings className="absolute left-4 top-3.5 h-5 w-5 text-pink-400" />
              <input 
                type="text" 
                className="w-full h-12 pl-12 pr-4 glass-input rounded-xl font-bold text-lg" 
                placeholder="Contoh: Kontrakan Bu Aliyah Sari" 
                value={namaKontrakan} 
                onChange={(e) => setNamaKontrakan(e.target.value)} 
                required 
              />
            </div>
            <p className="text-xs text-slate-500 mt-2 ml-1">Nama ini akan muncul di menu utama dan kop laporan.</p>
          </div>

          <button type="submit" disabled={saving} className="w-full md:w-auto h-12 px-8 glass-button text-violet-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all duration-300 transform hover-stretch active-squash">
            <Save size={18} /> {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </div>
  )
}