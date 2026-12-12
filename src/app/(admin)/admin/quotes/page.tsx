import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function AdminQuotesPage() {
  const supabase = await createClient()

  const { data: quotes } = await supabase
    .from('quotes')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  const { data: combinedQuotes } = await supabase
    .from('combined_quotes')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  type Row = {
    id: string
    href: string
    ref: string
    title: string
    clientName: string
    clientEmail: string
    date: string
    onceOff: number
    monthly: number
    accepted: boolean
  }

  const rows: Row[] = [
    ...(quotes || []).map((q) => ({
      id: q.id,
      href: `/admin/quotes/${q.id}`,
      ref: q.quote_ref,
      title: q.product_name,
      clientName: q.client_name,
      clientEmail: q.client_email,
      date: q.created_at,
      onceOff: q.once_off_total,
      monthly: q.monthly_total,
      accepted: !!q.accepted_at,
    })),
    ...(combinedQuotes || []).map((q) => {
      const items = (q.items || []) as { productName: string }[]
      return {
        id: q.id,
        href: `/admin/combined-quotes/${q.id}`,
        ref: q.quote_ref,
        title: `${items.length} product${items.length === 1 ? '' : 's'}: ${items.map((p) => p.productName).join(', ')}`,
        clientName: q.client_name,
        clientEmail: q.client_email,
        date: q.created_at,
        onceOff: q.once_off_total,
        monthly: q.monthly_total,
        accepted: !!q.accepted_at,
      }
    }),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quotes</h1>
        <a href="/admin/quotes/new" className="rounded bg-blue-600 px-4 py-2 text-white">
          + Create Quote
        </a>
      </div>

      <div className="overflow-x-auto rounded border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Ref</th>
              <th className="p-3">Client</th>
              <th className="p-3">Product(s)</th>
              <th className="p-3">Once-off</th>
              <th className="p-3">Monthly</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-mono text-xs">
                  <Link href={row.href} className="text-blue-600 hover:underline">{row.ref}</Link>
                </td>
                <td className="p-3">
                  <div>{row.clientName}</div>
                  <div className="text-xs text-gray-500">{row.clientEmail}</div>
                </td>
                <td className="p-3 text-xs text-gray-500">{row.title}</td>
                <td className="p-3">R{row.onceOff}</td>
                <td className="p-3">{row.monthly > 0 ? `R${row.monthly}/mo` : '—'}</td>
                <td className="p-3">
                  {row.accepted ? (
                    <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">Accepted</span>
                  ) : (
                    <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-500">Pending</span>
                  )}
                </td>
                <td className="p-3 text-gray-500">{new Date(row.date).toLocaleDateString('en-ZA')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length === 0 && <p className="mt-4 text-gray-500">No quotes yet.</p>}
    </div>
  )
}