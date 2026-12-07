import { playerById } from "@/lib/coach/squad"
import type { Plan, PlanRule, TossBranch } from "./schema"

export type Gap = {
  id: string
  text: string
}

function hasCaptain(rules: PlanRule[], branch: TossBranch) {
  return rules.some((rule) => rule.kind === "captain" && rule.when === branch)
}

function swapFor(rules: PlanRule[], outId: string) {
  return rules.some((rule) => rule.kind === "swap" && rule.outId === outId)
}

export function findGaps(plan: Plan): Gap[] {
  const gaps: Gap[] = []
  const { rules, text } = plan

  if (rules.length === 0) {
    return [{ id: "empty", text: "No rules yet. Write what happens if MI bat or chase." }]
  }

  if (!hasCaptain(rules, "mi_bat")) {
    gaps.push({ id: "cap-bat", text: "You have not said who is captain if MI bat first." })
  }
  if (!hasCaptain(rules, "mi_chase")) {
    gaps.push({ id: "cap-chase", text: "You have not said who is captain if MI chase." })
  }

  for (const rule of rules) {
    if (rule.kind !== "captain" && rule.kind !== "vice") continue
    const player = playerById(rule.playerId)
    if (!player) continue
    // Impact options can still be named captain in a branch plan; the classic
    // hole is a rested name with no missing-XI swap (Bumrah on this replay).
    if (player.call === "rested" && !swapFor(rules, player.id)) {
      gaps.push({
        id: `xi-${player.id}`,
        text: `You have not said what happens if ${player.name} is not in the XI.`,
      })
    }
  }

  if (/\bbumrah\b/i.test(text) && !swapFor(rules, "bumrah")) {
    gaps.push({
      id: "xi-bumrah",
      text: "You have not said what happens if Bumrah is not in the XI.",
    })
  }

  const seen = new Set<string>()
  return gaps.filter((gap) => {
    if (seen.has(gap.id)) return false
    seen.add(gap.id)
    return true
  })
}
