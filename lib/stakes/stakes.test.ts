import { describe, expect, it } from "vitest"
import { fantasyFrom, fantasyTotal } from "./fantasy"
import { stakesLine } from "./line"
import {
  finalScenario,
  formatNrr,
  nrrOf,
  oversToLeapPbks,
  projectTable,
  rowOf,
  tableBefore,
} from "./nrr"
import { CHASE_BALLS, snapshotAt } from "./replay"
import { oversDecimal, TABLE_BEFORE, TARGET } from "./table"

describe("stakes chase replay", () => {
  it("ends on the published chase card", () => {
    const end = snapshotAt(CHASE_BALLS.length - 1)
    expect(end.runs).toBe(TARGET.chase.runs)
    expect(end.wickets).toBe(TARGET.chase.wickets)
    expect(end.won).toBe(false)
    expect(end.done).toBe(true)
  })
})

describe("nrr hand-checked cases", () => {
  it("case 1: before the match RR trail PBKS only on NRR", () => {
    const before = tableBefore()
    const pbks = rowOf(before, "PBKS")
    const rr = rowOf(before, "RR")
    expect(pbks?.points).toBe(14)
    expect(rr?.points).toBe(14)
    expect(pbks!.position).toBeLessThan(rr!.position)
    expect(nrrOf(pbks!)).toBeGreaterThan(nrrOf(rr!))
    // Hand check: PBKS NRR from table_before arithmetic
    const hand = 2240 / oversDecimal(252.0) - 2218 / oversDecimal(250.2)
    expect(formatNrr(nrrOf(TABLE_BEFORE.find((row) => row.id === "PBKS")!))).toBe(formatNrr(hand))
  })

  it("case 2: real finish leaves RR above the cut and MI outside", () => {
    const table = projectTable(finalScenario())
    const rr = rowOf(table, "RR")
    const mi = rowOf(table, "MI")
    const pbks = rowOf(table, "PBKS")
    expect(rr!.points).toBe(16)
    expect(mi!.points).toBe(14)
    expect(rr!.position).toBeLessThanOrEqual(4)
    expect(mi!.position).toBeGreaterThan(4)
    expect(rr!.nrr).toBeGreaterThan(pbks!.nrr)
  })

  it("case 3: a win inside the leap overs lifts MI above RCB on NRR", () => {
    const leap = oversToLeapPbks(206)
    expect(leap).not.toBeNull()
    expect(leap!).toBeGreaterThan(8)
    expect(leap!).toBeLessThan(20)
    const inside = projectTable({ miRuns: 206, miOvers: Math.max(0.1, leap! - 0.25), miWon: true })
    const outside = projectTable({ miRuns: 206, miOvers: Math.min(20, leap! + 0.25), miWon: true })
    const miIn = rowOf(inside, "MI")!
    const rcbIn = rowOf(inside, "RCB")!
    const miOut = rowOf(outside, "MI")!
    const rcbOut = rowOf(outside, "RCB")!
    expect(miIn.points).toBe(16)
    expect(rcbIn.points).toBe(16)
    expect(miIn.nrr).toBeGreaterThan(rcbIn.nrr)
    expect(miOut.nrr).toBeLessThan(rcbOut.nrr)
  })
})

describe("stakes line and fantasy", () => {
  it("builds a non-empty line at start, middle, and end", () => {
    expect(stakesLine(snapshotAt(-1)).length).toBeGreaterThan(20)
    expect(stakesLine(snapshotAt(20)).length).toBeGreaterThan(20)
    expect(stakesLine(snapshotAt(CHASE_BALLS.length - 1))).toMatch(/Final|playoff/i)
  })

  it("scores a saved card from balls only", () => {
    const lines = fantasyFrom(
      {
        ids: ["rickelton", "sky", "hardik", "chahar", "jaiswal", "parag", "archer", "burger", "jurel", "dhir", "tilak"],
        captain: "hardik",
        vice: "sky",
      },
      CHASE_BALLS,
    )
    expect(lines).toHaveLength(11)
    expect(fantasyTotal(lines)).toBeGreaterThan(40)
  })
})
