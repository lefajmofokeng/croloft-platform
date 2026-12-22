function money(n: number) {
  return `R${n.toFixed(2)}`
}

export function openReceiptPdf(
  printWindow: Window | null,
  args: {
    referenceNumber: string
    invoiceNumber: string
    invoiceTitle: string
    clientName: string
    clientEmail: string
    amount: number
    paidAt: string
    method: string | null
  }
) {
  const { referenceNumber, invoiceNumber, invoiceTitle, clientName, clientEmail, amount, paidAt, method } = args

  const html = `
    <!DOCTYPE html><html><head><title>Receipt ${referenceNumber}</title><style>
      body { font-family: Arial, sans-serif; color: #1a1a1a; padding: 40px; max-width: 700px; margin: 0 auto; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #16a34a; padding-bottom: 20px; margin-bottom: 20px; }
      .logo-placeholder { width: 160px; height: 50px; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #999; }
      .company-details { margin-top: 8px; font-size: 12px; color: #777; line-height: 1.5; }
      .meta { text-align: right; font-size: 13px; color: #555; }
      h1 { font-size: 20px; margin: 0 0 4px; color: #16a34a; }
      .parties { display: flex; justify-content: space-between; gap: 20px; margin: 16px 0 20px; }
      .party { flex: 1; font-size: 13px; color: #444; }
      .party h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #999; margin: 0 0 6px; }
      .amount-box { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0; }
      .amount-box .amount { font-size: 32px; font-weight: bold; color: #16a34a; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
      td { padding: 6px 0; border-bottom: 1px solid #eee; }
      .stamp { margin-top: 24px; display: inline-block; border: 1.5px solid #16a34a; border-radius: 6px; padding: 10px 16px; font-size: 11px; color: #16a34a; }
      .footer { margin-top: 30px; font-size: 11px; color: #bbb; text-align: center; }
    </style></head><body>
      <div class="header">
        <div><div class="logo-placeholder">CROLOFT LOGO</div>
          <div class="company-details">Croloft Technologies (Pty) Ltd<br/>Reg No: 2026/000000/07 (placeholder)<br/>123 Example Street, Durban, 4001<br/>accounts@croloft.com · +27 00 000 0000</div>
        </div>
        <div class="meta"><div><strong>Receipt:</strong> ${referenceNumber}</div><div><strong>Date:</strong> ${paidAt}</div></div>
      </div>

      <h1>Proof of Payment</h1>

      <div class="parties">
        <div class="party"><h3>Received From</h3><div>${clientName}</div><div>${clientEmail}</div></div>
        <div class="party"><h3>Received By</h3><div>Croloft Technologies (Pty) Ltd</div><div>accounts@croloft.com</div></div>
      </div>

      <div class="amount-box">
        <div class="amount">${money(amount)}</div>
        <div style="font-size:12px;color:#555;margin-top:4px;">Payment Received in Full</div>
      </div>

      <table>
        <tr><td style="color:#888;">Invoice Reference</td><td style="text-align:right;">${invoiceNumber}</td></tr>
        <tr><td style="color:#888;">Description</td><td style="text-align:right;">${invoiceTitle}</td></tr>
        ${method ? `<tr><td style="color:#888;">Payment Method</td><td style="text-align:right;text-transform:capitalize;">${method}</td></tr>` : ''}
      </table>

      <div class="stamp">Electronically generated receipt — no signature required<br/>Ref: ${referenceNumber}</div>
      <div class="footer">Croloft Technologies — Thank you for your business.</div>
    </body></html>`

    if (printWindow) {
    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.onload = () => printWindow.print()
  }
}