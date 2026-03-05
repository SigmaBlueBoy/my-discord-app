'use client'

import { useState, useEffect } from 'react'
import { handleLogin, handleSignUp } from './actions'
import { supabase } from '@/app/lib/supabase'

export default function AuthPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [message, setMessage] = useState('')
  const [isTeleporting, setIsTeleporting] = useState(false)

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session && !isTeleporting) {
        window.location.href = '/chat'
      }
    }
    checkUser()
  }, [isTeleporting])

  async function clientAction(formData: FormData) {
    setMessage('Initializing...')
    const result = isRegistering ? await handleSignUp(formData) : await handleLogin(formData)
    
    if (result.error) {
      setMessage(`❌ ${result.error}`)
    } else {
      setIsTeleporting(true)
      // Force the browser to refresh and go to chat
      window.location.replace(result.redirectTo || '/chat')
    }
  }

  if (isTeleporting) {
    return (
      <div className="h-screen bg-[#0f0f12] flex flex-col items-center justify-center text-white italic font-black">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        TELEPORTING...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0f0f12] flex items-center justify-center p-6 text-white font-sans">
      <div className="w-full max-w-md bg-[#16161a] border border-white/10 rounded-[32px] p-10 shadow-2xl">
        <h1 className="text-4xl font-black text-center mb-8 italic uppercase tracking-tighter">Aether</h1>
        
        {message && <div className="mb-6 p-4 rounded-xl text-center bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold">{message}</div>}

        <form action={clientAction} className="space-y-6">
          <input name="identifier" required type="email" className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 outline-none" placeholder="Email" />
          <input name="password" type="password" required className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 outline-none" placeholder="Password" />
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl uppercase italic tracking-widest transition-all">
            {isRegistering ? 'Initialize' : 'Login'}
          </button>
        </form>

        <button onClick={() => setIsRegistering(!isRegistering)} className="w-full mt-8 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
          {isRegistering ? 'Already have an account? Log in' : 'New here? Create Account'}
        </button>
      </div>
    </div>
  )
}