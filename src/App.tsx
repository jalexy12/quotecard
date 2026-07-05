import { useEffect, useState, useRef } from 'react'
import { usePostHog } from '@posthog/react'
import { TEMPLATES, DEFAULT_TEMPLATE, type Template } from './lib/templates'
import { renderCard, downloadCanvas } from './lib/canvas'
import { initBetTracking, funnel } from './lib/posthog'

// ─── helpers ──────────────────────────────────────────────────────────────────

function CardPreview({
  quote,
  author,
  template,
}: {
  quote: string
  author: string
  template: Template
}) {
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden shadow-2xl ${template.bg}`}
      style={{ aspectRatio: '16/9', fontFamily: template.font }}
    >
      {/* Big decorative quote mark */}
      <span
        className="absolute top-2 left-6 text-9xl leading-none select-none pointer-events-none opacity-20"
        style={{ color: template.canvasQuoteMark }}
      >
        "
      </span>

      <div className="relative flex flex-col justify-center h-full px-12 py-8">
        <p
          className={`text-xl md:text-2xl italic leading-relaxed ${template.textColor}`}
          style={{ fontFamily: template.font }}
        >
          {quote || 'Your quote will appear here…'}
        </p>
        {author && (
          <p className={`mt-4 text-sm font-medium ${template.accentColor}`}>
            — {author}
          </p>
        )}
      </div>

      {/* Watermark badge */}
      <span
        className="absolute bottom-3 right-4 text-xs font-semibold tracking-wide opacity-40 text-white"
        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}
      >
        quotecard.app
      </span>
    </div>
  )
}

// ─── main ──────────────────────────────────────────────────────────────────────

export default function App() {
  const posthog = usePostHog()

  const [quote, setQuote] = useState('')
  const [author, setAuthor] = useState('')
  const [template, setTemplate] = useState<Template>(DEFAULT_TEMPLATE)
  const [clickFired, setClickFired] = useState(false)

  // Payment success state
  const [paidSession, setPaidSession] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState<string | null>(null)

  // Track whether funnel_click has been fired this session
  const clickFiredRef = useRef(false)

  useEffect(() => {
    initBetTracking()
  }, [posthog])

  // Handle Stripe success redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const sessionId = params.get('session_id')
    const status = params.get('payment')
    if (sessionId && status === 'success') {
      verifyPayment(sessionId)
      // Clean URL
      window.history.replaceState({}, '', '/')
    }
  }, [])

  async function verifyPayment(sessionId: string) {
    setVerifying(true)
    setVerifyError(null)
    try {
      const res = await fetch(`/api/verify-payment?session_id=${sessionId}`)
      const data = await res.json() as { paid?: boolean; amount?: number }
      if (data.paid) {
        setPaidSession(sessionId)
        funnel.revenue(data.amount ?? 4)
      } else {
        setVerifyError('Payment could not be verified. Please contact support.')
      }
    } catch {
      setVerifyError('Could not verify payment. Please try again.')
    } finally {
      setVerifying(false)
    }
  }

  function handleDownloadFree() {
    if (!quote.trim()) return

    // funnel_click fires once per session on first download attempt
    if (!clickFiredRef.current) {
      funnel.click({ template: template.id, has_author: !!author.trim() })
      clickFiredRef.current = true
      setClickFired(true)
    }

    const canvas = renderCard(quote, author, template, true)
    downloadCanvas(canvas, `quotecard-${template.id}.png`)
  }

  async function handleRemoveWatermark() {
    if (!quote.trim()) return

    funnel.signup({ template: template.id })

    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: template.id }),
      })
      const data = await res.json() as { url?: string; error?: string }
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error ?? 'Could not start checkout. Please try again.')
      }
    } catch {
      alert('Network error. Please try again.')
    }
  }

  function handleDownloadClean() {
    if (!quote.trim()) return
    const canvas = renderCard(quote, author, template, false)
    downloadCanvas(canvas, `quotecard-${template.id}-clean.png`)
  }

  const canGenerate = quote.trim().length > 0

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* ── Header ── */}
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🃏</span>
          <span className="font-bold text-lg tracking-tight">quotecard</span>
        </div>
        <span className="text-xs text-gray-500 hidden sm:block">
          Beautiful quote cards in seconds
        </span>
      </header>

      {/* ── Hero ── */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
          Paste a quote.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">
            Get a card.
          </span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Instantly turn any quote into a clean, shareable image. No design skills needed.
        </p>
      </section>

      {/* ── Main editor ── */}
      <main className="max-w-5xl mx-auto px-6 pb-24 grid md:grid-cols-2 gap-8">
        {/* Left: inputs */}
        <div className="flex flex-col gap-5">
          {/* Quote textarea */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Quote
            </label>
            <textarea
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
              rows={5}
              placeholder="The only way to do great work is to love what you do."
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              maxLength={400}
            />
            <p className="text-xs text-gray-600 mt-1 text-right">{quote.length}/400</p>
          </div>

          {/* Author */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Author <span className="text-gray-600">(optional)</span>
            </label>
            <input
              className="w-full bg-gray-900 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-violet-500 transition"
              placeholder="Steve Jobs"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              maxLength={80}
            />
          </div>

          {/* Template picker */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Style
            </label>
            <div className="grid grid-cols-4 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t)}
                  className={`h-10 rounded-lg border-2 transition ${t.bg} ${
                    template.id === t.id
                      ? 'border-violet-400 scale-105'
                      : 'border-transparent hover:border-white/30'
                  }`}
                  title={t.name}
                  aria-label={t.name}
                />
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-1">{template.name}</p>
          </div>

          {/* CTA buttons */}
          {paidSession ? (
            // User has paid — show clean download
            <div className="flex flex-col gap-3">
              <div className="bg-emerald-900/40 border border-emerald-500/30 rounded-xl px-4 py-3 text-emerald-300 text-sm font-medium text-center">
                ✓ Watermark removed! Your download is ready.
              </div>
              <button
                onClick={handleDownloadClean}
                disabled={!canGenerate}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition"
              >
                ↓ Download Clean Card
              </button>
            </div>
          ) : verifying ? (
            <div className="text-center text-gray-400 text-sm py-3">
              Verifying payment…
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {verifyError && (
                <p className="text-red-400 text-sm">{verifyError}</p>
              )}
              <button
                onClick={handleDownloadFree}
                disabled={!canGenerate}
                className="w-full bg-white/10 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition border border-white/10"
              >
                ↓ Download with watermark (free)
              </button>
              <button
                onClick={handleRemoveWatermark}
                disabled={!canGenerate}
                className="w-full bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition shadow-lg"
              >
                ✦ Remove watermark — $4
              </button>
              {clickFired && !paidSession && (
                <p className="text-center text-xs text-gray-500">
                  One-time payment. No subscription. Download instantly.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right: live preview */}
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-gray-300">Preview</p>
          <CardPreview quote={quote} author={author} template={template} />
          <p className="text-xs text-gray-600 text-center">
            Exported at 1200×675 px (16:9)
          </p>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 px-6 py-6 text-center text-xs text-gray-700">
        © {new Date().getFullYear()} quotecard · Built with ♥
      </footer>
    </div>
  )
}
