interface Props {
  title?: string
  body: string
  href?: string
  cta?: string
}

export default function GuideCallout({
  title = 'From the Apideck guide',
  body,
  href = 'https://developers.apideck.com/guides/onboard-and-offboard-employees-hris-api',
  cta = 'Read the full guide →'
}: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="card relative overflow-hidden p-5 flex gap-4 items-start group hover:-translate-y-0.5 transition"
    >
      <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-accent-violet/15 blur-3xl pointer-events-none" />
      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent-violet to-accent-indigo text-white flex items-center justify-center shadow-soft shrink-0 text-lg">
        📘
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <div className="font-semibold text-ink-900">{title}</div>
          <span className="chip text-[10px]">developers.apideck.com</span>
        </div>
        <p className="text-sm text-ink-600 mt-1">{body}</p>
        <span className="text-xs font-semibold text-accent-indigo mt-2 inline-block group-hover:underline">
          {cta}
        </span>
      </div>
    </a>
  )
}
