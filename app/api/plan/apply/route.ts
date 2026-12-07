import { applyPlan } from "@/lib/plan/apply"
import { findGaps } from "@/lib/plan/gaps"
import { parsePlan } from "@/lib/plan/parse"
import type { DraftTeam, Plan, TossBranch } from "@/lib/plan/schema"
import { seededTeams } from "@/lib/plan/teams"
import { TOSS, announcedXi } from "@/lib/plan/toss"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const plan: Plan =
    body.plan?.rules && Array.isArray(body.plan.rules)
      ? { text: String(body.plan.text ?? ""), rules: body.plan.rules }
      : parsePlan(String(body.text ?? body.plan?.text ?? ""))

  const gaps = findGaps(plan)
  if (gaps.length > 0) {
    return Response.json({ ok: false, gaps, message: gaps[0]?.text ?? "The plan still has gaps." }, { status: 400 })
  }

  const teams: DraftTeam[] = Array.isArray(body.teams) && body.teams.length ? body.teams : seededTeams
  const branch = (body.branch === "mi_bat" || body.branch === "mi_chase" ? body.branch : TOSS.branch) as TossBranch
  const result = applyPlan(plan, teams, branch, announcedXi(), new Date().toISOString())

  return Response.json({
    ok: true,
    toss: TOSS,
    ...result,
  })
}
