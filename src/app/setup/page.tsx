'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/supabase'

export default function SetupPage() {
  const [username, setUsername] = useState('')
  const [selectedEmoji, setSelectedEmoji] = useState('🚀')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('Neutral')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const callsigns = ['🚀', '👾', '🔥', '🛡️', '👑', '⚡']

  const handleEnterAether = async () => {
    // 1. Validation
    if (!username || !age) {
      alert('Callsign and Age are required for entry.')
      return
    }

    console.log("🚀 Starting Sync...")
    setLoading(true)

    try {
      // 2. Get the Authenticated User
      const { data: { user }, error: authError } = await supabase.auth.getUser()

      if (authError || !user) {
        console.error("Auth Error:", authError)
        alert("Authentication failed. Please log in again.")
        setLoading(false)
        return
      }

      console.log("📡 Connected to user:", user.email)

      // 3. Update the Database
      // Note: Make sure your 'profiles' table has columns: username, avatar_url, age, gender, bio
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ 
          username: username, 
          avatar_url: selectedEmoji,
          age: parseInt(age),
          gender: gender,
          bio: bio,
          updated_at: new Date() 
        })
        .eq('id', user.id)

      if (updateError) {
        console.error("Database Update Error:", updateError)
        alert("Database Error: " + updateError.message)
        setLoading(false)
        return
      }

      console.log("✅ Profile Updated. Redirecting to Chat...")

      // 4. Redirect to the Chat Page
      // We try the fast way first, then a hard-force backup
      router.push('/chat')

      // If the router is being stubborn, this forces the browser to move
      setTimeout(() => {
        window.location.href = '/chat'
      }, 1500)

    } catch (err: any) {
      console.error('❌ System Crash:', err)
      alert('Critical Error: ' + err.message)
    } finally {
      // We don't set loading to false here if we are redirecting 
      // to keep the button in "Syncing" state until the page flips.
    }
  }

  // --- STYLING OBJECTS ---
  const inputStyle = {
    width: '100%',
    backgroundColor: '#16171d',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '12px',
    padding: '12px',
    color: 'white',
    fontSize: '14px',
    outline: 'none',
    marginTop: '5px'
  }

  return (
    <div style={{ backgroundColor: '#050507', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif', color: 'white', padding: '20px' }}>
      
      <div style={{ width: '100%', maxWidth: '440px', backgroundColor: '#0b0b0e', borderRadius: '40px', padding: '40px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
        
        <h2 style={{ fontSize: '1.8rem', fontWeight: '900', fontStyle: 'italic', textTransform: 'uppercase', textAlign: 'center', margin: '0', color: '#5865f2' }}>Initialize</h2>
        <p style={{ color: '#444', fontSize: '9px', fontWeight: 'bold', letterSpacing: '3px', textAlign: 'center', marginBottom: '25px' }}>DATA ENTRY PHASE</p>

        {/* BIG DISPLAY EMOJI */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <div style={{ 
            width: '100px', height: '100px', backgroundColor: '#16171d', borderRadius: '50%', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '50px', 
            border: '2px solid rgba(88, 101, 242, 0.3)', boxShadow: '0 0 20px rgba(88, 101, 242, 0.1)' 
          }}>
            {selectedEmoji}
          </div>
        </div>

        {/* EMOJI PICKER */}
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '25px' }}>
          {callsigns.map(emoji => (
            <button 
              key={emoji} 
              onClick={() => setSelectedEmoji(emoji)} 
              style={{ 
                width: '40px', height: '40px', borderRadius: '10px', 
                border: selectedEmoji === emoji ? '2px solid #5865f2' : '1px solid rgba(255,255,255,0.05)', 
                backgroundColor: selectedEmoji === emoji ? '#5865f2' : 'rgba(255,255,255,0.03)', 
                cursor: 'pointer', fontSize: '18px', transition: '0.2s'
              }}
            >
              {emoji}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {/* USERNAME */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#5865f2' }}>CALLSIGN</label>
            <input type="text" placeholder="ShadowByte" value={username} onChange={(e) => setUsername(e.target.value)} style={inputStyle} />
          </div>

          {/* AGE & GENDER ROW */}
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#5865f2' }}>AGE</label>
              <input type="number" placeholder="21" value={age} onChange={(e) => setAge(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#5865f2' }}>GENDER</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} style={{...inputStyle, appearance: 'none', cursor: 'pointer', paddingRight: '10px' }}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Neutral">Neutral</option>
                <option value="Cyborg">Cyborg</option>
              </select>
            </div>
          </div>

          {/* BIO */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 'bold', color: '#5865f2' }}>BIOGRAPHY</label>
            <textarea 
              placeholder="Tell us about yourself..." 
              value={bio} 
              onChange={(e) => setBio(e.target.value)} 
              style={{ ...inputStyle, height: '80px', resize: 'none' }} 
            />
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button 
          onClick={handleEnterAether}
          disabled={loading}
          style={{ 
            width: '100%', padding: '16px', 
            backgroundColor: loading ? '#1a1b1e' : '#5865f2', 
            border: 'none', borderRadius: '15px', color: 'white', 
            fontWeight: '900', textTransform: 'uppercase', fontStyle: 'italic', 
            marginTop: '30px', cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 15px rgba(88, 101, 242, 0.3)'
          }}
        >
          {loading ? 'SYNCHRONIZING...' : 'Enter Aether'}
        </button>

      </div>
    </div>
  )
}