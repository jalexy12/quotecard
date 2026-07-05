interface Env {
  STRIPE_SECRET_KEY: string
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url)
  const sessionId = url.searchParams.get('session_id')

  if (!sessionId) {
    return Response.json({ paid: false, error: 'Missing session_id' }, { status: 400 })
  }

  if (!env.STRIPE_SECRET_KEY) {
    return Response.json({ paid: false, error: 'Payments not configured' }, { status: 500 })
  }

  const stripeRes = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${sessionId}`,
    {
      headers: {
        Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      },
    },
  )

  const session = await stripeRes.json() as {
    payment_status?: string
    amount_total?: number
    error?: { message: string }
  }

  if (!stripeRes.ok) {
    return Response.json({ paid: false, error: session.error?.message }, { status: 502 })
  }

  const paid = session.payment_status === 'paid'
  const amount = (session.amount_total ?? 400) / 100

  return Response.json({ paid, amount })
}
