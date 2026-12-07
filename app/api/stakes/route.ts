import { generateText, isStepCount, tool } from "ai"
import { z } from "zod"
import { hasAiKey, withAgentModel } from "@/lib/ai/model"
import { scenarioFacts, stakesLine } from "@/lib/stakes/line"
import { formatNrr, finalScenario, projectTable, rowOf, tableBefore } from "@/lib/stakes/nrr"
import { CHASE_BALLS, openingLine, snapshotAt } from "@/lib/stakes/replay"
import { stakesReply } from "@/lib/stakes/reply"
import { oversDecimal, TARGET } from "@/lib/stakes/table"

const instructions = `You are the Pitchside stakes narrator for MI vs RR, 24 May 2026.
Explain what the chase means for the points table and NRR.
Every number must come from a tool in this turn. Do not invent scores, NRR, or fantasy points.
You never pick an XI. Stay under 90 words.`

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const question = String(body.question ?? "").slice(0, 400)
  const ballIndex = Number.isFinite(body.ballIndex) ? Number(body.ballIndex) : -1
  const whatIfRuns = Number(body.whatIf?.miRuns ?? 206)
  const whatIfOvers = Number(body.whatIf?.miOvers ?? 18.2)
  const snap = snapshotAt(ballIndex)
  const fromCard = stakesReply(question, ballIndex)

  if (!question.trim()) {
    return Response.json({ reply: fromCard, source: "card" })
  }

  if (!hasAiKey()) {
    return Response.json({
      reply: "Gemini is not configured. Add GOOGLE_GENERATIVE_AI_API_KEY to .env.local.",
      source: "error",
    })
  }

  try {
    const result = await withAgentModel(async (model) =>
      generateText({
        model,
        maxRetries: 0,
        stopWhen: isStepCount(4),
        system: instructions,
        prompt: [
          `User question: ${question}`,
          `Current ball index: ${ballIndex}`,
          `Current stakes line: ${stakesLine(snap)}`,
          "Use tools for table, chase, or what-if numbers. Answer directly.",
        ].join("\n"),
        tools: {
          readOpening: tool({
            description: "Read the opening stakes sentence before the chase.",
            inputSchema: z.object({}),
            execute: async () => ({ line: openingLine(), target: TARGET }),
          }),
          readChase: tool({
            description: "Read the chase snapshot at the current or named ball index.",
            inputSchema: z.object({ index: z.number().optional() }),
            execute: async ({ index }) => {
              const at = snapshotAt(index ?? ballIndex)
              return {
                index: at.index,
                score: `${at.runs}/${at.wickets}`,
                overs: at.oversLabel,
                need: at.need,
                ballsLeft: at.ballsLeft,
                requiredRate: Number(at.requiredRate.toFixed(2)),
                done: at.done,
                won: at.won,
                line: stakesLine(at),
                totalBalls: CHASE_BALLS.length,
              }
            },
          }),
          readTable: tool({
            description: "Read the points table before the match and after the projected/real finish.",
            inputSchema: z.object({}),
            execute: async () => {
              const before = tableBefore().map((row) => ({
                id: row.id,
                points: row.points,
                nrr: formatNrr(row.nrr),
                position: row.position,
              }))
              const after = projectTable(finalScenario()).map((row) => ({
                id: row.id,
                points: row.points,
                nrr: formatNrr(row.nrr),
                position: row.position,
              }))
              const finish = projectTable(finalScenario())
              const mi = rowOf(finish, "MI")
              const rr = rowOf(finish, "RR")
              return {
                before,
                after,
                miAfter: mi ? { position: mi.position, points: mi.points, nrr: formatNrr(mi.nrr) } : null,
                rrAfter: rr ? { position: rr.position, points: rr.points, nrr: formatNrr(rr.nrr) } : null,
              }
            },
          }),
          readWhatIf: tool({
            description: "Project the table for a what-if chase finish. Overs may use cricket notation like 18.2.",
            inputSchema: z.object({
              miRuns: z.number().optional(),
              miOvers: z.number().optional(),
            }),
            execute: async ({ miRuns, miOvers }) => {
              const runs = miRuns ?? whatIfRuns
              const overs = oversDecimal(miOvers ?? whatIfOvers)
              const facts = scenarioFacts(runs, overs, runs > TARGET.firstInnings.runs)
              return {
                ...facts,
                mi: facts.mi
                  ? { id: facts.mi.id, position: facts.mi.position, points: facts.mi.points, nrr: formatNrr(facts.mi.nrr) }
                  : null,
                rr: facts.rr
                  ? { id: facts.rr.id, position: facts.rr.position, points: facts.rr.points, nrr: formatNrr(facts.rr.nrr) }
                  : null,
                pbks: facts.pbks
                  ? { id: facts.pbks.id, position: facts.pbks.position, points: facts.pbks.points, nrr: formatNrr(facts.pbks.nrr) }
                  : null,
              }
            },
          }),
        },
      }),
    )

    const reply = result.text.trim()
    return Response.json({ reply: reply || fromCard, source: reply ? "stakes" : "card" })
  } catch {
    return Response.json({ reply: fromCard, source: "card" })
  }
}
