import {
  formatNrr,
  formatOvers,
  liveScenario,
  oversToLeapPbks,
  projectTable,
  rowOf,
  tableBefore,
  type ChaseState,
} from "./nrr"
import { TARGET } from "./table"
import type { ChaseSnapshot } from "./replay"

export function chaseStateFrom(snapshot: ChaseSnapshot): ChaseState {
  return {
    runs: snapshot.runs,
    wickets: snapshot.wickets,
    balls: snapshot.balls,
    done: snapshot.done,
    won: snapshot.won,
  }
}

/** Code-built stakes sentence. No model. */
export function stakesLine(snapshot: ChaseSnapshot) {
  const before = tableBefore()
  const scenario = liveScenario(chaseStateFrom(snapshot))
  const projected = projectTable(scenario)
  const mi = rowOf(projected, "MI")
  const rr = rowOf(projected, "RR")
  const pbks = rowOf(projected, "PBKS")
  const leap = oversToLeapPbks()

  if (snapshot.index < 0) {
    const rrBefore = rowOf(before, "RR")
    const pbksBefore = rowOf(before, "PBKS")
    return `Before a ball: RR sit ${rrBefore?.position ?? "—"} on ${formatNrr(rrBefore?.nrr ?? 0)}. PBKS are ${pbksBefore?.position ?? "—"}. Win this chase and the cut moves.`
  }

  if (snapshot.done && !snapshot.won) {
    return `Final: MI ${snapshot.runs}/${snapshot.wickets} (${snapshot.oversLabel}). RR win by ${TARGET.margin}. RR ${rr?.position ?? "—"} (${formatNrr(rr?.nrr ?? 0)}), PBKS ${pbks?.position ?? "—"} (${formatNrr(pbks?.nrr ?? 0)}). Last playoff spot: RR.`
  }

  if (snapshot.won) {
    return `MI home. Projected table: MI ${mi?.position ?? "—"}, RR ${rr?.position ?? "—"} vs PBKS ${pbks?.position ?? "—"}.`
  }

  const oversLeft = formatOvers(snapshot.ballsLeft)
  const cut =
    leap == null
      ? "Win and MI take this playoff cut on 16 pts; lose and RR take it."
      : `Win and MI take the cut on 16 pts. Inside ${leap.toFixed(1)} overs they also rise above RCB on NRR.`

  return `MI ${snapshot.runs}/${snapshot.wickets} (${snapshot.oversLabel}), need ${snapshot.need} off ${oversLeft}. RRR ${snapshot.requiredRate.toFixed(1)}. ${cut}`
}

export function scenarioFacts(miRuns: number, miOvers: number, miWon: boolean) {
  const table = projectTable({ miRuns, miOvers, miWon })
  return {
    miWon,
    mi: rowOf(table, "MI"),
    rr: rowOf(table, "RR"),
    pbks: rowOf(table, "PBKS"),
    top4: table.slice(0, 4).map((row) => ({ id: row.id, points: row.points, nrr: formatNrr(row.nrr), position: row.position })),
    leapOvers: oversToLeapPbks(miWon ? miRuns : TARGET.firstInnings.runs + 1),
  }
}
