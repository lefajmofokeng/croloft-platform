'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function deleteCombinedQuote(formData: FormData): Promise<void> {
  const supabase = await createClient()

  const id = formData.get('id') as string
  const deletion_reason = formData.get('deletion_reason') as string

  if (!id || !deletion_reason) return

  await supabase
    .from('combined_quotes')
    .update({ deleted_at: new Date().toISOString(), deletion_reason })
    .eq('id', id)

  revalidatePath('/admin/quotes')
  redirect('/admin/quotes')
}