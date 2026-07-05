import posthog from 'posthog-js'

// Bet identifier — used on every PostHog event
export const BET_ID = 'quotecard'

// Register bet_id on every event (including autocaptured ones)
export function initBetTracking() {
  posthog.register({ bet_id: BET_ID })
}

// Funnel events
export const funnel = {
  click: (properties?: Record<string, unknown>) => {
    posthog.capture('funnel_click', { bet_id: BET_ID, ...properties })
  },
  signup: (properties?: Record<string, unknown>) => {
    posthog.capture('funnel_signup', { bet_id: BET_ID, ...properties })
  },
  revenue: (amount: number, properties?: Record<string, unknown>) => {
    posthog.capture('funnel_revenue', { bet_id: BET_ID, amount, ...properties })
  },
}
