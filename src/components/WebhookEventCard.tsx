import { useState } from 'react'
import clsx from 'clsx'

export interface WebhookSiteRequest {
  uuid: string
  created_at: string
  method: string
  content?: string
  headers?: Record<string, string[] | string>
  query?: Record<string, string>
}

const ACCENT: Record<string, string> = {
  'hris.employee.created': 'from-emerald-400 to-cyan-500',
  'hris.employee.updated': 'from-amber-400 to-orange-500',
  'hris.employee.deleted': 'from-rose-400 to-fuchsia-500',
  'hris.employee.terminated': 'from-rose-500 to-rose-700',
  'hris.company.created': 'from-violet-400 to-indigo-500',
  'hris.company.updated': 'from-indigo-400 to-blue-500',
  'hris.company.deleted': 'from-rose-400 to-pink-500',
  default: 'from-ink-300 to-ink-500'
}

const parseEvent = (req: WebhookSiteRequest): { eventType?: string; body?: any } => {
  if (!req.content) return {}
  try {
    const body = JSON.parse(req.content)
    return { eventType: body?.eventType ?? body?.event_type, body }
  } catch {
    return {}
  }
}

const ago = (iso: string) => {
  const diff = Date.now() - new Date(iso.replace(' ', 'T') + 'Z').getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

export default function WebhookEventCard({ request }: { request: WebhookSiteRequest }) {
  const [open, setOpen] = useState(false)
  const { eventType, body } = parseEvent(request)
  const tone = ACCENT[eventType ?? ''] ?? ACCENT.default
  const [unifiedApi, entity, action] = (eventType ?? '').split('.')

  return (
    <div className="card overflow-hidden animate-fade-up">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full text-left flex items-center gap-4 px-5 py-4 hover:bg-ink-50/50 transition"
      >
        <div
          className={clsx(
            'h-10 w-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shadow-soft shrink-0',
            tone
          )}
        >
          <span className="text-[10px] uppercase tracking-wider font-bold">
            {action?.slice(0, 3) || request.method.slice(0, 3)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-ink-900 truncate">
              {eventType ?? `${request.method} request`}
            </span>
            {unifiedApi && <span className="chip">{unifiedApi}</span>}
          </div>
          <div className="text-xs text-ink-500 mt-0.5 flex items-center gap-2">
            <span>{ago(request.created_at)}</span>
            <span className="text-ink-300">·</span>
            <span className="font-mono">{request.uuid.slice(0, 8)}</span>
            {body?.serviceId && (
              <>
                <span className="text-ink-300">·</span>
                <span className="font-mono">{body.serviceId}</span>
              </>
            )}
          </div>
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className={clsx('text-ink-400 transition', open && 'rotate-180')}
        >
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-ink-100 bg-ink-950 text-ink-100 p-4 overflow-x-auto">
          <pre className="font-mono text-[11px] leading-relaxed whitespace-pre">
            {body
              ? JSON.stringify(body, null, 2)
              : request.content || '(empty body)'}
          </pre>
        </div>
      )}
    </div>
  )
}
