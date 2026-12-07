import { generateText, isStepCount, tool } from "ai"
import { z } from "zod"
import { hasAiKey, withAgentModel } from "@/lib/ai/model"
import { coachReply } from "@/lib/coach/reply"
import { readCard, type Selection } from "@/lib/coach/rules"
import { careerFor, formatStat } from "@/lib/coach/ipl-stats"
import { credits, formatCredits, playerById, squad, callLabel, roleLabel } from "@/lib/coach/squad"
import { replay } from "@/lib/match"
import { TOSS } from "@/lib/plan/toss"

const instructions = `You are the Pitchside coach for the MI vs RR replay, 24 May 2026.
Answer any question related to this match in plain cricket language.
Use readMatch for match-level context, readCard for current card state, and player tools for player details.
Do not invent live data (weather, current conditions, injuries after this replay, odds, or fantasy points).
If replay data does not contain the answer, say what is known and what is unavailable.
Never pick, lock, or save an XI for the user.
If asked to pick a side, refuse and report card gaps only when relevant.
Stay under 90 words.`

function matchFacts() {
  return {
    fixture: `${replay.home} vs ${replay.away}`,
    label: replay.label,
    matchNumber: replay.matchNumber,
    venue: replay.venue,
    date: replay.date,
    toss: {
      winner: TOSS.winner,
      decision: TOSS.decision,
      line: TOSS.line,
    },
    result: {
      score: "RR 205/8, MI 175/9",
      margin: "Rajasthan won by 30 runs",
    },
  }
}

function cardFacts(selection: Selection) {
  const card = readCard(selection)
  return {
    names: card.players.map((player) => player.name),
    spent: formatCredits(card.spent),
    left: formatCredits(card.left),
    keepers: card.byRole.WK,
    batters: card.byRole.BAT,
    allRounders: card.byRole.AR,
    bowlers: card.byRole.BOWL,
    mumbai: card.bySide.MI,
    rajasthan: card.bySide.RR,
    overseas: card.overseas,
    open: card.open,
    broken: card.reasons,
    legal: card.legal,
    captainId: selection.captain,
    viceId: selection.vice,
  }
}

function playerFacts(id: string) {
  const player = playerById(id) ?? squad.find((item) => item.name.toLowerCase() === id.toLowerCase())
  if (!player) return { found: false }
  const career = careerFor(player.id)
  return {
    found: true,
    id: player.id,
    name: player.name,
    side: player.side,
    role: roleLabel[player.role],
    call: callLabel[player.call],
    overseas: player.overseas,
    credits: formatCredits(credits(player)),
    note: player.note,
    iplCareer: career
      ? {
          matches: career.matches,
          runs: formatStat(career.runs),
          batAvg: formatStat(career.batAvg, 2),
          strikeRate: formatStat(career.sr, 1),
          highScore: formatStat(career.hs),
          wickets: formatStat(career.wickets),
          economy: formatStat(career.economy, 2),
          scope: "IPL career totals, not this match",
        }
      : null,
  }
}

function selectionFrom(value: { ids?: string[]; captain?: string | null; vice?: string | null }): Selection {
  const ids = (value.ids ?? []).filter((id) => squad.some((player) => player.id === id)).slice(0, 11)
  return { ids, captain: value.captain ?? null, vice: value.vice ?? null }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}))
  const question = String(body.question ?? "").slice(0, 400)
  const selection = selectionFrom(body.selection ?? {})
  const fromCard = coachReply(question, selection)
  const card = cardFacts(selection)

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
          `Replay context: ${JSON.stringify(matchFacts())}`,
          `Current card snapshot: ${JSON.stringify(card)}`,
          `Card ids: ${selection.ids.join(", ") || "none"}`,
          "Answer the question directly. Use tools when needed before responding.",
        ].join("\n"),
        tools: {
          readMatch: tool({
            description: "Read match-level facts for this replay: fixture, venue, date, toss, and final result.",
            inputSchema: z.object({}),
            execute: async () => matchFacts(),
          }),
          readCard: tool({
            description: "Read the user's current card: counts, demo credits, and what is still open.",
            inputSchema: z.object({}),
            execute: async () => cardFacts(selection),
          }),
          readPlayer: tool({
            description: "Read one player from the replay sheet by id or exact name.",
            inputSchema: z.object({ id: z.string() }),
            execute: async ({ id }) => playerFacts(id),
          }),
          listNamed: tool({
            description: "List players by call: playing, impact, or rested.",
            inputSchema: z.object({ call: z.enum(["playing", "impact", "rested"]) }),
            execute: async ({ call }) =>
              squad
                .filter((player) => player.call === call)
                .map((player) => ({
                  id: player.id,
                  name: player.name,
                  side: player.side,
                  role: roleLabel[player.role],
                })),
          }),
        },
      }),
    )

    const reply = result.text.trim()
    if (!reply) {
      return Response.json({ reply: fromCard, source: "card" })
    }
    return Response.json({ reply, source: "coach" })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gemini call failed"
    console.error("[coach-gemini]", message)
    return Response.json({
      reply: "I could not reach Gemini just now. Try the question again in a moment.",
      source: "error",
    })
  }
}
