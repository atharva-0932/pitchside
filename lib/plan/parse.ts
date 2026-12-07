import { playerById, squad, type Player } from "@/lib/coach/squad"
import { DEMO_PLAN_TEXT, type Plan, type PlanRule, type TossBranch } from "./schema"

function findPlayer(chunk: string): Player | null {
  const text = chunk.toLowerCase()
  const hit = squad.find((player) => {
    const name = player.name.toLowerCase()
    if (text.includes(name)) return true
    if (player.aka?.some((alias) => text.includes(alias))) return true
    const parts = name.split(" ")
    const last = parts.at(-1) ?? parts[0]
    if (last.length >= 5 && text.includes(last)) return true
    if (parts[0].length >= 5 && text.includes(parts[0])) return true
    return false
  })
  return hit ?? null
}

function branchOf(sentence: string): TossBranch | null {
  const text = sentence.toLowerCase()
  if (/mi bat|bat first|batting first|mi bowl first|rr chase/.test(text)) return "mi_bat"
  if (/mi chase|chase|mi bowl|bowling first|rr bat/.test(text)) return "mi_chase"
  return null
}

function ruleId(kind: string, index: number) {
  return `${kind}-${index + 1}`
}

export function parsePlan(text: string): Plan {
  const cleaned = text.replace(/\s+/g, " ").trim()
  if (!cleaned) return { text: "", rules: [] }

  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)

  const rules: PlanRule[] = []

  for (const sentence of sentences) {
    const lower = sentence.toLowerCase()
    const branch = branchOf(sentence)
    const player = findPlayer(sentence)

    if (/swap|replace/.test(lower) && /not in the xi|not in xi|not named|rested|out of the xi/.test(lower)) {
      const outMatch = lower.match(/swap\s+([^]+?)\s+for\s+/i) ?? lower.match(/replace\s+([^]+?)\s+with\s+/i)
      const inMatch = lower.match(/\sfor\s+([^]+?)\s+if/i) ?? lower.match(/\swith\s+([^]+?)\s+if/i)
      const outPlayer = outMatch ? findPlayer(outMatch[1]) : findPlayer(sentence)
      const inPlayer = inMatch ? findPlayer(inMatch[1]) : null
      if (outPlayer && inPlayer && outPlayer.id !== inPlayer.id) {
        rules.push({
          id: ruleId("swap", rules.length),
          kind: "swap",
          when: "not_in_xi",
          outId: outPlayer.id,
          inId: inPlayer.id,
          text: sentence.replace(/[.!?]+$/, ""),
        })
        continue
      }
    }

    if (branch && player && /captain|\bc\b/.test(lower) && !/vice/.test(lower)) {
      rules.push({
        id: ruleId("captain", rules.length),
        kind: "captain",
        when: branch,
        playerId: player.id,
        text: sentence.replace(/[.!?]+$/, ""),
      })
      continue
    }

    if (branch && player && /vice|vc/.test(lower)) {
      rules.push({
        id: ruleId("vice", rules.length),
        kind: "vice",
        when: branch,
        playerId: player.id,
        text: sentence.replace(/[.!?]+$/, ""),
      })
    }
  }

  return { text: cleaned, rules }
}

export function demoPlan(): Plan {
  return parsePlan(DEMO_PLAN_TEXT)
}

export function describeRule(rule: PlanRule) {
  if (rule.kind === "swap") {
    const outName = playerById(rule.outId)?.name ?? rule.outId
    const inName = playerById(rule.inId)?.name ?? rule.inId
    return `If ${outName} is not named, swap in ${inName}.`
  }
  const name = playerById(rule.playerId)?.name ?? rule.playerId
  const when = rule.when === "mi_bat" ? "MI bat first" : "MI chase"
  return rule.kind === "captain" ? `If ${when}, ${name} is captain.` : `If ${when}, ${name} is vice-captain.`
}
