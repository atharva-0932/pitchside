import { replay } from "@/lib/match"

export function ReplayBadge() {
  return (
    <p className="replay-chip">
      <span className="chip-dot" aria-hidden="true" />
      {replay.label}
    </p>
  )
}
