'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .single()

      if (!profile || !profile.username) {
        router.push('/setup')
      } else {
        setUserName(profile.username)
        setLoading(false)
      }
    }
    checkUser()
  }, [router])

  if (loading) return <div className="bg-[#0f0f12] h-screen" />

  return (
    <div className="h-screen bg-[#0f0f12] text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-6xl font-black italic uppercase tracking-tighter text-indigo-500">Aether HQ</h1>
        <p className="mt-4 text-gray-400 font-bold uppercase tracking-widest">Active User: {userName}</p>
      </div>
    </div>
  )
}