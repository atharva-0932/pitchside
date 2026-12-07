import { TARGET } from "./table"

export type BallEvent = {
  id: number
  /** 0-based legal ball index in the chase. */
  ballIndex: number
  over: number
  ball: number
  batterId: string
  bowlerId: string
  runs: number
  extras: number
  wicket: boolean
  dismissal?: string
  outId?: string
  note?: string
}

export type ChaseSnapshot = {
  index: number
  runs: number
  wickets: number
  balls: number
  oversLabel: string
  need: number
  ballsLeft: number
  requiredRate: number
  done: boolean
  won: boolean
  event: BallEvent | null
  recent: BallEvent[]
}

const MI_ORDER = ["rickelton", "dhir", "sky", "tilak", "hardik", "jacks", "bosch", "shardul", "chahar", "ghazanfar", "raghu"] as const
const RR_BOWL = ["archer", "burger", "punja", "brijesh", "parag", "shanaka"] as const

/**
 * Curated second-innings path for the replay.
 * Ends RR target chase at MI 175/9 in 20 overs (lost by 30).
 */
function buildEvents(): BallEvent[] {
  // Compact over scripts: each entry is runs on a legal ball; W = wicket for 0.
  const scripts: string[] = [
    // Powerplay
    "1,0,4,1,0,2",
    "0,1,1,0,4,1",
    "1,0,W,1,0,2",
    "0,4,1,1,0,0",
    "1,1,2,0,4,1",
    "0,1,0,W,1,1",
    // Middle
    "1,1,1,4,0,2",
    "0,1,6,1,0,1",
    "1,0,1,1,2,0",
    "4,1,0,W,1,0",
    "1,1,1,0,1,4",
    "0,2,1,1,0,1",
    "1,0,4,1,W,1",
    "1,1,0,2,1,0",
    "0,1,1,W,0,1",
    // Death
    "1,0,2,W,1,1",
    "4,1,0,1,2,0",
    "1,W,0,1,1,0",
    "0,1,0,2,W,1",
    "1,0,1,0,W,0",
  ]

  const events: BallEvent[] = []
  let batterIdx = 0
  let partner = 1
  let next = 2
  let id = 0
  let ballIndex = 0

  for (let over = 0; over < scripts.length; over++) {
    const bowlerId = RR_BOWL[over % RR_BOWL.length]
    const parts = scripts[over].split(",")
    for (let i = 0; i < parts.length; i++) {
      const token = parts[i]
      const wicket = token === "W"
      const runs = wicket ? 0 : Number(token)
      const striker = MI_ORDER[Math.min(batterIdx, MI_ORDER.length - 1)]
      const event: BallEvent = {
        id,
        ballIndex,
        over: over + 1,
        ball: i + 1,
        batterId: striker,
        bowlerId,
        runs,
        extras: 0,
        wicket,
      }
      if (wicket) {
        event.outId = striker
        event.dismissal = next >= MI_ORDER.length ? "all out" : "dismissed"
        batterIdx = next
        next += 1
        if (batterIdx === partner) {
          batterIdx = next
          next += 1
        }
      } else if (runs % 2 === 1) {
        const swap = batterIdx
        batterIdx = partner
        partner = swap
      }
      events.push(event)
      id += 1
      ballIndex += 1
    }
    const swap = batterIdx
    batterIdx = partner
    partner = swap
  }

  // Spread any shortfall across legal scoring balls so no single ball looks fake.
  let total = events.reduce((sum, event) => sum + event.runs + event.extras, 0)
  let delta = TARGET.chase.runs - total
  if (delta !== 0) {
    const scorers = events.filter((event) => !event.wicket)
    let cursor = 0
    while (delta !== 0 && scorers.length) {
      const event = scorers[cursor % scorers.length]
      if (delta > 0) {
        const add = Math.min(1, delta)
        event.runs += add
        delta -= add
      } else if (event.runs > 0) {
        event.runs -= 1
        delta += 1
      }
      cursor += 1
      if (cursor > scorers.length * 8) break
    }
  }

  return events
}

export const CHASE_BALLS = buildEvents()

export function snapshotAt(index: number): ChaseSnapshot {
  const capped = Math.max(-1, Math.min(index, CHASE_BALLS.length - 1))
  const played = capped < 0 ? [] : CHASE_BALLS.slice(0, capped + 1)
  const runs = played.reduce((sum, event) => sum + event.runs + event.extras, 0)
  const wickets = played.filter((event) => event.wicket).length
  const balls = played.length
  const oversLabel = `${Math.floor(balls / 6)}.${balls % 6}`
  const won = runs > TARGET.firstInnings.runs
  const finished = won || wickets >= 10 || balls >= 120 || capped === CHASE_BALLS.length - 1
  const need = finished && !won ? Math.max(0, TARGET.firstInnings.runs - runs) : Math.max(0, TARGET.firstInnings.runs + 1 - runs)
  const ballsLeft = Math.max(0, 120 - balls)
  const requiredRate = finished ? 0 : ballsLeft > 0 ? (need * 6) / ballsLeft : need > 0 ? 99 : 0
  return {
    index: capped,
    runs,
    wickets,
    balls,
    oversLabel,
    need,
    ballsLeft,
    requiredRate,
    done: finished && (capped === CHASE_BALLS.length - 1 || won || wickets >= 10 || balls >= 120),
    won,
    event: capped < 0 ? null : CHASE_BALLS[capped],
    recent: played.slice(-6),
  }
}

export function openingLine() {
  return `RR posted ${TARGET.firstInnings.runs}/${TARGET.firstInnings.wickets}. MI need ${TARGET.firstInnings.runs + 1} in 20. The last playoff spot sits on this chase.`
}
