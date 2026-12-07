import { TABLE_BEFORE, TARGET, type SideCode, type TableRow } from "./table"

export type NrrRow = TableRow & {
  nrr: number
  rank: number
  position: number
}

export type ChaseState = {
  runs: number
  wickets: number
  /** Legal balls faced in the chase. */
  balls: number
  done: boolean
  won: boolean
}

export type Scenario = {
  /** Final chase runs for MI. */
  miRuns: number
  /** Overs faced by MI (decimal). */
  miOvers: number
  /** Whether MI won the chase. */
  miWon: boolean
}

function oversFromBalls(balls: number) {
  const full = Math.floor(balls / 6)
  const rem = balls % 6
  return full + rem / 6
}

export function formatOvers(balls: number) {
  const full = Math.floor(balls / 6)
  const rem = balls % 6
  return `${full}.${rem}`
}

export function nrrOf(row: Pick<TableRow, "runsFor" | "oversFor" | "runsAgainst" | "oversAgainst">) {
  if (row.oversFor <= 0 || row.oversAgainst <= 0) return 0
  return row.runsFor / row.oversFor - row.runsAgainst / row.oversAgainst
}

export function sortTable(rows: TableRow[]): NrrRow[] {
  const ranked = [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    return nrrOf(b) - nrrOf(a)
  })
  return ranked.map((row, index) => ({
    ...row,
    nrr: nrrOf(row),
    rank: index + 1,
    position: index + 1,
  }))
}

export function tableBefore() {
  return sortTable(TABLE_BEFORE)
}

function applyResult(base: TableRow[], scenario: Scenario): TableRow[] {
  return base.map((row) => {
    if (row.id === "MI") {
      return {
        ...row,
        played: row.played + 1,
        won: row.won + (scenario.miWon ? 1 : 0),
        lost: row.lost + (scenario.miWon ? 0 : 1),
        points: row.points + (scenario.miWon ? 2 : 0),
        runsFor: row.runsFor + scenario.miRuns,
        oversFor: row.oversFor + scenario.miOvers,
        runsAgainst: row.runsAgainst + TARGET.firstInnings.runs,
        oversAgainst: row.oversAgainst + TARGET.firstInnings.overs,
      }
    }
    if (row.id === "RR") {
      return {
        ...row,
        played: row.played + 1,
        won: row.won + (scenario.miWon ? 0 : 1),
        lost: row.lost + (scenario.miWon ? 1 : 0),
        points: row.points + (scenario.miWon ? 0 : 2),
        runsFor: row.runsFor + TARGET.firstInnings.runs,
        oversFor: row.oversFor + TARGET.firstInnings.overs,
        runsAgainst: row.runsAgainst + scenario.miRuns,
        oversAgainst: row.oversAgainst + scenario.miOvers,
      }
    }
    return row
  })
}

/** Project the table if the chase ends on this scoreline. */
export function projectTable(scenario: Scenario) {
  return sortTable(applyResult(TABLE_BEFORE, scenario))
}

export function finalScenario(): Scenario {
  return {
    miRuns: TARGET.chase.runs,
    miOvers: TARGET.chase.overs,
    miWon: false,
  }
}

export function liveScenario(chase: ChaseState): Scenario {
  if (chase.done) {
    return {
      miRuns: chase.runs,
      miOvers: Math.min(20, oversFromBalls(Math.max(chase.balls, 1))),
      miWon: chase.won,
    }
  }
  // While the chase is open, project the final known replay finish so the
  // table shows the stake of this match, not a mid-over partial.
  return finalScenario()
}

/**
 * Maximum overs for an MI win at `winRuns` that still ranks MI above RCB
 * on NRR while both sit on 16 points. Hand-checked in stakes.test.ts.
 */
export function oversToLeapPbks(winRuns = TARGET.firstInnings.runs + 1) {
  let lo = 0.1
  let hi = 20
  let best: number | null = null
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2
    const table = projectTable({ miRuns: winRuns, miOvers: mid, miWon: true })
    const mi = table.find((row) => row.id === "MI")
    const rcb = table.find((row) => row.id === "RCB")
    if (!mi || !rcb) break
    const miAboveRcb =
      mi.points > rcb.points || (mi.points === rcb.points && mi.nrr > rcb.nrr)
    if (miAboveRcb) {
      best = mid
      lo = mid
    } else {
      hi = mid
    }
  }
  return best
}

export function rowOf(table: NrrRow[], id: SideCode) {
  return table.find((row) => row.id === id) ?? null
}

export function formatNrr(value: number) {
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(3)}`
}

export { oversFromBalls }
