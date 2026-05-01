import clsx from 'clsx'

const PALETTE = [
  ['#8b5cf6', '#6366f1'],
  ['#22d3ee', '#3b82f6'],
  ['#d946ef', '#8b5cf6'],
  ['#f59e0b', '#f97316'],
  ['#10b981', '#22d3ee'],
  ['#ef4444', '#d946ef'],
  ['#a3e635', '#10b981'],
  ['#0ea5e9', '#6366f1']
]

const hash = (s: string) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || '?'

export default function Avatar({
  name,
  size = 36,
  className
}: {
  name?: string
  size?: number
  className?: string
}) {
  const seed = name && name.trim().length ? name : 'unknown'
  const [a, b] = PALETTE[hash(seed) % PALETTE.length]
  return (
    <div
      className={clsx(
        'relative inline-flex items-center justify-center rounded-full text-white font-semibold ring-2 ring-white shadow-soft',
        className
      )}
      style={{
        width: size,
        height: size,
        backgroundImage: `linear-gradient(135deg, ${a}, ${b})`,
        fontSize: size * 0.38
      }}
      aria-hidden
    >
      {initials(seed)}
    </div>
  )
}
