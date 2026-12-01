'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getEstimate, removeFromEstimate, estimateTotals, EstimateProduct } from '@/lib/estimate-store'
import GenerateCombinedButton from '@/app/(public)/pricing/estimate/generate-combined-button'

type Category = { id: string; name: string; pricing_products: { id: string; name: string }[] }

export default function EstimateBar({ categories, basePath = '/pricing', portalMode = false }: { categories: Category[]; basePath?: string; portalMode?: boolean }) {
  const router = useRouter()
  const [items, setItems] = useState<EstimateProduct[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setItems(getEstimate())
    function onChange() {
      setItems(getEstimate())
    }
    window.addEventListener('croloft-estimate-changed', onChange)
    window.addEventListener('storage', onChange)
    return () => {
      window.removeEventListener('croloft-estimate-changed', onChange)
      window.removeEventListener('storage', onChange)
    }
  }, [])

  if (items.length === 0) return null

  const { onceOffTotal, monthlyTotal } = estimateTotals(items)

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-white shadow-lg">
        {expanded && (
          <div className="mx-auto max-h-64 max-w-2xl overflow-y-auto border-b p-3">
            <div className="space-y-2">
              {items.map((p) => (
                <div key={p.productId} className="flex items-center justify-between rounded border p-2 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">{p.categoryName}</p>
                    <p className="font-medium">{p.productName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p>R{p.onceOffTotal.toFixed(2)}</p>
                      {p.monthlyTotal > 0 && <p className="text-xs text-gray-500">R{p.monthlyTotal.toFixed(2)}/mo</p>}
                    </div>
                    <button onClick={() => removeFromEstimate(p.productId)} className="text-xs text-red-600 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto max-w-2xl p-3">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="mb-2 text-xs text-blue-600 hover:underline"
          >
            {expanded ? '– Hide estimate details' : '+ Expand to see estimates'}
          </button>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Your Estimate ({items.length} product{items.length === 1 ? '' : 's'})
              </p>
              <p className="text-xs text-gray-500">
                R{onceOffTotal.toFixed(2)} once-off
                {monthlyTotal > 0 ? ` + R${monthlyTotal.toFixed(2)}/mo` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDrawerOpen(true)}
                className="rounded border border-blue-600 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50"
              >
                + Add
              </button>
              <button
                onClick={() => router.push('/pricing/estimate/detail')}
                className="rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Detailed View
              </button>
                <GenerateCombinedButton items={items} onceOffTotal={onceOffTotal} monthlyTotal={monthlyTotal} compact portalMode={portalMode} />
            </div>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50" onClick={() => setDrawerOpen(false)}>
          <div
            className="max-h-[70vh] w-full overflow-y-auto rounded-t-xl bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Add Another Product</h2>
              <button onClick={() => setDrawerOpen(false)} className="text-sm text-gray-500">
                Close
              </button>
            </div>

            <div className="space-y-4">
              {categories.map((category) => (
                <div key={category.id}>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    {category.name}
                  </p>
                  <div className="space-y-1">
                    {category.pricing_products.map((product) => {
                      const alreadyAdded = items.some((p) => p.productId === product.id)
                      return (
                        <button
                          key={product.id}
                          onClick={() => router.push(`${basePath}/${product.id}`)}
                          className="flex w-full items-center justify-between rounded border p-2 text-left text-sm hover:border-blue-400"
                        >
                          <span>{product.name}</span>
                          {alreadyAdded && <span className="text-xs text-green-600">In estimate</span>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}