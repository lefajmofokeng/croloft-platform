import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PrintCombinedQuoteButton from '../../print-combined-quote-button'
import { quoteDeletionReasonLabel } from '@/lib/quote-deletion-reason'

type EstimateProduct = {
  productId: string
  productName: string
  categoryName: string
  lineItems: { service?: string; description?: string; label: string; price: number; recurring?: boolean }[]
  hourlyItems: { service?: string; label: string; rate: number; unit: string }[]
  onceOffTotal: number
  monthlyTotal: number
}

function groupByCategory(items: EstimateProduct[]) {
  const order: string[] = []
  const groups: Record<string, EstimateProduct[]> = {}
  for (const item of items) {
    const key = item.categoryName || 'Other'
    if (!groups[key]) { groups[key] = []; order.push(key) }
    groups[key].push(item)
  }
  return order.map((name) => ({
    name,
    products: groups[name],
    onceOff: groups[name].reduce((s, p) => s + p.onceOffTotal, 0),
    monthly: groups[name].reduce((s, p) => s + p.monthlyTotal, 0),
  }))
}

export default async function PortalCombinedQuoteDetailPage({
  params,
}: {
  params: Promise<{ quoteId: string }>
}) {
  const { quoteId } = await params
  const supabase = await createClient()

  const { data: quote } = await supabase
    .from('combined_quotes')
    .select('*')
    .eq('id', quoteId)
    .single()

  if (!quote) {
    notFound()
  }

    if (quote.deleted_at) {
    return (
      <div className="p-8 max-w-md">
        <a href="/console/quotes" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
          ← Back to quotes
        </a>
        <h1 className="mb-1 text-2xl font-bold">{quote.quote_ref}</h1>
        <div className="mt-4 rounded border bg-gray-50 p-4 text-sm text-gray-600">
          <p className="mb-2 font-medium text-gray-700">This quote was removed.</p>
          <p>Created: {new Date(quote.created_at).toLocaleDateString('en-ZA')}</p>
          <p>Removed: {new Date(quote.deleted_at).toLocaleDateString('en-ZA')}</p>
          <p className="mt-2">Reason: {quoteDeletionReasonLabel(quote.deletion_reason)}</p>
          <p className="mt-3 text-xs text-gray-400">
            If you have questions about this, please contact Croloft directly.
          </p>
        </div>
      </div>
    )
  }

  const items = (quote.items || []) as EstimateProduct[]
  const categories = groupByCategory(items)

  return (
    <div className="p-8 max-w-3xl">
      <a href="/console/quotes" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        ← Back to quotes
      </a>

      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{quote.quote_ref}</h1>
        {quote.accepted_at ? (
          <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
            Accepted {new Date(quote.accepted_at).toLocaleDateString('en-ZA')}
          </span>
        ) : (
          <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-500">Pending</span>
        )}
      </div>
      <p className="mb-6 text-sm text-gray-500">
        {new Date(quote.created_at).toLocaleString('en-ZA')}
      </p>

      <div className="mb-6">
        <PrintCombinedQuoteButton
          quoteRef={quote.quote_ref}
          clientName={quote.client_name}
          clientEmail={quote.client_email}
          items={items}
          onceOffTotal={quote.once_off_total}
          monthlyTotal={quote.monthly_total}
        />
      </div>

      <div className="overflow-hidden rounded border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-400">
              <th className="p-2">Service / Description</th>
              <th className="p-2 text-right">Once-off</th>
              <th className="p-2 text-right">Monthly</th>
              <th className="p-2 text-right">Hourly</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <>
                <tr key={`cat-${cat.name}`} className="bg-gray-100 text-xs font-semibold uppercase tracking-wide text-gray-600">
                  <td className="p-2">{cat.name}</td>
                  <td className="p-2 text-right">R{cat.onceOff.toFixed(2)}</td>
                  <td className="p-2 text-right">{cat.monthly > 0 ? `R${cat.monthly.toFixed(2)}` : '—'}</td>
                  <td className="p-2 text-right">—</td>
                </tr>
                {cat.products.map((product) => (
                  <>
                    <tr key={`prod-${product.productId}`} className="bg-gray-50 font-medium">
                      <td className="p-2">{product.productName}</td>
                      <td className="p-2 text-right">R{product.onceOffTotal.toFixed(2)}</td>
                      <td className="p-2 text-right">{product.monthlyTotal > 0 ? `R${product.monthlyTotal.toFixed(2)}` : '—'}</td>
                      <td className="p-2 text-right">{product.hourlyItems.length > 0 ? 'as worked' : '—'}</td>
                    </tr>
                    {product.lineItems.map((item, i) => (
                      <tr key={`li-${product.productId}-${i}`} className="border-b text-gray-600">
                        <td className="p-2 pl-6">
                          {item.service || item.label}
                          {item.description ? <span className="text-gray-400"> — {item.description}</span> : ''}
                        </td>
                        <td className="p-2 text-right">{!item.recurring ? `R${item.price.toFixed(2)}` : '—'}</td>
                        <td className="p-2 text-right">{item.recurring ? `R${item.price.toFixed(2)}` : '—'}</td>
                        <td className="p-2 text-right">—</td>
                      </tr>
                    ))}
                    {product.hourlyItems.map((item, i) => (
                      <tr key={`hi-${product.productId}-${i}`} className="border-b text-gray-600">
                        <td className="p-2 pl-6">
                          {item.service || item.label}<span className="text-gray-400"> — {item.unit}</span>
                        </td>
                        <td className="p-2 text-right">—</td>
                        <td className="p-2 text-right">—</td>
                        <td className="p-2 text-right">R{item.rate.toFixed(2)}/hr</td>
                      </tr>
                    ))}
                  </>
                ))}
              </>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-gray-300 font-semibold">
              <td className="p-3">Total</td>
              <td className="p-3 text-right text-blue-600">R{quote.once_off_total}</td>
              <td className="p-3 text-right text-blue-600">{quote.monthly_total > 0 ? `R${quote.monthly_total}/mo` : '—'}</td>
              <td className="p-3 text-right">—</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}