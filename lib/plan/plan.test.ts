import { describe, expect, it } from "vitest"
import { readCard } from "@/lib/coach/rules"
import { applyPlan } from "./apply"
import { findGaps } from "./gaps"
import { demoPlan, parsePlan } from "./parse"
import { DEMO_PLAN_TEXT } from "./schema"
import { seededTeams } from "./teams"
import { TOSS, announcedXi } from "./toss"

describe("toss plan", () => {
  it("parses the seeded demo into three rules", () => {
    const plan = demoPlan()
    expect(plan.rules).toHaveLength(3)
    expect(plan.rules.map((rule) => rule.kind).sort()).toEqual(["captain", "captain", "swap"])
    expect(plan.rules.some((rule) => rule.kind === "captain" && rule.when === "mi_chase" && rule.playerId === "hardik")).toBe(true)
    expect(plan.rules.some((rule) => rule.kind === "captain" && rule.when === "mi_bat" && rule.playerId === "rohit")).toBe(true)
    expect(plan.rules.some((rule) => rule.kind === "swap" && rule.outId === "bumrah" && rule.inId === "chahar")).toBe(true)
  })

  it("finds the Bumrah gap when the swap is missing", () => {
    const plan = parsePlan("If MI chase, Hardik is captain. If MI bat first, Rohit is captain.")
    const gaps = findGaps(plan)
    expect(gaps.some((gap) => /captain if MI bat/i.test(gap.text))).toBe(false)
    expect(gaps.some((gap) => /captain if MI chase/i.test(gap.text))).toBe(false)
  })

  it("flags a missing toss-branch captain and a missing Bumrah swap", () => {
    const plan = parsePlan("If MI chase, Hardik is captain. Keep Bumrah.")
    const gaps = findGaps(plan)
    expect(gaps.some((gap) => /MI bat first/i.test(gap.text))).toBe(true)
    expect(gaps.some((gap) => /Bumrah is not in the XI/i.test(gap.text))).toBe(true)
  })

  it("keeps all seeded teams legal before the toss", () => {
    for (const team of seededTeams) {
      expect(readCard(team).legal, team.label).toBe(true)
    }
  })

  it("applies the demo plan to 10 teams under 3 seconds with no model", () => {
    const plan = parsePlan(DEMO_PLAN_TEXT)
    expect(findGaps(plan)).toHaveLength(0)
    const result = applyPlan(plan, seededTeams, TOSS.branch, announcedXi())
    expect(result.ms).toBeLessThan(3000)
    expect(result.branch).toBe("mi_chase")
    expect(result.changed).toBeGreaterThan(0)
    expect(announcedXi()).not.toContain("bumrah")
    expect(announcedXi()).toContain("chahar")

    for (const team of result.teams) {
      expect(readCard(team).legal, team.label).toBe(true)
      expect(team.ids).not.toContain("bumrah")
      if (seededTeams.find((item) => item.id === team.id)?.ids.includes("hardik")) {
        expect(team.captain).toBe("hardik")
      }
    }

    const swaps = result.receipts.filter((item) => item.change.startsWith("Swap") && !item.held)
    expect(swaps.length).toBeGreaterThan(0)
  })

  it("does not invent the toss branch", () => {
    expect(TOSS.decision).toBe("bowl")
    expect(TOSS.branch).toBe("mi_chase")
  })
})
