'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getEstimate, removeFromEstimate, estimateTotals, EstimateProduct } from '@/lib/estimate-store'

export default function EstimateSummaryPage() {
  const router = useRouter()
  const [items, setItems] = useState<EstimateProduct[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setItems(getEstimate())
    setLoaded(true)
    function onChange() {
      setItems(getEstimate())
    }
    window.addEventListener('croloft-estimate-changed', onChange)
    return () => window.removeEventListener('croloft-estimate-changed', onChange)
  }, [])

  if (!loaded) return null

  const { onceOffTotal, monthlyTotal } = estimateTotals(items)

  return (
    <div className="mx-auto max-w-2xl p-8 pb-24">
      <h1 className="mb-1 text-2xl font-bold">Your Estimate</h1>
      <p className="mb-6 text-sm text-gray-500">
        {items.length} product{items.length === 1 ? '' : 's'} configured
      </p>

      {items.length === 0 ? (
        <p className="text-gray-500">
          Your estimate is empty.{' '}
          <a href="/pricing" className="text-blue-600 hover:underline">Browse products</a> to get started.
        </p>
      ) : (
        <>
          <div className="space-y-2">
            {items.map((p) => (
              <div key={p.productId} className="flex items-center justify-between rounded border p-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400">{p.categoryName}</p>
                  <p className="font-medium">{p.productName}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <p>R{p.onceOffTotal.toFixed(2)}</p>
                    {p.monthlyTotal > 0 && <p className="text-gray-500">R{p.monthlyTotal.toFixed(2)}/mo</p>}
                  </div>
                  <button
                    onClick={() => removeFromEstimate(p.productId)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded border bg-gray-50 p-4">
            <div className="flex justify-between text-sm">
              <span>Once-off total</span>
              <span className="font-semibold">R{onceOffTotal.toFixed(2)}</span>
            </div>
            {monthlyTotal > 0 && (
              <div className="flex justify-between text-sm">
                <span>Monthly total</span>
                <span className="font-semibold">R{monthlyTotal.toFixed(2)}/mo</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => router.push('/pricing')}
              className="flex-1 rounded border border-blue-600 py-2 text-sm text-blue-600 hover:bg-blue-50"
            >
              + Add Another Product
            </button>
            <button
              onClick={() => router.push('/pricing/estimate/detail')}
              className="flex-1 rounded bg-blue-600 py-2 text-sm text-white hover:bg-blue-700"
            >
              Open Detailed View
            </button>
          </div>
        </>
      )}
    </div>
  )
}