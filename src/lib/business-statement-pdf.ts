function money(n: number) {
  return `R${n.toFixed(2)}`
}

function renderBarChart(points: { date: string; value: number }[]) {
  if (points.length === 0) return '<p style="font-size:12px;color:#999;">No revenue recorded in this period.</p>'

  const width = 680
  const height = 140
  const max = Math.max(...points.map((p) => p.value), 1)
  const barWidth = width / points.length

  const bars = points
    .map((p, i) => {
      const barHeight = (p.value / max) * (height - 30)
      const x = i * barWidth + barWidth * 0.15
      const y = height - 20 - barHeight
      const w = barWidth * 0.7
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${barHeight.toFixed(1)}" fill="#2563eb" rx="2"/>`
    })
    .join('')

  const labelIndices = Array.from(new Set([0, Math.floor(points.length / 2), points.length - 1]))
  const labels = labelIndices
    .map((i) => {
      const x = i * barWidth + barWidth / 2
      return `<text x="${x.toFixed(1)}" y="${height - 4}" font-size="9" fill="#999" text-anchor="middle">${points[i].date}</text>`
    })
    .join('')

  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="140">${bars}${labels}</svg>`
}

type RevenueRow = { paid_at: string; description: string; invoiceNumber: string; amount: number }
type OutstandingRow = { clientName: string; title: string; invoiceNumber: string; total: number; dueDate: string | null; status: string }
type ActiveProjectRow = { name: string; projectNumber: string; clientName: string; status: string; totalValue: number }
type ChartPoint = { date: string; value: number }

export function openBusinessStatementPdf(args: {
  periodLabel: string
  periodStart: string
  generatedAt: string
  revenueCollected: number
  revenueRows: RevenueRow[]
  chart: ChartPoint[]
  outstandingTotal: number
  outstandingRows: OutstandingRow[]
  activeProjectsTotal: number
  activeProjectRows: ActiveProjectRow[]
  activeClientsCount: number
  totalClients: number
  payingRegisteredCount: number
  payingGuestCount: number
}) {
  const {
    periodLabel, periodStart, generatedAt, revenueCollected, revenueRows, chart,
    outstandingTotal, outstandingRows, activeProjectsTotal, activeProjectRows,
    activeClientsCount, totalClients, payingRegisteredCount, payingGuestCount,
  } = args

  const revenueRowsHtml = revenueRows
    .map((r) => `
      <tr>
        <td style="padding:6px;border-bottom:1px solid #eee;">${r.paid_at}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;">${r.description}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;color:#999;">${r.invoiceNumber}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;text-align:right;">${money(r.amount)}</td>
      </tr>`)
    .join('') || '<tr><td colspan="4" style="padding:10px;color:#999;">No revenue recorded in this period.</td></tr>'

  const outstandingRowsHtml = outstandingRows
    .map((r) => `
      <tr>
        <td style="padding:6px;border-bottom:1px solid #eee;">${r.clientName}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;">${r.title}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;color:#999;">${r.invoiceNumber}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;">${r.dueDate || '—'}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;text-transform:capitalize;">${r.status}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;text-align:right;">${money(r.total)}</td>
      </tr>`)
    .join('') || '<tr><td colspan="6" style="padding:10px;color:#999;">No outstanding invoices.</td></tr>'

  const projectRowsHtml = activeProjectRows
    .map((p) => `
      <tr>
        <td style="padding:6px;border-bottom:1px solid #eee;">${p.name}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;color:#999;">${p.projectNumber}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;">${p.clientName}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;text-transform:capitalize;">${p.status.replace('_', ' ')}</td>
        <td style="padding:6px;border-bottom:1px solid #eee;text-align:right;">${money(p.totalValue)}</td>
      </tr>`)
    .join('') || '<tr><td colspan="5" style="padding:10px;color:#999;">No active engagements.</td></tr>'

  const html = `
    <!DOCTYPE html><html><head><title>Business Statement</title><style>
      body { font-family: Arial, sans-serif; color: #1a1a1a; padding: 40px; max-width: 800px; margin: 0 auto; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 20px; }
      .logo-placeholder { width: 160px; height: 50px; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #999; }
      .company-details { margin-top: 8px; font-size: 12px; color: #777; line-height: 1.5; }
      .meta { text-align: right; font-size: 13px; color: #555; }
      h1 { font-size: 22px; margin: 0 0 2px; }
      h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.06em; color: #666; margin: 28px 0 10px; border-bottom: 1px solid #ddd; padding-bottom: 6px; }
      .summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 10px; }
      .summary-card { border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; }
      .summary-card .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #999; }
      .summary-card .value { font-size: 18px; font-weight: bold; margin-top: 2px; }
      .summary-card .sub { font-size: 10px; color: #999; margin-top: 2px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 6px; }
      th { text-align: left; padding: 6px; border-bottom: 2px solid #333; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #888; }
      .notes { margin-top: 30px; font-size: 11px; color: #777; line-height: 1.7; border-top: 1px solid #eee; padding-top: 16px; }
      .footer { margin-top: 24px; font-size: 10px; color: #bbb; text-align: center; }
    </style></head><body>
      <div class="header">
        <div><div class="logo-placeholder">CROLOFT LOGO</div>
          <div class="company-details">Croloft Technologies (Pty) Ltd<br/>Reg No: 2026/000000/07 (placeholder)<br/>123 Example Street, Durban, 4001<br/>accounts@croloft.com · +27 00 000 0000</div>
        </div>
        <div class="meta">
          <div><strong>Statement Period:</strong> ${periodLabel}</div>
          <div><strong>Covering:</strong> ${periodStart} to present</div>
          <div><strong>Generated:</strong> ${generatedAt}</div>
          <div><strong>Currency:</strong> ZAR (South African Rand)</div>
        </div>
      </div>

      <h1>Business Statement</h1>
      <p style="color:#666;font-size:12px;">A management-prepared summary of revenue, receivables, and active engagements.</p>

      <h2>Executive Summary — Period Activity</h2>
      <div class="summary-grid">
        <div class="summary-card">
          <div class="label">Revenue Collected</div>
          <div class="value">${money(revenueCollected)}</div>
          <div class="sub">Confirmed payments received, ${periodLabel.toLowerCase()}</div>
        </div>
        <div class="summary-card">
          <div class="label">Paying Clients This Period</div>
          <div class="value">${payingRegisteredCount + payingGuestCount}</div>
          <div class="sub">${payingRegisteredCount} registered · ${payingGuestCount} guest</div>
        </div>
      </div>

      <h2>Business Position — As of ${generatedAt}</h2>
      <div class="summary-grid">
        <div class="summary-card">
          <div class="label">Outstanding Receivables</div>
          <div class="value">${money(outstandingTotal)}</div>
          <div class="sub">${outstandingRows.length} unpaid or overdue invoice(s)</div>
        </div>
        <div class="summary-card">
          <div class="label">Active Engagements</div>
          <div class="value">${activeProjectRows.length}</div>
          <div class="sub">${money(activeProjectsTotal)} total contracted value</div>
        </div>
        <div class="summary-card">
          <div class="label">Clients with Active Work</div>
          <div class="value">${activeClientsCount}</div>
          <div class="sub">Currently engaged in ongoing projects</div>
        </div>
        <div class="summary-card">
          <div class="label">Total Registered Client Base</div>
          <div class="value">${totalClients}</div>
          <div class="sub">Cumulative registered accounts</div>
        </div>
      </div>

      <h2>Revenue Trend</h2>
      ${renderBarChart(chart)}

      <h2>Revenue Detail — Confirmed Payments</h2>
      <table>
        <thead><tr><th>Date</th><th>Description</th><th>Invoice Ref</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${revenueRowsHtml}</tbody>
        <tfoot><tr><td colspan="3" style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;">Total Revenue Collected</td><td style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;text-align:right;color:#2563eb;">${money(revenueCollected)}</td></tr></tfoot>
      </table>

      <h2>Accounts Receivable — Outstanding Invoices</h2>
      <table>
        <thead><tr><th>Client</th><th>Description</th><th>Invoice Ref</th><th>Due Date</th><th>Status</th><th style="text-align:right;">Amount</th></tr></thead>
        <tbody>${outstandingRowsHtml}</tbody>
        <tfoot><tr><td colspan="5" style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;">Total Outstanding Receivables</td><td style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;text-align:right;color:#b45309;">${money(outstandingTotal)}</td></tr></tfoot>
      </table>

      <h2>Active Engagements — Contracted Project Value</h2>
      <table>
        <thead><tr><th>Project</th><th>Ref</th><th>Client</th><th>Status</th><th style="text-align:right;">Contracted Value</th></tr></thead>
        <tbody>${projectRowsHtml}</tbody>
        <tfoot><tr><td colspan="4" style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;">Total Active Contracted Value</td><td style="padding:8px 6px;font-weight:bold;border-top:2px solid #333;text-align:right;color:#2563eb;">${money(activeProjectsTotal)}</td></tr></tfoot>
      </table>

      <div class="notes">
        <p><strong>Basis of Preparation:</strong> This statement is derived directly from transactional records maintained within Croloft Technologies' internal business management platform. Revenue figures reflect confirmed, recorded payments only; no projected or estimated income is included.</p>
        <p><strong>Nature of This Document:</strong> This is a management-prepared business statement intended to provide a transparent summary of operating activity. It does not constitute an audited financial statement under IFRS, GAAP, or any other formal accounting standard, and should not be relied upon as such for statutory or tax purposes.</p>
        <p><strong>Currency and Accuracy:</strong> All figures are stated in South African Rand (ZAR) and are accurate as of the generation date shown above. Outstanding receivables and active engagement figures represent a point-in-time snapshot and may change as invoices are settled or projects progress.</p>
      </div>

      <div class="footer">Croloft Technologies (Pty) Ltd — This document was electronically generated and requires no signature.</div>
    </body></html>`

  const printWindow = window.open('', '_blank', 'width=950,height=1000')
  if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.onload = () => printWindow.print()
  }
}