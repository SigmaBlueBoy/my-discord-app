'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase'
import { User, Send, Settings, LogOut, Users, Edit3, ChevronUp, X, MessageSquare, UserPlus } from 'lucide-react'

export default function ChatPage() {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [onlineUsers, setOnlineUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any>(null)
  
  const router = useRouter()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const initializeChat = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { window.location.replace('/'); return; }

      const { data: prof } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (!prof) { window.location.replace('/setup'); return; }
      setProfile(prof)

      const { data: history } = await supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(100)
      setMessages(history || [])
      setLoading(false)

      const room = supabase.channel('online-users', { config: { presence: { key: prof.id } } })

      // FIX: Deduplicate presence using a Map
      room.on('presence', { event: 'sync' }, () => {
        const state = room.presenceState()
        const allUsers = Object.values(state).flat().map((p: any) => p.user_info)
        const uniqueUsers = new Map(allUsers.map(u => [u.id, u]))
        setOnlineUsers(Array.from(uniqueUsers.values()))
      }).subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await room.track({ user_info: { id: prof.id, username: prof.username, avatar_url: prof.avatar_url } })
        }
      })

      const msgChannel = supabase.channel('chat-room').on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'messages' }, 
        (payload) => { setMessages((prev) => [...prev, payload.new]) }
      ).subscribe()

      return () => { supabase.removeChannel(room); supabase.removeChannel(msgChannel); }
    }
    initializeChat()
  }, [])

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const handleLogout = async () => {
    await supabase.channel('online-users').untrack()
    await supabase.auth.signOut()
    window.location.replace('/')
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !profile) return
    const content = newMessage
    setNewMessage('')
    await supabase.from('messages').insert([{ content, user_id: profile.id, username: profile.username, avatar_url: profile.avatar_url }])
  }

  return (
    <div className="flex h-screen bg-[#0a0a0c] text-[#e1e1e6] font-sans overflow-hidden" onClick={() => setShowUserMenu(false)}>
      {/* LEFT NAV BAR */}
      <div className="w-20 bg-[#0d0d10] border-r border-white/[0.03] flex flex-col items-center py-8 gap-8">
        <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center italic font-black shadow-[0_0_20px_rgba(79,70,229,0.4)]">A</div>
        <button className="p-3 text-indigo-400 bg-indigo-400/10 rounded-xl"><Users size={20}/></button>
        <button onClick={handleLogout} className="mt-auto p-3 text-gray-600 hover:text-red-500 transition-colors"><LogOut size={20}/></button>
      </div>

      {/* CHAT */}
      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b border-white/[0.03] flex items-center px-8">
            <h2 className="text-sm font-black tracking-widest uppercase italic text-gray-400"># General_Signal</h2>
        </div>
        <div className="flex-1 overflow-y-auto px-8 py-10 space-y-8">
          {messages.map((msg) => (
            <div key={msg.id} className="flex gap-5 max-w-3xl mx-auto animate-message">
              <button onClick={(e) => { e.stopPropagation(); setSelectedUser({ username: msg.username, avatar_url: msg.avatar_url }); }}
                className="w-10 h-10 bg-white/[0.03] rounded-2xl flex items-center justify-center text-2xl shrink-0">
                {msg.avatar_url}
              </button>
              <div>
                <span className="text-[13px] font-bold text-indigo-400">{msg.username}</span>
                <p className="text-[14px] text-gray-300">{msg.content}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="px-8 pb-8">
          <form onSubmit={sendMessage} className="max-w-3xl mx-auto bg-white/[0.03] border border-white/[0.05] rounded-[24px] p-2 flex gap-2">
            <input className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm" placeholder="Send signal..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
            <button type="submit" className="w-10 h-10 bg-indigo-600 text-white rounded-2xl flex items-center justify-center"><Send size={18} /></button>
          </form>
        </div>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="w-64 bg-[#0d0d10] border-l border-white/[0.03] p-6">
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6">Active Now — {onlineUsers.length}</label>
        {onlineUsers.map((user, i) => (
            <button key={i} onClick={(e) => { e.stopPropagation(); setSelectedUser(user); }}
                className="flex items-center gap-3 w-full p-2 hover:bg-white/[0.03] rounded-xl transition-all">
                <div className="relative w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-lg">
                    {user.avatar_url}
                    <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-[#0d0d10] rounded-full"></div>
                </div>
                <span className="text-xs font-bold text-gray-400">{user.username}</span>
            </button>
        ))}
        {/* SELF PROFILE */}
        <div className="mt-auto pt-6 border-t border-white/[0.03] relative">
            {showUserMenu && (
                <div className="absolute bottom-full left-0 right-0 mb-4 bg-[#16161a] border border-white/10 rounded-2xl p-2 z-50">
                    <button onClick={() => router.push('/setup')} className="w-full p-3 text-xs text-left">Edit Identity</button>
                    <button onClick={handleLogout} className="w-full p-3 text-xs text-red-400 text-left">Disconnect</button>
                </div>
            )}
            <button onClick={(e) => { e.stopPropagation(); setShowUserMenu(!showUserMenu); }} className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03]">
                <span className="text-xl">{profile?.avatar_url}</span>
                <span className="text-xs font-bold">{profile?.username}</span>
            </button>
        </div>
      </div>

      {/* PROFILE MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center" onClick={() => setSelectedUser(null)}>
            <div className="bg-[#16161a] border border-white/10 w-full max-w-xs rounded-[32px] p-8 text-center" onClick={e => e.stopPropagation()}>
                <div className="text-5xl mb-4">{selectedUser.avatar_url}</div>
                <h3 className="text-xl font-black italic uppercase">{selectedUser.username}</h3>
            </div>
        </div>
      )}
    </div>
  )
}