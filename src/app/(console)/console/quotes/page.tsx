import { createClient } from '@/lib/supabase/server'

export default async function PortalQuotesPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('email')
    .eq('id', user!.id)
    .single()

  const filter = `user_id.eq.${user!.id},client_email.eq.${profile?.email}`

  const { data: quotes } = await supabase
    .from('quotes')
    .select('*')
    .or(filter)
    .order('created_at', { ascending: false })

  const { data: combinedQuotes } = await supabase
    .from('combined_quotes')
    .select('*')
    .or(filter)
    .order('created_at', { ascending: false })

    type Row = {
    id: string
    href: string
    ref: string
    title: string
    date: string
    onceOff: number
    monthly: number
    deleted: boolean
  }

  const rows: Row[] = [
    ...(quotes || []).map((q) => ({
      id: q.id,
      href: `/console/quotes/${q.id}`,
      ref: q.quote_ref,
      title: q.product_name,
      date: q.created_at,
      onceOff: q.once_off_total,
      monthly: q.monthly_total,
      deleted: !!q.deleted_at,
    })),
    ...(combinedQuotes || []).map((q) => {
      const items = (q.items || []) as { productName: string }[]
      return {
        id: q.id,
        href: `/console/quotes/combined/${q.id}`,
        ref: q.quote_ref,
        title: `${items.length} product${items.length === 1 ? '' : 's'}: ${items.map((p) => p.productName).join(', ')}`,
        date: q.created_at,
        onceOff: q.once_off_total,
        monthly: q.monthly_total,
        deleted: !!q.deleted_at,
      }
    }),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return (
    <div className="p-8">
      <h1 className="mb-6 text-2xl font-bold">Your Quotes</h1>

      {rows.length > 0 ? (
        <div className="space-y-3">
          {rows.map((row) => (
        <a
              key={row.id}
              href={row.href}
              className={`block rounded border p-4 hover:shadow-sm ${row.deleted ? 'opacity-60' : 'hover:border-blue-400'}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{row.title}</p>
                  <p className="text-xs text-gray-400">{row.ref}</p>
                </div>
                {row.deleted ? (
                  <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-500">Removed</span>
                ) : (
                  <div className="text-right">
                    <p className="font-semibold">R{row.onceOff}</p>
                    {row.monthly > 0 && <p className="text-xs text-gray-500">+ R{row.monthly}/mo</p>}
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-gray-400">
                {new Date(row.date).toLocaleDateString('en-ZA')}
              </p>
            </a>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">
          No quotes yet. Visit our{' '}
          <a href="/pricing" className="text-blue-600 hover:underline">pricing calculator</a> to build an estimate.
        </p>
      )}
    </div>
  )
}