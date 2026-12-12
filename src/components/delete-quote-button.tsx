'use client'

import { useState } from 'react'
import { QUOTE_DELETION_REASONS } from '@/lib/quote-deletion-reason'

export default function DeleteQuoteButton({
  action,
  quoteId,
}: {
  action: (formData: FormData) => void | Promise<void>
  quoteId: string
}) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded border border-red-600 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
      >
        Delete Quote
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded bg-white p-6">
            <h2 className="mb-1 text-lg font-semibold">Delete this quote?</h2>
            <p className="mb-4 text-sm text-gray-500">
              The client will still see this quote was removed, along with the reason you select below.
            </p>

            <form action={action} className="space-y-3">
              <input type="hidden" name="id" value={quoteId} />
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason (required)</label>
                <select
                  name="deletion_reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                  className="mt-1 w-full rounded border border-gray-300 p-2 text-sm"
                >
                  <option value="">Select a reason</option>
                  {QUOTE_DELETION_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded border border-gray-300 py-2 text-sm">
                  Cancel
                </button>
                <button type="submit" className="flex-1 rounded bg-red-600 py-2 text-sm text-white">
                  Delete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}