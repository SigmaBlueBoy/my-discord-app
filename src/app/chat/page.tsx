'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase'

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [profile, setProfile] = useState<any>(null)
  const [isMounted, setIsMounted] = useState(false)
  const router = useRouter()
  
  // 1. SCROLL REF
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Auto-scroll whenever messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return

    const startSystem = async () => {
      // 2. AUTH & PROFILE CHECK
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/'); return; }

      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (!prof) { router.push('/setup'); return; }
      setProfile(prof)

      // 3. GET HISTORY
      const { data: history } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(100)
      setMessages(history || [])

      // 4. THE LIVE LISTENER (THE 'EAR')
      // We name the channel 'aether-room' to keep it unique
      const channel = supabase
        .channel('aether-room')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages' },
          (payload) => {
            console.log("Incoming Signal:", payload.new)
            setMessages((current) => {
              // Safety check: don't add if ID already exists
              if (current.find(m => m.id === payload.new.id)) return current
              return [...current, payload.new]
            })
          }
        )
        .subscribe((status) => {
          console.log("Connection Status:", status)
        })

      return () => {
        supabase.removeChannel(channel)
      }
    }

    startSystem()
  }, [isMounted, router])

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !profile) return

    const { error } = await supabase.from('messages').insert([
      {
        content: newMessage,
        user_id: profile.id,
        username: profile.username,
        avatar_url: profile.avatar_url
      }
    ])

    if (error) {
      console.error("Transmission Error:", error.message)
    } else {
      setNewMessage('')
      // We don't manually add to 'messages' state here. 
      // The Realtime listener above catches it and does it for us.
    }
  }

  if (!isMounted) return null

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#050507', color: 'white', fontFamily: 'sans-serif' }}>
      
      {/* SIDEBAR */}
      <div style={{ width: '260px', backgroundColor: '#0b0b0e', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <h1 style={{ fontSize: '1.2rem', fontWeight: '900', fontStyle: 'italic', color: '#5865f2' }}>AETHER_NET</h1>
        </div>
        <div style={{ flex: 1, padding: '15px' }}>
          <div style={{ padding: '12px', backgroundColor: 'rgba(88, 101, 242, 0.1)', borderRadius: '12px', color: '#5865f2', fontWeight: 'bold' }}># general-chat</div>
        </div>
        <div style={{ padding: '20px', backgroundColor: '#08080a', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '22px' }}>{profile?.avatar_url}</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{profile?.username}</div>
            <div style={{ fontSize: '10px', color: '#00ff00' }}>● LIVE</div>
          </div>
        </div>
      </div>

      {/* CHAT MAIN */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, padding: '25px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {messages.map((msg) => (
            <div key={msg.id} style={{ display: 'flex', gap: '15px' }}>
              <div style={{ width: '40px', height: '40px', backgroundColor: '#16171d', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                {msg.avatar_url}
              </div>
              <div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 'bold', color: '#5865f2' }}>{msg.username}</span>
                  <span style={{ fontSize: '10px', color: '#444' }}>{new Date(msg.created_at).toLocaleTimeString()}</span>
                </div>
                <div style={{ color: '#dcddde', marginTop: '4px' }}>{msg.content}</div>
              </div>
            </div>
          ))}
          {/* ANCHOR FOR SCROLLING */}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={sendMessage} style={{ padding: '25px', display: 'flex', gap: '15px' }}>
          <input 
            type="text" 
            placeholder="Broadcast signal..." 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            style={{ flex: 1, backgroundColor: '#1e1f22', border: 'none', borderRadius: '12px', padding: '15px', color: 'white', outline: 'none' }}
          />
          <button type="submit" style={{ backgroundColor: '#5865f2', color: 'white', border: 'none', borderRadius: '12px', padding: '0 25px', fontWeight: 'bold', cursor: 'pointer' }}>TRANSMIT</button>
        </form>
      </div>
    </div>
  )
}