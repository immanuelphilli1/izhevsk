import { useRef, useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'

// Figma "Rich text editor" (159:505) with "Editor tabs" (159:307) and
// "Editor toolbar" (159:294). The mock stores Markdown in a textarea; the
// toolbar and ⌘B / ⌘I / ⌘K insert Markdown, and Preview renders it as React
// elements (no raw HTML).

const TOOLS = [
  { id: 'h1', icon: 'editor-h1', label: 'Heading', prefix: '# ' },
  { id: 'h2', icon: 'editor-h2', label: 'Subheading', prefix: '## ' },
  'divider',
  { id: 'bold', icon: 'editor-bold', label: 'Bold', wrap: '**' },
  { id: 'italic', icon: 'editor-italic', label: 'Italic', wrap: '_' },
  'divider',
  { id: 'ul', icon: 'editor-ul', label: 'Bulleted list', prefix: '- ' },
  { id: 'ol', icon: 'editor-ol', label: 'Numbered list', prefix: '1. ' },
  { id: 'quote', icon: 'editor-quote', label: 'Quote', prefix: '> ' },
  'divider',
  { id: 'link', icon: 'editor-link', label: 'Link', insert: (s) => [`[${s || 'link text'}](`, 'https://', ')'] },
  { id: 'image', icon: 'editor-image', label: 'Image', insert: (s) => [`![${s || 'image description'}](`, 'https://', ')'] },
]
const LINE_PREFIX = /^(#{1,2} |- |\d+\. |> )/
const groupThousands = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

function lineStartOf(text, pos) {
  return text.lastIndexOf('\n', pos - 1) + 1
}

function activeTools(text, pos) {
  const ls = lineStartOf(text, pos)
  const line = text.slice(ls, text.indexOf('\n', ls) === -1 ? undefined : text.indexOf('\n', ls))
  const before = text.slice(ls, pos)
  const set = new Set()
  if (line.startsWith('# ')) set.add('h1')
  if (line.startsWith('## ')) set.add('h2')
  if (line.startsWith('- ')) set.add('ul')
  if (/^\d+\. /.test(line)) set.add('ol')
  if (line.startsWith('> ')) set.add('quote')
  if ((before.match(/\*\*/g) || []).length % 2 === 1) set.add('bold')
  if ((before.replace(/\*\*/g, '').match(/(^|\W)_|_(?=\W|$)/g) || []).length % 2 === 1) set.add('italic')
  return set
}

export default function RichTextEditor({ id, name, label, value, onChange, max, placeholder, error }) {
  const ref = useRef(null)
  const [tab, setTab] = useState('write')
  const [caret, setCaret] = useState(0)
  const active = activeTools(value, caret)

  const commit = (next, selStart, selEnd = selStart) => {
    if (next.length > max) return
    onChange(next)
    window.requestAnimationFrame(() => {
      const el = ref.current
      if (!el) return
      el.focus()
      el.setSelectionRange(selStart, selEnd)
      setCaret(selStart)
    })
  }

  const apply = (tool) => {
    const el = ref.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e } = el
    const sel = value.slice(s, e)
    if (tool.wrap) {
      const w = tool.wrap
      if (value.slice(s - w.length, s) === w && value.slice(e, e + w.length) === w) {
        commit(value.slice(0, s - w.length) + sel + value.slice(e + w.length), s - w.length, e - w.length)
      } else {
        commit(value.slice(0, s) + w + sel + w + value.slice(e), s + w.length, e + w.length)
      }
    } else if (tool.prefix) {
      const ls = lineStartOf(value, s)
      const rest = value.slice(ls)
      const current = rest.match(LINE_PREFIX)?.[0] ?? ''
      const nextPrefix = current === tool.prefix ? '' : tool.prefix
      const delta = nextPrefix.length - current.length
      commit(value.slice(0, ls) + nextPrefix + rest.slice(current.length), Math.max(ls, s + delta), Math.max(ls, e + delta))
    } else if (tool.insert) {
      const [a, url, b] = tool.insert(sel)
      const start = s + a.length
      commit(value.slice(0, s) + a + url + b + value.slice(e), start, start + url.length)
    }
  }

  const onKeyDown = (e) => {
    if (!(e.metaKey || e.ctrlKey)) return
    const key = e.key.toLowerCase()
    const tool = TOOLS.find((t) => t.id === { b: 'bold', i: 'italic', k: 'link' }[key])
    if (tool) {
      e.preventDefault()
      apply(tool)
    }
  }

  const syncCaret = (e) => setCaret(e.currentTarget.selectionStart)

  return (
    <div data-field={name} className="flex w-full flex-col items-start gap-2">
      <div className="flex w-full items-center">
        <label htmlFor={id} className="min-w-0 flex-1 label-sm text-text-primary">{label}</label>
        <div role="tablist" aria-label="Description mode" className="flex items-start gap-[2px] rounded-md bg-component-segment-bg p-[2px]">
          {['write', 'preview'].map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`cursor-pointer rounded-sm px-3 py-[5px] label-sm capitalize transition-colors ${
                tab === t ? 'bg-component-segment-slider-bg text-text-primary shadow-xs' : 'text-text-tertiary-alpha hover:text-text-secondary-alpha'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`flex w-full flex-col overflow-hidden rounded-card border bg-component-input-bg transition-colors ${
          error ? 'border-error-content' : 'border-component-input-border focus-within:border-border-active'
        }`}
      >
        <div role="toolbar" aria-label="Formatting" className="no-scrollbar flex w-full items-center gap-[2px] overflow-x-auto border-b border-border-divider p-1">
          {TOOLS.map((t, i) =>
            t === 'divider' ? (
              <span key={`d${i}`} aria-hidden className="h-5 w-px shrink-0 bg-border-divider" />
            ) : (
              <button
                key={t.id}
                type="button"
                title={t.label}
                aria-label={t.label}
                aria-pressed={t.wrap || t.prefix ? active.has(t.id) : undefined}
                disabled={tab !== 'write'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => apply(t)}
                className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active.has(t.id) ? 'bg-fill-subtle-strong text-text-primary' : 'text-text-secondary hover:bg-fill-subtle'
                }`}
              >
                <Icon name={t.icon} size={16} />
              </button>
            ),
          )}
        </div>
        {tab === 'write' ? (
          <textarea
            ref={ref}
            id={id}
            value={value}
            maxLength={max}
            placeholder={placeholder}
            onChange={(e) => {
              onChange(e.target.value)
              setCaret(e.target.selectionStart)
            }}
            onSelect={syncCaret}
            onKeyDown={onKeyDown}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${id}-footer`}
            className="field-sizing-content block min-h-[140px] w-full resize-none bg-transparent px-[var(--inset-input-x)] py-3 body-md text-text-primary outline-none placeholder:text-text-placeholder"
          />
        ) : (
          <div className="flex min-h-[140px] w-full flex-col gap-2 px-[var(--inset-input-x)] py-3 body-md text-text-primary">
            {value.trim() ? <Markdown text={value} /> : <p className="text-text-placeholder">Nothing to preview yet.</p>}
          </div>
        )}
      </div>

      <div id={`${id}-footer`} className="flex w-full items-start gap-3 body-xs">
        {error ? (
          <p className="min-w-0 flex-1 text-error-content">{error}</p>
        ) : (
          <p className="min-w-0 flex-1 text-text-tertiary-alpha">Markdown shortcuts work: # heading, **bold**, - list</p>
        )}
        <p className="shrink-0 text-text-tertiary-alpha">{groupThousands(value.length)} / {groupThousands(max)}</p>
      </div>
    </div>
  )
}

// ---- Minimal, safe Markdown → React (headings, lists, quotes, bold, italic, links, images)

const SAFE_URL = /^(https?:\/\/|blob:)/i
const INLINE = /(!\[[^\]]*\]\([^)\s]+\)|\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|_[^_]+_|\*[^*]+\*)/g

function Inline({ text }) {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null
    let m
    if ((m = part.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      return SAFE_URL.test(m[2]) ? <img key={i} src={m[2]} alt={m[1]} loading="lazy" className="my-1 max-w-full rounded-md" /> : m[1]
    }
    if ((m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/))) {
      return SAFE_URL.test(m[2]) ? (
        <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer nofollow" className="text-brand-content underline">{m[1]}</a>
      ) : m[1]
    }
    if ((m = part.match(/^\*\*([^*]+)\*\*$/))) return <strong key={i} className="font-semibold">{m[1]}</strong>
    if ((m = part.match(/^[_*]([^_*]+)[_*]$/))) return <em key={i}>{m[1]}</em>
    return part
  })
}

function Markdown({ text }) {
  const blocks = []
  for (const line of text.split('\n')) {
    const last = blocks[blocks.length - 1]
    const ul = line.match(/^- (.*)$/)
    const ol = line.match(/^\d+\. (.*)$/)
    if (ul || ol) {
      const kind = ul ? 'ul' : 'ol'
      if (last?.type === kind) last.items.push((ul || ol)[1])
      else blocks.push({ type: kind, items: [(ul || ol)[1]] })
    } else if (line.trim()) {
      blocks.push({ type: 'line', text: line })
    }
  }
  return blocks.map((b, i) => {
    if (b.type === 'ul' || b.type === 'ol') {
      const List = b.type
      return (
        <List key={i} className={`flex flex-col gap-1 pl-5 ${b.type === 'ul' ? 'list-disc' : 'list-decimal'}`}>
          {b.items.map((item, j) => <li key={j}><Inline text={item} /></li>)}
        </List>
      )
    }
    const h2 = b.text.match(/^## (.*)$/)
    if (h2) return <h4 key={i} className="heading-sm"><Inline text={h2[1]} /></h4>
    const h1 = b.text.match(/^# (.*)$/)
    if (h1) return <h3 key={i} className="heading-md"><Inline text={h1[1]} /></h3>
    const q = b.text.match(/^> (.*)$/)
    if (q) return <blockquote key={i} className="border-l-2 border-border-divider pl-3 text-text-secondary"><Inline text={q[1]} /></blockquote>
    return <p key={i}><Inline text={b.text} /></p>
  })
}
