import { playerById } from "@/lib/coach/squad"
import { findGaps } from "./gaps"
import { describeRule, parsePlan } from "./parse"
import { BRANCH_LABEL, type Plan, type TossBranch } from "./schema"
import { TOSS } from "./toss"

export function planReply(question: string, plan: Plan, branch: TossBranch = "mi_chase") {
  const asked = question.toLowerCase()
  const parsed = plan.rules.length ? plan : parsePlan(plan.text || question)

  if (/\bpick\b|\bbuild my\b|\bmake my\b|\block\b/.test(asked)) {
    return "I turn sentences into rules and find gaps. I do not pick the side or press simulate."
  }

  if (/gap|missing|still open|what have i/.test(asked)) {
    const gaps = findGaps(parsed)
    if (gaps.length === 0) return "No gaps on this plan. Both toss branches have a captain, and missing-XI swaps are covered."
    return gaps.map((gap) => gap.text).join(" ")
  }

  if (/toss|who won|bowl|chase/.test(asked) && !/if mi/.test(asked)) {
    return `${TOSS.line} The live branch is ${BRANCH_LABEL[TOSS.branch]}.`
  }

  if (/preview|mi bat|mi chase|what happens/.test(asked)) {
    const rules = parsed.rules.filter((rule) => rule.kind === "swap" || rule.when === branch)
    if (rules.length === 0) return `No rules fire for ${BRANCH_LABEL[branch]} yet.`
    return `For ${BRANCH_LABEL[branch]}: ${rules.map(describeRule).join(" ")}`
  }

  if (/demo|seed|example/.test(asked)) {
    return "Seeded plan: If MI chase, Hardik is captain. If MI bat first, Rohit is captain. Swap Bumrah for Deepak Chahar if Bumrah is not in the XI."
  }

  if (parsed.rules.length) {
    return `I read ${parsed.rules.length} rules. ${parsed.rules.map(describeRule).join(" ")} Ask about gaps or the toss branch if you want a check.`
  }

  const player = ["hardik", "rohit", "bumrah", "chahar"]
    .map((id) => playerById(id))
    .find((item) => item && asked.includes(item.name.split(" ").at(-1)!.toLowerCase()))
  if (player) {
    return `${player.name} can sit on a rule as captain, vice-captain, or a swap. I do not choose the card for you.`
  }

  return "Write if MI bat or chase, name the captain, and cover anyone who might miss the XI. I only explain the plan."
}
