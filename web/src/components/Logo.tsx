export function ShieldMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 3 L58 13 V35 C58 50 46 59 32 62 C18 59 6 50 6 35 V13 Z" fill="#0e5c4a" />
      <rect x="27" y="17" width="10" height="30" rx="2" fill="#fbfaf7" />
      <rect x="17" y="27" width="30" height="10" rx="2" fill="#fbfaf7" />
      <circle cx="32" cy="32" r="4" fill="#f2a541" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <ShieldMark size={28} />
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
        Rokkha <span className={light ? 'text-emerald-300' : 'text-brand'}>Rx</span>
      </span>
    </div>
  )
}
