import { isStepCount, ToolLoopAgent, tool } from "ai"
import { z } from "zod"
import { hasAiKey, withAgentModel } from "@/lib/ai/model"
import { findGaps } from "@/lib/plan/gaps"
import { describeRule, parsePlan } from "@/lib/plan/parse"
import { planReply } from "@/lib/plan/reply"
import { BRANCH_LABEL, DEMO_PLAN_TEXT, type Plan, type TossBranch } from "@/lib/plan/schema"
import { TOSS, announcedXi } from "@/lib/plan/toss"
import { playerById } from "@/lib/coach/squad"

const instructions = `You are the Pitchside planner at the toss of MI vs RR, 24 May 2026.
You turn plain language into rules and point out gaps. You never pick an XI and you never simulate the toss.
Every number or named rule you mention must come from a tool in this turn.
Stay under 80 words.`

function planFrom(body: { text?: string; rules?: Plan["rules"] }): Plan {
  if (body.rules && Array.isArray(body.rules) && body.rules.length) {
    return { text: String(body.text ?? ""), rules: body.rules }
  }
  return parsePlan(String(body.text ?? ""))
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const question = String(body.question ?? "").slice(0, 400)
  const branch = (body.branch === "mi_bat" ? "mi_bat" : "mi_chase") as TossBranch
  const plan = planFrom(body.plan ?? {})
  const fromCard = planReply(question, plan, branch)

  if (!hasAiKey() || !question.trim()) {
    return Response.json({ reply: fromCard, source: "card", plan })
  }

  try {
    const result = await withAgentModel(async (model) => {
      const agent = new ToolLoopAgent({
        model,
        instructions,
        maxRetries: 0,
        stopWhen: isStepCount(4),
        tools: {
          readPlan: tool({
            description: "Read the current plan rules and gap list.",
            inputSchema: z.object({}),
            execute: async () => ({
              text: plan.text,
              rules: plan.rules.map((rule) => ({ id: rule.id, kind: rule.kind, text: describeRule(rule) })),
              gaps: findGaps(plan).map((gap) => gap.text),
              demo: DEMO_PLAN_TEXT,
            }),
          }),
          readToss: tool({
            description: "Read the real toss result for this replay.",
            inputSchema: z.object({}),
            execute: async () => ({
              line: TOSS.line,
              branch: TOSS.branch,
              label: BRANCH_LABEL[TOSS.branch],
              announcedCount: announcedXi().length,
            }),
          }),
          readPlayer: tool({
            description: "Look up one squad player by id.",
            inputSchema: z.object({ id: z.string() }),
            execute: async ({ id }) => {
              const player = playerById(id)
              if (!player) return { found: false }
              return { found: true, id: player.id, name: player.name, side: player.side, call: player.call, role: player.role }
            },
          }),
        },
      })
      return agent.generate({
        prompt: `Question: ${question}\nBranch focus: ${branch}\nDraft you may shorten but must not contradict: ${fromCard}`,
      })
    })
    const reply = result.text.trim()
    return Response.json({ reply: reply || fromCard, source: reply ? "planner" : "card", plan })
  } catch {
    return Response.json({ reply: fromCard, source: "card", plan })
  }
}
