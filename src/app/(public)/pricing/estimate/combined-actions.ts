'use server'

import { createClient } from '@/lib/supabase/server'

type EstimateProduct = {
  productId: string
  productName: string
  categoryName: string
  lineItems: { service?: string; description?: string; label: string; price: number; recurring?: boolean }[]
  hourlyItems: { service?: string; label: string; rate: number; unit: string }[]
  onceOffTotal: number
  monthlyTotal: number
}

export async function saveCombinedQuote(data: {
  clientName: string
  clientEmail: string
  clientPhone: string
  items: EstimateProduct[]
  onceOffTotal: number
  monthlyTotal: number
  userId?: string | null
}) {
  const supabase = await createClient()

  const quoteRef = `CRO-C-${Date.now().toString().slice(-8)}`

  const { error } = await supabase.from('combined_quotes').insert({
    quote_ref: quoteRef,
    user_id: data.userId || null,
    client_name: data.clientName.trim(),
    client_email: data.clientEmail.trim(),
    client_phone: data.clientPhone?.trim() || null,
    items: data.items,
    once_off_total: data.onceOffTotal,
    monthly_total: data.monthlyTotal,
  })

  if (error) return { error: error.message }

  return { quoteRef }
}