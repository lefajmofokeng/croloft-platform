'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

type LineItem = { label: string; price: number }

export async function createInvoice(formData: FormData): Promise<void> {
  const supabase = await createClient()

  const client_id = formData.get('client_id') as string
  const guest_name = formData.get('guest_name') as string
  const guest_email = formData.get('guest_email') as string
  const guest_phone = formData.get('guest_phone') as string
  const guest_address = formData.get('guest_address') as string
  const project_id = formData.get('project_id') as string
  const title = formData.get('title') as string
  const due_date = formData.get('due_date') as string
  const source = (formData.get('source') as string) || 'other'
  const services = formData.getAll('item_service') as string[]
  const descriptions = formData.getAll('item_description') as string[]
  const cycles = formData.getAll('item_cycle') as string[]
  const prices = formData.getAll('item_price') as string[]
  const rates = formData.getAll('item_rate') as string[]

  if (!title?.trim()) return
  if (!client_id && !guest_name?.trim()) return

  const line_items: LineItem[] = services
    .map((service, i) => {
      const cycle = (['once_off', 'monthly', 'hourly'].includes(cycles[i]) ? cycles[i] : 'once_off') as
        | 'once_off'
        | 'monthly'
        | 'hourly'
      return {
        service: service.trim(),
        description: (descriptions[i] || '').trim(),
        label: service.trim(),
        price: parseFloat(prices[i]) || 0,
        cycle,
        ...(cycle === 'hourly' ? { rate: parseFloat(rates[i]) || 0 } : {}),
      }
    })
    .filter((item) => item.service.length > 0)

  if (line_items.length === 0) return

  const total = line_items.reduce((sum, item) => sum + item.price, 0)
  const invoice_number = `INV-${Date.now().toString().slice(-8)}`

  await supabase.from('invoices').insert({
    client_id: client_id || null,
    guest_name: client_id ? null : guest_name.trim(),
    guest_email: client_id ? null : guest_email?.trim() || null,
    guest_phone: client_id ? null : guest_phone?.trim() || null,
    guest_address: client_id ? null : guest_address?.trim() || null,
    project_id: project_id || null,
    invoice_number,
    title: title.trim(),
    line_items,
    total,
    due_date: due_date || null, source,
  })

  revalidatePath('/admin/invoices')
  redirect('/admin/invoices')
}

export async function updateInvoiceStatus(formData: FormData): Promise<void> {
  const supabase = await createClient()

  const id = formData.get('id') as string
  const status = formData.get('status') as string

  if (!id || !status) return

  await supabase.from('invoices').update({ status }).eq('id', id)

  revalidatePath(`/admin/invoices/${id}`)
}

export async function deleteInvoice(formData: FormData): Promise<void> {
  const supabase = await createClient()
  const id = formData.get('id') as string
  if (!id) return

  await supabase.from('invoices').delete().eq('id', id)

  revalidatePath('/admin/invoices')
  redirect('/admin/invoices')
}

type InvoiceLineItem = {
  service?: string
  description?: string
  label: string
  price: number
  cycle?: 'once_off' | 'monthly' | 'hourly'
  rate?: number
}

export async function updateInvoiceDetails(data: {
  invoiceId: string
  title: string
  dueDate: string
  lineItems: InvoiceLineItem[]
}) {
  const supabase = await createClient()

  if (!data.title?.trim() || data.lineItems.length === 0) {
    return { error: 'Title and at least one line item are required' }
  }

  const total = data.lineItems.reduce((sum, item) => sum + item.price, 0)

  const { error } = await supabase
    .from('invoices')
    .update({
      title: data.title.trim(),
      due_date: data.dueDate || null,
      line_items: data.lineItems,
      total,
    })
    .eq('id', data.invoiceId)

  if (error) return { error: error.message }

  revalidatePath(`/admin/invoices/${data.invoiceId}`)
  return { success: true }
}

export async function recordPayment(data: {
  invoiceId: string
  amount: number
  paidAt: string
  method: string
  notes: string
}) {
  const supabase = await createClient()

  const referenceNumber = `RCT-${Date.now().toString().slice(-8)}`

  const { error: paymentError } = await supabase.from('payments').insert({
    invoice_id: data.invoiceId,
    reference_number: referenceNumber,
    amount: data.amount,
    paid_at: data.paidAt,
    method: data.method || null,
    notes: data.notes?.trim() || null,
  })

  if (paymentError) return { error: paymentError.message }

  const { error: invoiceError } = await supabase
    .from('invoices')
    .update({ status: 'paid' })
    .eq('id', data.invoiceId)

  if (invoiceError) return { error: invoiceError.message }

  revalidatePath(`/admin/invoices/${data.invoiceId}`)
  revalidatePath('/admin/invoices')

  return { referenceNumber }
}