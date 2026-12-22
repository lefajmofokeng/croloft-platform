import { createClient } from '@/lib/supabase/server'
import StatementsClient from './statements-client'

export default async function AdminStatementsPage() {
  const supabase = await createClient()

  const { data: payments } = await supabase
    .from('payments')
    .select('amount, paid_at, invoices(client_id, title, invoice_number, guest_name, guest_email, client_id)')
    .is('archived_at', null)
    .order('paid_at', { ascending: true })

  const rows = (payments || []).map((p) => {
    const invoice = p.invoices as unknown as {
      client_id: string | null
      title: string
      invoice_number: string
      guest_name: string | null
      guest_email: string | null
    } | null

    return {
      amount: Number(p.amount),
      paid_at: p.paid_at,
      clientId: invoice?.client_id || null,
      guestKey: invoice ? invoice.guest_email || invoice.guest_name : null,
      description: invoice?.title || 'Unknown',
      invoiceNumber: invoice?.invoice_number || '',
    }
  })

  return <StatementsClient rows={rows} />
}