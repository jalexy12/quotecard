export type Template = {
  id: string
  name: string
  bg: string          // Tailwind bg class (for preview)
  textColor: string   // Tailwind text class
  accentColor: string // Tailwind text class for author
  font: string        // CSS font-family
  // Canvas colors
  canvasBg: string | string[]  // solid hex OR [top, bottom] for gradient
  canvasText: string
  canvasAuthor: string
  canvasQuoteMark: string
}

export const TEMPLATES: Template[] = [
  {
    id: 'midnight',
    name: 'Midnight',
    bg: 'bg-gray-950',
    textColor: 'text-white',
    accentColor: 'text-gray-400',
    font: 'Georgia, serif',
    canvasBg: '#0a0a0f',
    canvasText: '#ffffff',
    canvasAuthor: '#9ca3af',
    canvasQuoteMark: '#1e1e2e',
  },
  {
    id: 'cream',
    name: 'Cream',
    bg: 'bg-amber-50',
    textColor: 'text-gray-800',
    accentColor: 'text-amber-700',
    font: '"Georgia", serif',
    canvasBg: '#fef9ee',
    canvasText: '#1f2937',
    canvasAuthor: '#92400e',
    canvasQuoteMark: '#fde68a',
  },
  {
    id: 'forest',
    name: 'Forest',
    bg: 'bg-emerald-900',
    textColor: 'text-emerald-50',
    accentColor: 'text-emerald-300',
    font: '"Georgia", serif',
    canvasBg: ['#064e3b', '#022c22'],
    canvasText: '#ecfdf5',
    canvasAuthor: '#6ee7b7',
    canvasQuoteMark: '#065f46',
  },
  {
    id: 'slate',
    name: 'Slate',
    bg: 'bg-slate-700',
    textColor: 'text-slate-50',
    accentColor: 'text-slate-300',
    font: '"Inter", system-ui, sans-serif',
    canvasBg: ['#334155', '#1e293b'],
    canvasText: '#f8fafc',
    canvasAuthor: '#cbd5e1',
    canvasQuoteMark: '#475569',
  },
]

export const DEFAULT_TEMPLATE = TEMPLATES[0]
