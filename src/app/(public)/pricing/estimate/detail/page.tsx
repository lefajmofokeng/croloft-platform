'use client'

import { useState, useEffect } from 'react'
import { getEstimate, estimateTotals, EstimateProduct } from '@/lib/estimate-store'
import GenerateCombinedButton from '../generate-combined-button'

function groupByCategory(items: EstimateProduct[]) {
  const order: string[] = []
  const groups: Record<string, EstimateProduct[]> = {}
  for (const item of items) {
    const key = item.categoryName || 'Other'
    if (!groups[key]) {
      groups[key] = []
      order.push(key)
    }
    groups[key].push(item)
  }
  return order.map((name) => ({
    name,
    products: groups[name],
    onceOff: groups[name].reduce((s, p) => s + p.onceOffTotal, 0),
    monthly: groups[name].reduce((s, p) => s + p.monthlyTotal, 0),
  }))
}

export default function EstimateDetailPage() {
  const [items, setItems] = useState<EstimateProduct[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setItems(getEstimate())
    setLoaded(true)
  }, [])

  if (!loaded) return null

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <p className="text-gray-500">
          Your estimate is empty. <a href="/pricing" className="text-blue-600 hover:underline">Browse products</a> to get started.
        </p>
      </div>
    )
  }

  const { onceOffTotal, monthlyTotal } = estimateTotals(items)
  const categories = groupByCategory(items)

  return (
    <div className="mx-auto max-w-3xl p-8 pb-24">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Estimate Summary</h1>
        <p className="text-xs text-gray-400">
          As of {new Date().toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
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
                          {item.service || item.label}
                          <span className="text-gray-400"> — {item.unit}</span>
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
              <td className="p-3">Total estimated cost</td>
              <td className="p-3 text-right text-blue-600">R{onceOffTotal.toFixed(2)}</td>
              <td className="p-3 text-right text-blue-600">{monthlyTotal > 0 ? `R${monthlyTotal.toFixed(2)}` : '—'}</td>
              <td className="p-3 text-right">—</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="mt-6">
        <GenerateCombinedButton items={items} onceOffTotal={onceOffTotal} monthlyTotal={monthlyTotal} />
      </div>

      <p className="mt-2 text-xs text-gray-400">
        Monthly amounts shown are the first month. Hourly items are billed as worked and not included in the totals above.
      </p>
    </div>
  )
}