'use client'

import { openCombinedQuotePdf } from '@/lib/quote-pdf'

type EstimateProduct = {
  productId: string
  productName: string
  categoryName: string
  lineItems: { service?: string; description?: string; label: string; price: number; recurring?: boolean }[]
  hourlyItems: { service?: string; label: string; rate: number; unit: string }[]
  onceOffTotal: number
  monthlyTotal: number
}

export default function PrintCombinedQuoteButton({
  quoteRef,
  clientName,
  clientEmail,
  items,
  onceOffTotal,
  monthlyTotal,
}: {
  quoteRef: string
  clientName: string
  clientEmail: string
  items: EstimateProduct[]
  onceOffTotal: number
  monthlyTotal: number
}) {
  
  return (
    <button
      onClick={() => {
        const printWindow = window.open('', '_blank', 'width=900,height=900')
        openCombinedQuotePdf(printWindow, { quoteRef, clientName, clientEmail, items, onceOffTotal, monthlyTotal })
      }}
      className="rounded border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
    >
      Print / Save as PDF
    </button>
  )
}