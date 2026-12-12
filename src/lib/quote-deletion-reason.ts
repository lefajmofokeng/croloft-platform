export const QUOTE_DELETION_REASONS = [
  { value: 'duplicate', label: 'Duplicate quote' },
  { value: 'created_in_error', label: 'Created in error' },
  { value: 'client_requested', label: 'Client requested removal' },
  { value: 'superseded', label: 'Superseded by a newer quote' },
  { value: 'pricing_error', label: 'Pricing error' },
  { value: 'scope_changed', label: 'Client scope or requirements changed' },
  { value: 'rate_expired', label: 'Pricing, stock, or supplier rate expired' },
  { value: 'other', label: 'Other' },
] as const

export function quoteDeletionReasonLabel(value: string | null | undefined) {
  return QUOTE_DELETION_REASONS.find((r) => r.value === value)?.label || 'Not specified'
}