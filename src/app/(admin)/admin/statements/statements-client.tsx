'use client'

import { useState } from 'react'
import MetricChart from '@/components/metric-chart'
import { aggregateStatement, statementPeriodLabel, STATEMENT_PERIODS } from '@/lib/statement-aggregate'
import { archiveStatement } from './actions'
import ConfirmSubmitButton from '@/components/confirm-submit-button'
import { openBusinessStatementPdf } from '@/lib/business-statement-pdf'

type Row = {
  amount: number
  paid_at: string
  clientId: string | null
  guestKey: string | null
  description: string
  invoiceNumber: string
}

type OutstandingRow = {
  clientName: string
  title: string
  invoiceNumber: string
  total: number
  dueDate: string | null
  status: string
}

type ActiveProjectRow = {
  id: string
  name: string
  projectNumber: string
  status: string
  clientName: string
  totalValue: number
}

export default function StatementsClient({
  rows,
  outstandingTotal,
  outstandingRows,
  activeProjectsTotal,
  activeProjectsCount,
  activeProjectRows,
  activeClientsCount,
  totalClients,
  }: {
    rows: Row[]
    outstandingTotal: number
    outstandingRows: OutstandingRow[]
    activeProjectsTotal: number
    activeProjectsCount: number
    activeProjectRows: ActiveProjectRow[]
    activeClientsCount: number
    totalClients: number
  }) {
  const [period, setPeriod] = useState<(typeof STATEMENT_PERIODS)[number]>('month')
  const { total, activeClients, guestClients, chart } = aggregateStatement(rows, period)

  const periodDays = period === 'today' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : period === '3months' ? 90 : period === '6months' ? 180 : 365
  const since = new Date()
  since.setDate(since.getDate() - (periodDays - 1))
  const periodRows = rows
    .filter((r) => new Date(r.paid_at) >= since)
    .sort((a, b) => new Date(b.paid_at).getTime() - new Date(a.paid_at).getTime())

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Statements</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              openBusinessStatementPdf({
                periodLabel: statementPeriodLabel(period),
                periodStart: since.toISOString().slice(0, 10),
                generatedAt: new Date().toISOString().slice(0, 10),
                revenueCollected: total,
                revenueRows: periodRows.map((r) => ({
                  paid_at: r.paid_at,
                  description: r.description,
                  invoiceNumber: r.invoiceNumber,
                  amount: r.amount,
                })),
                chart,
                outstandingTotal,
                outstandingRows,
                activeProjectsTotal,
                activeProjectRows,
                activeClientsCount,
                totalClients,
                payingRegisteredCount: activeClients,
                payingGuestCount: guestClients,
              })
            }
            className="rounded border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
          >
            Print Business Statement
          </button>
        </div>  
        <ConfirmSubmitButton
          action={archiveStatement}
          hiddenFields={{}}
          buttonLabel="Archive & Clear"
          buttonClassName="rounded border border-red-600 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          confirmTitle="Archive the current statement?"
          confirmMessage="All current payment records will be moved out of the live statement. Nothing is deleted — it's kept in an archive, and the statement starts fresh from today."
        />
      </div>

      <div className="mb-4 flex gap-2">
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

            <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">Period Activity</p>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Revenue Collected</p>
          <p className="text-2xl font-semibold">R{total.toFixed(2)}</p>
        </div>
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Paying Clients (Registered)</p>
          <p className="text-2xl font-semibold">{activeClients}</p>
        </div>
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Paying Clients (Guest)</p>
          <p className="text-2xl font-semibold">{guestClients}</p>
        </div>
      </div>

      <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">Business Position (as of today)</p>
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Outstanding Receivables</p>
          <p className="text-2xl font-semibold">R{outstandingTotal.toFixed(2)}</p>
          <p className="text-xs text-gray-400">{outstandingRows.length} unpaid invoice(s)</p>
        </div>
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Active Projects</p>
          <p className="text-2xl font-semibold">{activeProjectsCount}</p>
          <p className="text-xs text-gray-400">R{activeProjectsTotal.toFixed(2)} contracted value</p>
        </div>
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Clients with Active Work</p>
          <p className="text-2xl font-semibold">{activeClientsCount}</p>
        </div>
        <div className="rounded border p-3">
          <p className="text-xs text-gray-500">Total Registered Clients</p>
          <p className="text-2xl font-semibold">{totalClients}</p>
        </div>
      </div>

      <div className="mb-6 rounded border p-3">
        <p className="mb-2 text-sm text-gray-500">Revenue trend</p>
        <MetricChart points={chart} format={(n) => `R${n.toFixed(2)}`} />
      </div>

      <div className="overflow-hidden rounded border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Description</th>
              <th className="p-3">Invoice</th>
              <th className="p-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {periodRows.map((row, i) => (
              <tr key={i} className="border-t">
                <td className="p-3 text-gray-500">{row.paid_at}</td>
                <td className="p-3">{row.description}</td>
                <td className="p-3 text-xs text-gray-400">{row.invoiceNumber}</td>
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