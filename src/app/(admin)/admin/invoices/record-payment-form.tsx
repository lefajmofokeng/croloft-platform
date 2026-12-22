'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { recordPayment } from './actions'
import { openReceiptPdf } from '@/lib/receipt-pdf'

export default function RecordPaymentForm({
  invoiceId,
  invoiceNumber,
  invoiceTitle,
  clientName,
  clientEmail,
  defaultAmount,
}: {
  invoiceId: string
  invoiceNumber: string
  invoiceTitle: string
  clientName: string
  clientEmail: string
  defaultAmount: number
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(String(defaultAmount))
  const [paidAt, setPaidAt] = useState(new Date().toISOString().slice(0, 10))
  const [method, setMethod] = useState('eft')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Open the window RIGHT NOW, while this is still a direct result of the
    // click, before any waiting happens — fill it in once the save finishes
    const printWindow = window.open('', '_blank', 'width=700,height=800')

    const result = await recordPayment({
      invoiceId,
      amount: parseFloat(amount) || 0,
      paidAt,
      method,
      notes,
    })

    setLoading(false)

    if (result.error || !result.referenceNumber) {
      printWindow?.close()
      setError(result.error || 'Something went wrong')
      return
    }

    openReceiptPdf(printWindow, {
      referenceNumber: result.referenceNumber,
      invoiceNumber,
      invoiceTitle,
      clientName,
      clientEmail,
      amount: parseFloat(amount) || 0,
      paidAt,
      method,
    })

    setOpen(false)
    router.refresh()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded bg-green-600 px-4 py-2 text-sm text-white hover:bg-green-700"
      >
        Record Payment
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded bg-white p-6">
            <h2 className="mb-1 text-lg font-semibold">Record Payment</h2>
            <p className="mb-4 text-sm text-gray-500">
              This marks the invoice Paid and generates a receipt, confirm the details are correct.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount (R)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded border border-gray-300 p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date Paid</label>
                <input
                  type="date"
                  required
                  value={paidAt}
                  onChange={(e) => setPaidAt(e.target.value)}
                  className="mt-1 w-full rounded border border-gray-300 p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="mt-1 w-full rounded border border-gray-300 p-2"
                >
                  <option value="eft">EFT / Bank Transfer</option>
                  <option value="card">Card</option>
                  <option value="cash">Cash</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full rounded border border-gray-300 p-2"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded border border-gray-300 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="flex-1 rounded bg-green-600 py-2 text-sm text-white disabled:opacity-50">
                  {loading ? 'Recording...' : 'Confirm & Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}