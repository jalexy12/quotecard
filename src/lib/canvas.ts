import type { Template } from './templates'

const CARD_WIDTH = 1200
const CARD_HEIGHT = 675
const PADDING = 100
const WATERMARK_TEXT = 'quotecard.app'

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current)
      current = word
    } else {
      current = test
    }
  }
  if (current) lines.push(current)
  return lines
}

export function renderCard(
  quote: string,
  author: string,
  template: Template,
  withWatermark: boolean,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext('2d')!

  // Background
  if (Array.isArray(template.canvasBg)) {
    const grad = ctx.createLinearGradient(0, 0, 0, CARD_HEIGHT)
    grad.addColorStop(0, template.canvasBg[0])
    grad.addColorStop(1, template.canvasBg[1])
    ctx.fillStyle = grad
  } else {
    ctx.fillStyle = template.canvasBg as string
  }
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Decorative quote mark
  ctx.font = `bold 240px ${template.font}`
  ctx.fillStyle = template.canvasQuoteMark
  ctx.textBaseline = 'top'
  ctx.fillText('\u201C', PADDING - 20, PADDING - 60)

  // Quote text — fit font size
  const maxWidth = CARD_WIDTH - PADDING * 2
  let fontSize = 56
  ctx.font = `italic ${fontSize}px ${template.font}`
  let lines = wrapText(ctx, quote, maxWidth)
  while (lines.length > 5 && fontSize > 28) {
    fontSize -= 4
    ctx.font = `italic ${fontSize}px ${template.font}`
    lines = wrapText(ctx, quote, maxWidth)
  }

  const lineHeight = fontSize * 1.45
  const totalTextHeight = lines.length * lineHeight
  const startY = (CARD_HEIGHT - totalTextHeight - (author ? 80 : 0)) / 2

  ctx.fillStyle = template.canvasText
  ctx.textBaseline = 'top'
  lines.forEach((line, i) => {
    ctx.fillText(line, PADDING, startY + i * lineHeight)
  })

  // Author
  if (author.trim()) {
    ctx.font = `500 28px ${template.font}`
    ctx.fillStyle = template.canvasAuthor
    ctx.textBaseline = 'top'
    ctx.fillText(`— ${author}`, PADDING, startY + totalTextHeight + 32)
  }

  // Watermark
  if (withWatermark) {
    const wSize = 22
    ctx.font = `600 ${wSize}px Inter, system-ui, sans-serif`
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.textBaseline = 'bottom'
    ctx.textAlign = 'right'
    ctx.fillText(WATERMARK_TEXT, CARD_WIDTH - 36, CARD_HEIGHT - 28)
    ctx.textAlign = 'left'
  }

  return canvas
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const url = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
}
