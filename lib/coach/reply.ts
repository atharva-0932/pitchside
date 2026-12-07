import { careerFor, formatStat } from "./ipl-stats"
import { credits, formatCredits, squad, callLabel, roleLabel, type Player } from "./squad"
import { readCard, type Selection } from "./rules"

function careerLine(player: Player) {
  const career = careerFor(player.id)
  if (!career) return "No IPL career on the card yet."
  const bat =
    career.runs != null
      ? `${formatStat(career.runs)} runs, avg ${formatStat(career.batAvg, 2)}, SR ${formatStat(career.sr, 1)}, HS ${formatStat(career.hs)}`
      : null
  const bowl =
    career.wickets != null && career.wickets > 0
      ? `${formatStat(career.wickets)} wickets, econ ${formatStat(career.economy, 2)}`
      : null
  const body = [bat, bowl].filter(Boolean).join("; ")
  return `IPL career: ${career.matches} matches${body ? `, ${body}` : ""}. Not this match.`
}

function line(player: Player) {
  const where = player.overseas ? "overseas" : "India"
  return `${player.name} is ${callLabel[player.call].toLowerCase()}, ${roleLabel[player.role].toLowerCase()}, ${player.side}, ${where}, ${formatCredits(credits(player))} demo credits. ${player.note} ${careerLine(player)}`
}

export function mentioned(question: string) {
  const text = question.toLowerCase()
  return squad.filter((player) => {
    const name = player.name.toLowerCase()
    if (text.includes(name)) return true
    if (player.aka?.some((alias) => text.includes(alias))) return true
    const [first, ...rest] = name.split(" ")
    const last = rest.at(-1) ?? first
    if (last.length >= 5 && text.includes(last)) return true
    if (first.length >= 5 && text.includes(first)) return true
    return false
  })
}

export function coachReply(question: string, selection: Selection) {
  const asked = question.toLowerCase()
  if (/\bpick\b|\bchoose\b|\bbuild (my|the|an)\b|\bxi\b|\block\b/.test(asked) && mentioned(question).length < 2) {
    return "I can compare two names or read what is still open. I do not pick the side."
  }

  const names = mentioned(question)
  if (names.length >= 2) {
    return `${names.slice(0, 3).map(line).join(" ")} I do not choose between them.`
  }
  if (names.length === 1) {
    const card = readCard(selection)
    const onCard = card.players.some((player) => player.id === names[0].id)
    return `${line(names[0])} ${onCard ? "That name is already on your card." : "That name is not on your card yet."}`
  }

  if (/rest/.test(asked)) {
    const rested = squad.filter((player) => player.call === "rested")
    return rested.map(line).join(" ")
  }
  if (/impact/.test(asked)) {
    return squad.filter((player) => player.call === "impact").map((player) => `${player.name} (${player.side})`).join(", ") + ". They are impact options, not in the named XI."
  }
  if (/playing|named|who is in/.test(asked)) {
    const playing = squad.filter((player) => player.call === "playing")
    const mi = playing.filter((player) => player.side === "MI").map((player) => player.name)
    const rr = playing.filter((player) => player.side === "RR").map((player) => player.name)
    return `Named for Mumbai: ${mi.join(", ")}. Named for Rajasthan: ${rr.join(", ")}.`
  }

  const card = readCard(selection)
  const head = card.players.length
    ? `${card.players.length} names, ${formatCredits(card.spent)} of 100 demo credits, ${card.left < 0 ? "over" : formatCredits(card.left) + " left"}.`
    : "The card is empty. 100 demo credits, 11 places."
  const detail = [...card.reasons, ...card.open].join(" ")
  return `${head} ${detail}`.trim()
}
