'use server'

import { createClient } from '@/app/lib/supabaseServer'

export async function handleLogin(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('identifier') as string
  const password = formData.get('password') as string

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { error: error.message }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', data.user.id)
    .single()

  return { 
    success: "Access Granted.", 
    redirectTo: profile ? '/chat' : '/setup' 
  }
}

export async function handleSignUp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('identifier') as string
  const password = formData.get('password') as string

  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) return { error: error.message }
  
  if (data.user && !data.session) return { success: "Check your email!" }
  return { success: "Welcome!", redirectTo: '/setup' }
}