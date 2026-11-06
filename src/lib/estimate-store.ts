'use client'

export type EstimateLineItem = { service?: string; description?: string; label: string; price: number; recurring?: boolean }
export type EstimateHourlyItem = { service?: string; label: string; rate: number; unit: string }

export type EstimateProduct = {
  productId: string
  productName: string
  categoryName: string
  lineItems: EstimateLineItem[]
  hourlyItems: EstimateHourlyItem[]
  onceOffTotal: number
  monthlyTotal: number
}

const KEY = 'croloft_estimate'

export function getEstimate(): EstimateProduct[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(items: EstimateProduct[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
  window.dispatchEvent(new Event('croloft-estimate-changed'))
}

// Adding the same product again replaces its previous configuration, rather than duplicating it
export function addToEstimate(product: EstimateProduct) {
  const current = getEstimate().filter((p) => p.productId !== product.productId)
  save([...current, product])
}

export function removeFromEstimate(productId: string) {
  save(getEstimate().filter((p) => p.productId !== productId))
}

export function clearEstimate() {
  save([])
}

export function estimateTotals(items: EstimateProduct[]) {
  return {
    onceOffTotal: items.reduce((sum, p) => sum + p.onceOffTotal, 0),
    monthlyTotal: items.reduce((sum, p) => sum + p.monthlyTotal, 0),
  }
}