import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { acceptQuote } from '../actions'
import QuotePricingTable from '@/components/quote-pricing-table'
import PrintExistingQuoteButton from '@/components/print-existing-quote-button'
import { quoteDeletionReasonLabel } from '@/lib/quote-deletion-reason'

type LineItem = { label: string; price: number; recurring?: boolean }

export default async function PortalQuoteDetailPage({
  params,
}: {
  params: Promise<{ quoteId: string }>
}) {
  const { quoteId } = await params
  const supabase = await createClient()

  const { data: quote } = await supabase
    .from('quotes')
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

  const lineItems = quote.line_items as LineItem[]

  return (
    <div className="p-8 max-w-2xl">
      <a href="/console/quotes" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        ← Back to quotes
      </a>

      <h1 className="mb-1 text-2xl font-bold">{quote.product_name}</h1>
      <p className="mb-6 text-sm text-gray-500">
        {quote.quote_ref} • {new Date(quote.created_at).toLocaleString('en-ZA')}
      </p>

      <div className="rounded border p-4">
        <QuotePricingTable
          lineItems={lineItems}
          hourlyItems={(quote.hourly_items || []) as { label: string; rate: number; unit: string }[]}
          onceOffTotal={quote.once_off_total}
          monthlyTotal={quote.monthly_total}
        />
      </div>

      {quote.accepted_at ? (
        <p className="mt-4 rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          ✓ Accepted on {new Date(quote.accepted_at).toLocaleDateString('en-ZA')}
        </p>
      ) : (
        <form action={acceptQuote} className="mt-4">
          <input type="hidden" name="quote_id" value={quote.id} />
          <button type="submit" className="w-full rounded bg-green-600 py-2 text-white">
            Accept This Quote
          </button>
        </form>
      )}

      <PrintExistingQuoteButton
        quoteRef={quote.quote_ref}
        productName={quote.product_name}
        clientName={quote.client_name}
        clientEmail={quote.client_email}
        lineItems={lineItems}
        hourlyItems={(quote.hourly_items || []) as { service?: string; label: string; rate: number; unit: string }[]}
        onceOffTotal={quote.once_off_total}
        monthlyTotal={quote.monthly_total}
      />
    </div>
  )
}