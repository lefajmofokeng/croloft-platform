'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return null
  return supabase
}

export async function archiveStatement(): Promise<void> {
  const supabase = await requireAdmin()
  if (!supabase) return

  const batchId = crypto.randomUUID()

  await supabase
    .from('payments')
    .update({ archived_at: new Date().toISOString(), archive_batch_id: batchId })
    .is('archived_at', null)

  revalidatePath('/admin/statements')
}