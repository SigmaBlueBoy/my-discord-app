'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { handleLogin, handleSignUp } from './actions'
import { Eye, EyeOff, Check, Circle } from 'lucide-react'

export default function AuthPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const router = useRouter()

  const requirements = [
    { label: '8+ Characters', met: password.length >= 8 },
    { label: 'One Uppercase', met: /[A-Z]/.test(password) },
    { label: 'One Number', met: /[0-9]/.test(password) },
  ]
  const strengthScore = requirements.filter(r => r.met).length

  async function clientAction(formData: FormData) {
    setMessage('Processing...')
    const result = isRegistering ? await handleSignUp(formData) : await handleLogin(formData)
    if (result.error) {
      setMessage(`❌ ${result.error}`)
    } else {
      setMessage(`✅ ${result.success}`)
      // If login is successful, go to the setup page
      if (!isRegistering) setTimeout(() => router.push('/setup'), 1000)
    }
  }

  return (
    <div className="min-h-screen bg-[#0f0f12] flex items-center justify-center p-6 text-white font-sans">
      <div className="w-full max-w-md bg-[#16161a] border border-white/10 rounded-[32px] p-10 shadow-2xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black tracking-tighter mb-2 italic uppercase">Aether</h1>
          <p className="text-gray-400 text-sm tracking-tight">{isRegistering ? 'Create your identity' : 'Welcome back'}</p>
        </div>

        {message && <div className="mb-6 p-4 rounded-xl text-sm text-center border bg-indigo-500/10 border-indigo-500/30 text-indigo-300">{message}</div>}

        <form action={clientAction} className="space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Email Address</label>
            <input name="identifier" required className="w-full bg-black/40 border border-white/5 rounded-2xl px-5 py-4 outline-none transition-all placeholder:text-gray-700" placeholder="name@email.com" />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Password</label>
            <div className="flex gap-3 items-center">
              <input 
                name="password" 
                type={showPassword ? "text" : "password"} 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-black/40 border border-white/5 rounded-2xl px-5 py-4 outline-none transition-all" 
                placeholder="••••••••" 
              />
              {/* EYE ICON NEXT TO THE BOX AS REQUESTED */}
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="p-4 bg-black/40 border border-white/5 rounded-2xl text-gray-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {isRegistering && (
              <div className="pt-2 space-y-4">
                <div className="flex gap-1.5 h-1.5">
                    {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-full flex-1 rounded-full transition-all duration-700 ${strengthScore >= s ? (strengthScore === 3 ? 'bg-green-500' : 'bg-yellow-500') : 'bg-white/5'}`} />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-3 text-[10px] font-black uppercase text-gray-600">
                  {requirements.map((req, i) => (
                    <div key={i} className={`flex items-center gap-2 ${req.met ? 'text-green-400' : ''}`}>
                      {req.met ? <Check size={12} strokeWidth={3} /> : <Circle size={12} strokeWidth={3} />}
                      {req.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl uppercase italic tracking-widest transition-all">
            {isRegistering ? 'Initialize' : 'Login'}
          </button>
        </form>

        <div className="mt-10 text-center border-t border-white/5 pt-8">
          <button onClick={() => { setIsRegistering(!isRegistering); setPassword(''); }} className="text-indigo-400 text-xs font-bold uppercase tracking-widest">
            {isRegistering ? 'Already have an account? Log in' : 'New here? Create Account'}
          </button>
        </div>
      </div>
    </div>
  )
}