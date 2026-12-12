'use server'

import { createClient } from '@/lib/supabase/server'

type LineItem = { label: string; price: number; recurring?: boolean }

type HourlyItem = { label: string; rate: number; unit: string }

export async function getCurrentClientProfile() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  return profile ? { userId: user.id, fullName: profile.full_name, email: profile.email } : null
}

export async function loginForQuote(email: string, password: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })

  if (error || !data.user) {
    return { error: error?.message || 'Login failed' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', data.user.id)
    .single()

  return { userId: data.user.id, fullName: profile?.full_name, email: profile?.email }
}