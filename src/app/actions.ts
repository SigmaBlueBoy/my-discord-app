'use server'

import { createClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function handleSignUp(formData: FormData) {
  const email = formData.get('identifier') as string
  const password = formData.get('password') as string

  if (!email || !password) return { error: "Email and Password are required" }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })

  if (error) return { error: error.message }
  return { success: "Account created! Please log in." }
}

export async function handleLogin(formData: FormData) {
  const identifier = formData.get('identifier') as string
  const password = formData.get('password') as string

  if (!identifier || !password) return { error: "Login details required" }

  // Logic: If identifier has an "@", treat as email. 
  // If not, we would normally search the 'profiles' table first.
  // For now, let's stick to Email to get you logged in!
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email: identifier, 
    password: password,
  })

  if (error) return { error: error.message }
  
  return { success: "Access Granted." }
}