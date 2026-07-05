interface Env {
  STRIPE_SECRET_KEY: string
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const origin = new URL(request.url).origin

  const body = await request.json() as { template?: string }
  const template = body.template ?? 'midnight'

  if (!env.STRIPE_SECRET_KEY) {
    return Response.json({ error: 'Payments not configured' }, { status: 500 })
  }

  const params = new URLSearchParams({
    'payment_method_types[]': 'card',
    'line_items[0][price_data][currency]': 'usd',
    'line_items[0][price_data][product_data][name]': 'Quotecard — Remove Watermark',
    'line_items[0][price_data][product_data][description]': 'One-time payment. Download your card without the watermark, forever.',
    'line_items[0][price_data][unit_amount]': '400', // $4.00
    'line_items[0][quantity]': '1',
    'mode': 'payment',
    'success_url': `${origin}/?payment=success&session_id={CHECKOUT_SESSION_ID}&template=${template}`,
    'cancel_url': `${origin}/`,
    'allow_promotion_codes': 'true',
  })

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  })

  const session = await stripeRes.json() as { url?: string; error?: { message: string } }

  if (!stripeRes.ok) {
    return Response.json(
      { error: session.error?.message ?? 'Stripe error' },
      { status: 502 },
    )
  }

  return Response.json({ url: session.url })
}
