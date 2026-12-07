import { credits, playerById, type Player, type Role, type Side } from "./squad"

export const LIMITS = {
  size: 11,
  credits: 100,
  side: 7,
  overseas: 4,
  role: { WK: [1, 4], BAT: [3, 6], AR: [1, 4], BOWL: [3, 6] } as Record<Role, [number, number]>,
}

export type Selection = {
  ids: string[]
  captain: string | null
  vice: string | null
}

export type Card = {
  players: Player[]
  spent: number
  left: number
  byRole: Record<Role, number>
  bySide: Record<Side, number>
  overseas: number
  reasons: string[]
  open: string[]
  legal: boolean
}

const emptyRole = (): Record<Role, number> => ({ WK: 0, BAT: 0, AR: 0, BOWL: 0 })

export function playersFrom(ids: string[]) {
  return ids.map((id) => playerById(id)).filter((player): player is Player => Boolean(player))
}

export function readCard(selection: Selection): Card {
  const players = playersFrom(selection.ids)
  const spent = players.reduce((sum, player) => sum + credits(player), 0)
  const byRole = emptyRole()
  const bySide: Record<Side, number> = { MI: 0, RR: 0 }
  let overseas = 0
  for (const player of players) {
    byRole[player.role] += 1
    bySide[player.side] += 1
    if (player.overseas) overseas += 1
  }

  const reasons: string[] = []
  if (spent > LIMITS.credits) reasons.push(`${spent} demo credits is over the 100 on the card.`)
  if (bySide.MI > LIMITS.side) reasons.push("More than seven from Mumbai.")
  if (bySide.RR > LIMITS.side) reasons.push("More than seven from Rajasthan.")
  if (overseas > LIMITS.overseas) reasons.push("More than four overseas.")
  for (const role of Object.keys(LIMITS.role) as Role[]) {
    const [, max] = LIMITS.role[role]
    if (byRole[role] > max) reasons.push(`Too many ${roleLabel(role)}.`)
  }
  if (players.length === LIMITS.size) {
    for (const role of Object.keys(LIMITS.role) as Role[]) {
      const [min] = LIMITS.role[role]
      if (byRole[role] < min) reasons.push(`Need at least ${min} ${roleLabel(role)}.`)
    }
    if (!selection.captain || !selection.vice) reasons.push("Captain and vice-captain are both required.")
    else if (selection.captain === selection.vice) reasons.push("Captain and vice-captain have to be different.")
    else if (!players.some((player) => player.id === selection.captain) || !players.some((player) => player.id === selection.vice)) {
      reasons.push("Captain and vice-captain have to be on the card.")
    }
  }

  const open: string[] = []
  if (players.length < LIMITS.size) open.push(`${LIMITS.size - players.length} places still open.`)
  for (const role of Object.keys(LIMITS.role) as Role[]) {
    const [min] = LIMITS.role[role]
    if (byRole[role] < min) open.push(`${min - byRole[role]} more ${roleLabel(role)}.`)
  }
  if (players.length === LIMITS.size && (!selection.captain || !selection.vice || selection.captain === selection.vice)) {
    open.push("Set a captain and a different vice-captain.")
  }

  const legal = players.length === LIMITS.size && reasons.length === 0
  return { players, spent, left: LIMITS.credits - spent, byRole, bySide, overseas, reasons, open, legal }
}

export function whyNot(player: Player, ids: string[]) {
  if (player.call === "rested") return `${player.name} is rested, so the card will not take that name.`
  if (ids.includes(player.id)) return null
  const next = readCard({ ids: [...ids, player.id], captain: null, vice: null })
  return next.reasons[0] ?? null
}

function roleLabel(role: Role) {
  if (role === "WK") return "keepers"
  if (role === "BAT") return "batters"
  if (role === "AR") return "all-rounders"
  return "bowlers"
}
