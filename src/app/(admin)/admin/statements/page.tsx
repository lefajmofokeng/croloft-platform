import { createClient } from '@/lib/supabase/server'
import StatementsClient from './statements-client'

export default async function AdminStatementsPage() {
  const supabase = await createClient()

  const { data: payments } = await supabase
    .from('payments')
    .select('amount, paid_at, invoices(client_id, title, invoice_number, guest_name, guest_email, client_id)')
    .is('archived_at', null)
    .order('paid_at', { ascending: true })

  const { data: outstandingInvoices } = await supabase
    .from('invoices')
    .select('*, profiles(full_name, email)')
    .in('status', ['unpaid', 'overdue'])
    .order('due_date', { ascending: true })

  const { data: activeProjectsRaw } = await supabase
    .from('projects')
    .select('*, profiles(full_name, email)')
    .in('status', ['planning', 'in_progress', 'review'])

  const activeProjects = await Promise.all(
    (activeProjectsRaw || []).map(async (project) => {
      const { data: projectInvoices } = await supabase
        .from('invoices')
        .select('total')
        .eq('project_id', project.id)
      const totalValue = (projectInvoices || []).reduce((sum, inv) => sum + Number(inv.total), 0)
      return {
        id: project.id,
        name: project.name,
        projectNumber: project.project_number,
        status: project.status,
        clientId: project.client_id,
        clientName: project.profiles?.full_name || project.profiles?.email || 'Guest client',
        totalValue,
      }
    })
  )

  const { count: totalClients } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'client')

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

  const outstandingTotal = (outstandingInvoices || []).reduce((sum, inv) => sum + Number(inv.total), 0)
  const activeProjectsTotal = activeProjects.reduce((sum, p) => sum + p.totalValue, 0)
  const activeClientsCount = new Set(activeProjects.filter((p) => p.clientId).map((p) => p.clientId)).size

  const outstandingRows = (outstandingInvoices || []).map((inv) => ({
    clientName: inv.profiles?.full_name || inv.profiles?.email || inv.guest_name || 'Guest client',
    title: inv.title,
    invoiceNumber: inv.invoice_number,
    total: Number(inv.total),
    dueDate: inv.due_date,
    status: inv.status,
  }))

  return (
    <StatementsClient
      rows={rows}
      outstandingTotal={outstandingTotal}
      outstandingRows={outstandingRows}
      activeProjectsTotal={activeProjectsTotal}
      activeProjectsCount={activeProjects.length}
      activeProjectRows={activeProjects}
      activeClientsCount={activeClientsCount}
      totalClients={totalClients || 0}
    />
  )
}