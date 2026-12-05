export default function DemoBadge({ text = 'Demo data · Round 1 mockup' }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber ring-1 ring-amber/20">
      ● {text}
    </span>
  )
}
