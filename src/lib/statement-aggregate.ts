export type PaymentRow = {
  amount: number
  paid_at: string
  clientId: string | null
  guestKey: string | null
}

type Period = 'today' | 'week' | 'month' | '3months' | '6months' | 'year'

const PERIOD_CONFIG: Record<Period, { label: string; days: number; bucket: 'day' | 'week' | 'month' }> = {
  today: { label: 'Today', days: 1, bucket: 'day' },
  week: { label: 'This Week', days: 7, bucket: 'day' },
  month: { label: 'This Month', days: 30, bucket: 'day' },
  '3months': { label: '3 Months', days: 90, bucket: 'week' },
  '6months': { label: '6 Months', days: 180, bucket: 'week' },
  year: { label: 'This Year', days: 365, bucket: 'month' },
}

export const STATEMENT_PERIODS: Period[] = ['today', 'week', 'month', '3months', '6months', 'year']

function dayStart(d: Date) {
  const copy = new Date(d)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function statementPeriodLabel(period: Period) {
  return PERIOD_CONFIG[period].label
}

export function aggregateStatement(payments: PaymentRow[], period: Period) {
  const config = PERIOD_CONFIG[period]
  const now = new Date()
  const since = new Date(now)
  since.setDate(since.getDate() - (config.days - 1))
  const sinceStart = dayStart(since)

  const inRange = payments.filter((p) => new Date(p.paid_at) >= sinceStart)

  const total = inRange.reduce((sum, p) => sum + p.amount, 0)
  const activeClients = new Set(inRange.filter((p) => p.clientId).map((p) => p.clientId)).size
  const guestClients = new Set(inRange.filter((p) => !p.clientId && p.guestKey).map((p) => p.guestKey)).size

  // Build chart buckets
  const chart: { date: string; value: number }[] = []

  if (config.bucket === 'day') {
    for (let i = config.days - 1; i >= 0; i--) {
      const day = new Date(now)
      day.setDate(day.getDate() - i)
      const start = dayStart(day)
      const end = new Date(start)
      end.setDate(end.getDate() + 1)
      const value = inRange
        .filter((p) => {
          const t = new Date(p.paid_at)
          return t >= start && t < end
        })
        .reduce((s, p) => s + p.amount, 0)
      chart.push({ date: start.toISOString().slice(0, 10), value })
    }
  } else if (config.bucket === 'week') {
    const weeks = Math.ceil(config.days / 7)
    for (let i = weeks - 1; i >= 0; i--) {
      const end = new Date(now)
      end.setDate(end.getDate() - i * 7)
      const start = new Date(end)
      start.setDate(start.getDate() - 6)
      const startD = dayStart(start)
      const endD = new Date(dayStart(end))
      endD.setDate(endD.getDate() + 1)
      const value = inRange
        .filter((p) => {
          const t = new Date(p.paid_at)
          return t >= startD && t < endD
        })
        .reduce((s, p) => s + p.amount, 0)
      chart.push({ date: startD.toISOString().slice(0, 10), value })
    }
  } else {
    for (let i = 11; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
      const value = inRange
        .filter((p) => {
          const t = new Date(p.paid_at)
          return t >= month && t < nextMonth
        })
        .reduce((s, p) => s + p.amount, 0)
      chart.push({ date: month.toISOString().slice(0, 7), value })
    }
  }

  return { total, activeClients, guestClients, chart, rows: inRange }
}