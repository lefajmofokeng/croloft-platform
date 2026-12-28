'use client'

import { useState } from 'react'
import MetricChart from '@/components/metric-chart'
import { aggregateStatement, statementPeriodLabel, STATEMENT_PERIODS } from '@/lib/statement-aggregate'

type Row = {
  amount: number
  paid_at: string
  description: string
  invoiceNumber: string
}

export default function ConsoleStatementClient({ rows }: { rows: Row[] }) {
  const [period, setPeriod] = useState<(typeof STATEMENT_PERIODS)[number]>('month')

  const aggInput = rows.map((r) => ({ amount: r.amount, paid_at: r.paid_at, clientId: 'me', guestKey: null }))
  const { total, chart } = aggregateStatement(aggInput, period)

  const periodDays = period === 'today' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : period === '3months' ? 90 : period === '6months' ? 180 : 365
  const since = new Date()
  since.setDate(since.getDate() - (periodDays - 1))
  const periodRows = rows
    .filter((r) => new Date(r.paid_at) >= since)
    .sort((a, b) => new Date(b.paid_at).getTime() - new Date(a.paid_at).getTime())

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">Your Statement</h1>
      <p className="mb-6 text-sm text-gray-500">A history of payments you&apos;ve made to Croloft Technologies.</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {STATEMENT_PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded px-3 py-1.5 text-sm ${period === p ? 'bg-blue-600 text-white' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
          >
            {statementPeriodLabel(p)}
          </button>
        ))}
      </div>

      <div className="mb-4 rounded border p-4">
        <p className="text-xs text-gray-500">Total Paid</p>
        <p className="text-2xl font-semibold">R{total.toFixed(2)}</p>
      </div>

      <div className="mb-6 rounded border p-3">
        <MetricChart points={chart} format={(n) => `R${n.toFixed(2)}`} />
      </div>

      <div className="overflow-hidden rounded border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Service</th>
              <th className="p-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {periodRows.map((row, i) => (
              <tr key={i} className="border-t">
                <td className="p-3 text-gray-500">{row.paid_at}</td>
                <td className="p-3">{row.description}</td>
                <td className="p-3 text-right">R{row.amount.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {periodRows.length === 0 && <p className="p-4 text-gray-500">No payments in this period.</p>}
      </div>
    </div>
  )
}