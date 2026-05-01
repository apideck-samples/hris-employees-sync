import { useState } from 'react'
import clsx from 'clsx'

export interface CodeSnippet {
  language: 'ts' | 'bash' | 'json'
  label: string
  code: string
}

const LANG_BADGE: Record<CodeSnippet['language'], string> = {
  ts: 'TS',
  bash: 'sh',
  json: 'JSON'
}

export default function CodeBlock({
  snippets,
  title,
  initial = 0
}: {
  snippets: CodeSnippet[]
  title?: string
  initial?: number
}) {
  const [idx, setIdx] = useState(initial)
  const [copied, setCopied] = useState(false)
  const active = snippets[idx]

  const copy = async () => {
    await navigator.clipboard.writeText(active.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-2.5 flex items-center gap-1 border-b border-ink-100 bg-ink-50/40">
        {title && <div className="text-xs font-semibold text-ink-700 mr-3">{title}</div>}
        <div className="flex items-center gap-1">
          {snippets.map((s, i) => (
            <button
              key={s.label}
              onClick={() => setIdx(i)}
              className={clsx(
                'rounded-lg px-2.5 py-1 text-xs transition flex items-center gap-1.5',
                i === idx
                  ? 'bg-ink-900 text-white shadow-soft'
                  : 'text-ink-600 hover:bg-white hover:text-ink-900'
              )}
            >
              <span className="font-mono text-[9px] opacity-70">{LANG_BADGE[s.language]}</span>
              {s.label}
            </button>
          ))}
        </div>
        <button onClick={copy} className="ml-auto text-xs text-ink-500 hover:text-ink-900">
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <pre className="bg-ink-950 text-ink-50 overflow-x-auto p-4 text-[12px] leading-relaxed font-mono">
        <code>{active.code}</code>
      </pre>
    </div>
  )
}
