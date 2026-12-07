import type { Selection } from "@/lib/coach/rules"
import { playerById } from "@/lib/coach/squad"
import type { BallEvent } from "./replay"

export type FantasyLine = {
  playerId: string
  name: string
  points: number
  captain: boolean
  vice: boolean
}

const XI_BONUS = 4

function multiplier(selection: Selection, id: string) {
  if (selection.captain === id) return 2
  if (selection.vice === id) return 1.5
  return 1
}

function batPoints(runs: number, out: boolean) {
  let points = runs
  if (runs >= 4) {
    // boundary extras are baked into run total for this demo path
  }
  if (runs === 0 && out) points -= 2
  if (runs >= 30) points += 4
  if (runs >= 50) points += 8
  if (runs >= 100) points += 16
  return points
}

/**
 * Live fantasy points for the user's saved card on this chase.
 * Numbers come from the ball list, not the model.
 */
export function fantasyFrom(selection: Selection, balls: BallEvent[]): FantasyLine[] {
  const batRuns = new Map<string, number>()
  const batOut = new Set<string>()
  const bowlWickets = new Map<string, number>()

  for (const event of balls) {
    batRuns.set(event.batterId, (batRuns.get(event.batterId) ?? 0) + event.runs)
    if (event.wicket && event.outId) batOut.add(event.outId)
    if (event.wicket) bowlWickets.set(event.bowlerId, (bowlWickets.get(event.bowlerId) ?? 0) + 1)
  }

  return selection.ids.map((id) => {
    const player = playerById(id)
    const runs = batRuns.get(id) ?? 0
    const out = batOut.has(id)
    const wickets = bowlWickets.get(id) ?? 0
    let raw = XI_BONUS + batPoints(runs, out) + wickets * 25
    // boundary bonuses from event runs of 4/6 while this batter faced
    for (const event of balls) {
      if (event.batterId !== id) continue
      if (event.runs === 4) raw += 1
      if (event.runs === 6) raw += 2
    }
    const points = Number((raw * multiplier(selection, id)).toFixed(1))
    return {
      playerId: id,
      name: player?.name ?? id,
      points,
      captain: selection.captain === id,
      vice: selection.vice === id,
    }
  })
}

export function fantasyTotal(lines: FantasyLine[]) {
  return Number(lines.reduce((sum, line) => sum + line.points, 0).toFixed(1))
}
