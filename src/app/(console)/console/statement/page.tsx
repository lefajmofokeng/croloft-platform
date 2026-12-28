import { createClient } from '@/lib/supabase/server'
import ConsoleStatementClient from './statement-client'

export default async function ConsoleStatementPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: payments } = await supabase
    .from('payments')
    .select('amount, paid_at, invoices!inner(client_id, title, invoice_number)')
    .eq('invoices.client_id', user!.id)
    .is('archived_at', null)
    .order('paid_at', { ascending: true })

  const rows = (payments || []).map((p) => {
    const invoice = p.invoices as unknown as { title: string; invoice_number: string }
    return {
      amount: Number(p.amount),
      paid_at: p.paid_at,
      description: invoice?.title || 'Service',
      invoiceNumber: invoice?.invoice_number || '',
    }
  })

  return <ConsoleStatementClient rows={rows} />
}