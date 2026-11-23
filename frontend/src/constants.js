export const CATEGORIES = [
  {
    id: 'refrigerator',
    label: 'Refrigerators',
    singular: 'refrigerator',
    illustration: '/illustrations/refrigerator.svg',
    blurb: 'Keep food fresh',
  },
  {
    id: 'washing_machine',
    label: 'Washing machines',
    singular: 'washing machine',
    illustration: '/illustrations/washing-machine.svg',
    blurb: 'Clean clothes easily',
  },
  {
    id: 'dishwasher',
    label: 'Dishwashers',
    singular: 'dishwasher',
    illustration: '/illustrations/dishwasher.svg',
    blurb: 'Less time at the sink',
  },
  {
    id: 'air_conditioner',
    label: 'Air conditioners',
    singular: 'air conditioner',
    illustration: '/illustrations/air-conditioner.svg',
    blurb: 'Stay comfortable',
  },
  {
    id: 'cooker',
    label: 'Cookers',
    singular: 'cooker',
    illustration: '/illustrations/cooker.svg',
    blurb: 'Cook for the family',
  },
  {
    id: 'laptop',
    label: 'Laptops',
    singular: 'laptop',
    illustration: '/illustrations/laptop.svg',
    blurb: 'Work, study, create',
  },
  {
    id: 'desktop',
    label: 'Desktop computers',
    singular: 'desktop computer',
    illustration: '/illustrations/desktop.svg',
    blurb: 'A computer for home',
  },
  {
    id: 'tablet',
    label: 'Tablets',
    singular: 'tablet',
    illustration: '/illustrations/tablet.svg',
    blurb: 'Read, watch, browse',
  },
]

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category.label]),
)

export const CATEGORY_SINGULAR = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category.singular]),
)

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
)

export function categoryIllustration(category) {
  return CATEGORY_BY_ID[category]?.illustration || '/illustrations/empty.svg'
}

export function categoryLabel(category) {
  return CATEGORY_LABELS[category] || category
}

export function money(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'Price unavailable'
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  })} TND`
}

export function friendlyStatus(status) {
  const labels = {
    awaiting_selection: 'Choose a product',
    awaiting_approval: 'Review and confirm',
    success: 'Order created',
    rejected: 'Cancelled',
    error: 'Something went wrong',
    clarification: 'More details needed',
    no_offer: 'No suitable offer',
    pending: 'Waiting',
    failed: 'Not sent',
    sent: 'Email sent',
    sending: 'Sending email',
    delivery_unknown: 'Delivery not confirmed',
    in_stock: 'In stock',
    out_of_stock: 'Out of stock',
    unknown: 'Stock not listed',
    sandbox_confirmed: 'Sandbox order confirmed',
  }
  return labels[status] || String(status || '').replaceAll('_', ' ')
}

export function friendlyError(message) {
  const text = String(message || 'Please try again.')
  const known = {
    no_eligible_fresh_offer: 'No suitable product was found. Try a higher budget or another category.',
    missing_request_parameters: 'Please choose a category and enter a budget.',
    selection_unavailable_or_exceeds_budget: 'That option is no longer available within your budget. Please start a new request.',
    recommendation_price_changed_start_new_request: 'The price changed. Please start a new request to compare current prices.',
    recommendations_expired_start_new_request: 'The recommendation expired after 30 minutes. Please start again.',
    proposal_expired: 'This proposal expired. Please start a new request.',
    trusted_approval_required: 'Please review and confirm the proposal first.',
    offer_no_longer_eligible: 'This offer is no longer eligible. Please start a new request.',
    network: 'The service is not reachable. Ask a helper to start the backend.',
  }
  return known[text] || text.replaceAll('_', ' ')
}

export const BUDGET_PRESETS = [1000, 2000, 3000, 5000]

export const STATUS_TONE = {
  awaiting_selection: 'info',
  awaiting_approval: 'warning',
  success: 'success',
  rejected: 'neutral',
  error: 'danger',
  clarification: 'warning',
  no_offer: 'neutral',
  in_stock: 'success',
  out_of_stock: 'danger',
  unknown: 'neutral',
}
