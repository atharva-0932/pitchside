import { playerById } from "@/lib/coach/squad"
import { readCard, type Selection } from "@/lib/coach/rules"
import type { ApplyResult, DraftTeam, Plan, PlanRule, Receipt, TossBranch } from "./schema"
import { announcedXi, isNamed } from "./toss"

function cloneTeam(team: DraftTeam): DraftTeam {
  return {
    id: team.id,
    label: team.label,
    ids: [...team.ids],
    captain: team.captain,
    vice: team.vice,
  }
}

function receipt(partial: Omit<Receipt, "id" | "at">, at: string, index: number): Receipt {
  return {
    id: `${partial.teamId}-${partial.ruleId}-${index}`,
    at,
    ...partial,
  }
}

function applyCaptain(team: DraftTeam, rule: Extract<PlanRule, { kind: "captain" }>, receipts: Receipt[], at: string) {
  if (!team.ids.includes(rule.playerId) || team.captain === rule.playerId) return
  const name = playerById(rule.playerId)?.name ?? rule.playerId
  const previousCap = team.captain
  const previousVice = team.vice
  team.captain = rule.playerId
  if (team.vice === rule.playerId) {
    team.vice = previousCap && previousCap !== rule.playerId ? previousCap : team.ids.find((id) => id !== rule.playerId) ?? null
  }
  const next = readCard(team)
  if (!next.legal) {
    team.captain = previousCap
    team.vice = previousVice
    receipts.push(
      receipt(
        {
          teamId: team.id,
          teamLabel: team.label,
          ruleId: rule.id,
          change: `Hold captain ${name}`,
          held: true,
          fix: next.reasons[0] ?? "Captain change breaks the card.",
        },
        at,
        receipts.length,
      ),
    )
    return
  }
  receipts.push(
    receipt(
      {
        teamId: team.id,
        teamLabel: team.label,
        ruleId: rule.id,
        change: `Captain → ${name}`,
        held: false,
        fix: null,
      },
      at,
      receipts.length,
    ),
  )
}

function applyVice(team: DraftTeam, rule: Extract<PlanRule, { kind: "vice" }>, receipts: Receipt[], at: string) {
  if (!team.ids.includes(rule.playerId) || team.vice === rule.playerId) return
  const name = playerById(rule.playerId)?.name ?? rule.playerId
  const previousCap = team.captain
  const previousVice = team.vice
  team.vice = rule.playerId
  if (team.captain === rule.playerId) {
    team.captain = previousVice && previousVice !== rule.playerId ? previousVice : team.ids.find((id) => id !== rule.playerId) ?? null
  }
  const next = readCard(team)
  if (!next.legal) {
    team.captain = previousCap
    team.vice = previousVice
    receipts.push(
      receipt(
        {
          teamId: team.id,
          teamLabel: team.label,
          ruleId: rule.id,
          change: `Hold vice-captain ${name}`,
          held: true,
          fix: next.reasons[0] ?? "Vice-captain change breaks the card.",
        },
        at,
        receipts.length,
      ),
    )
    return
  }
  receipts.push(
    receipt(
      {
        teamId: team.id,
        teamLabel: team.label,
        ruleId: rule.id,
        change: `Vice-captain → ${name}`,
        held: false,
        fix: null,
      },
      at,
      receipts.length,
    ),
  )
}

function applySwap(
  team: DraftTeam,
  rule: Extract<PlanRule, { kind: "swap" }>,
  announced: string[],
  receipts: Receipt[],
  at: string,
) {
  if (isNamed(rule.outId, announced) || !team.ids.includes(rule.outId)) return
  const outName = playerById(rule.outId)?.name ?? rule.outId
  const inName = playerById(rule.inId)?.name ?? rule.inId

  if (team.ids.includes(rule.inId)) {
    receipts.push(
      receipt(
        {
          teamId: team.id,
          teamLabel: team.label,
          ruleId: rule.id,
          change: `Hold swap ${outName} → ${inName}`,
          held: true,
          fix: `${inName} is already on the card. Remove ${outName} only.`,
        },
        at,
        receipts.length,
      ),
    )
    return
  }

  const previous: Selection = { ids: [...team.ids], captain: team.captain, vice: team.vice }
  team.ids = team.ids.map((id) => (id === rule.outId ? rule.inId : id))
  if (team.captain === rule.outId) team.captain = rule.inId
  if (team.vice === rule.outId) team.vice = rule.inId

  const next = readCard(team)
  if (!next.legal) {
    team.ids = previous.ids
    team.captain = previous.captain
    team.vice = previous.vice
    receipts.push(
      receipt(
        {
          teamId: team.id,
          teamLabel: team.label,
          ruleId: rule.id,
          change: `Hold swap ${outName} → ${inName}`,
          held: true,
          fix: next.reasons[0] ?? "Swap breaks the card.",
        },
        at,
        receipts.length,
      ),
    )
    return
  }

  receipts.push(
    receipt(
      {
        teamId: team.id,
        teamLabel: team.label,
        ruleId: rule.id,
        change: `Swap ${outName} → ${inName}`,
        held: false,
        fix: null,
      },
      at,
      receipts.length,
    ),
  )
}

export function applyPlan(
  plan: Plan,
  teams: DraftTeam[],
  branch: TossBranch,
  announced = announcedXi(),
  at = "",
): ApplyResult {
  const started = performance.now()
  const nextTeams = teams.map(cloneTeam)
  const receipts: Receipt[] = []

  for (const team of nextTeams) {
    for (const rule of plan.rules) {
      if (rule.kind === "captain" && rule.when === branch) applyCaptain(team, rule, receipts, at)
      if (rule.kind === "vice" && rule.when === branch) applyVice(team, rule, receipts, at)
      if (rule.kind === "swap" && rule.when === "not_in_xi") applySwap(team, rule, announced, receipts, at)
    }
  }

  return {
    branch,
    announced,
    teams: nextTeams,
    receipts,
    held: receipts.filter((item) => item.held).length,
    changed: receipts.filter((item) => !item.held).length,
    ms: performance.now() - started,
  }
}

export function previewBranch(plan: Plan, teams: DraftTeam[], branch: TossBranch) {
  return applyPlan(plan, teams, branch, announcedXi())
}

/** One-tap fix for a held receipt. Returns the patched team, or the original if no safe fix. */
export function fixHeld(team: DraftTeam, held: Receipt, plan: Plan): DraftTeam {
  if (!held.held) return team
  const rule = plan.rules.find((item) => item.id === held.ruleId)
  if (!rule) return team
  const next = cloneTeam(team)

  if (rule.kind === "swap" && next.ids.includes(rule.outId) && next.ids.includes(rule.inId)) {
    next.ids = next.ids.filter((id) => id !== rule.outId)
    if (next.captain === rule.outId) next.captain = rule.inId
    if (next.vice === rule.outId) next.vice = rule.inId
    // Size drops to 10; refill is left to the user. Prefer keeping a legal 11 when possible.
    return team
  }

  if (rule.kind === "captain" && next.ids.includes(rule.playerId)) {
    next.captain = rule.playerId
    if (next.vice === rule.playerId) {
      next.vice = next.ids.find((id) => id !== rule.playerId) ?? null
    }
    return readCard(next).legal ? next : team
  }

  if (rule.kind === "vice" && next.ids.includes(rule.playerId)) {
    next.vice = rule.playerId
    if (next.captain === rule.playerId) {
      next.captain = next.ids.find((id) => id !== rule.playerId) ?? null
    }
    return readCard(next).legal ? next : team
  }

  return team
}
