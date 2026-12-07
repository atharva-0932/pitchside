// Named squad for the 24 May 2026 replay, from the published sheet.
// Roles and the toss call are from that sheet. Demo credits are a scale in
// this file, not official prices, and this match's score is not on the card.

export type Side = "MI" | "RR"
export type Role = "WK" | "BAT" | "AR" | "BOWL"
export type Call = "playing" | "impact" | "rested"

export type Player = {
  id: string
  name: string
  side: Side
  role: Role
  call: Call
  overseas: boolean
  note: string
  aka?: string[]
}

const ROLE_CREDITS = { WK: 8.5, BAT: 8, AR: 9, BOWL: 7.5 } as const
const CALL_CREDITS = { playing: 1, impact: 0.5, rested: 0 } as const

export const squad: Player[] = [
  { id: "rickelton", name: "Ryan Rickelton", side: "MI", role: "WK", call: "playing", overseas: true, note: "Named wicketkeeper." },
  { id: "dhir", name: "Naman Dhir", side: "MI", role: "BAT", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "sky", name: "Suryakumar Yadav", side: "MI", role: "BAT", call: "playing", overseas: false, note: "Named in the XI.", aka: ["sky"] },
  { id: "tilak", name: "Tilak Varma", side: "MI", role: "BAT", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "hardik", name: "Hardik Pandya", side: "MI", role: "AR", call: "playing", overseas: false, note: "Named captain. Won the toss and bowled." },
  { id: "jacks", name: "Will Jacks", side: "MI", role: "AR", call: "playing", overseas: true, note: "Named batting all-rounder." },
  { id: "bosch", name: "Corbin Bosch", side: "MI", role: "AR", call: "playing", overseas: true, note: "Named bowling all-rounder." },
  { id: "chahar", name: "Deepak Chahar", side: "MI", role: "BOWL", call: "playing", overseas: false, note: "In for the rested bowler." },
  { id: "shardul", name: "Shardul Thakur", side: "MI", role: "AR", call: "playing", overseas: false, note: "Named bowling all-rounder." },
  { id: "ghazanfar", name: "AM Ghazanfar", side: "MI", role: "BOWL", call: "playing", overseas: true, note: "Named in the XI." },
  { id: "raghu", name: "Raghu Sharma", side: "MI", role: "BOWL", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "rohit", name: "Rohit Sharma", side: "MI", role: "BAT", call: "impact", overseas: false, note: "Impact option. Not in the named XI." },
  { id: "boult", name: "Trent Boult", side: "MI", role: "BOWL", call: "impact", overseas: true, note: "Impact option." },
  { id: "bumrah", name: "Jasprit Bumrah", side: "MI", role: "BOWL", call: "rested", overseas: false, note: "Rested. Hardik said Deepak is in." },
  { id: "jaiswal", name: "Yashasvi Jaiswal", side: "RR", role: "BAT", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "vaibhav", name: "Vaibhav Sooryavanshi", side: "RR", role: "BAT", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "jurel", name: "Dhruv Jurel", side: "RR", role: "WK", call: "playing", overseas: false, note: "Named wicketkeeper." },
  { id: "parag", name: "Riyan Parag", side: "RR", role: "AR", call: "playing", overseas: false, note: "Named captain." },
  { id: "ferreira", name: "Donovan Ferreira", side: "RR", role: "WK", call: "playing", overseas: true, note: "Named wicketkeeper." },
  { id: "dubey", name: "Shubham Dubey", side: "RR", role: "BAT", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "shanaka", name: "Dasun Shanaka", side: "RR", role: "AR", call: "playing", overseas: true, note: "Named batting all-rounder." },
  { id: "archer", name: "Jofra Archer", side: "RR", role: "BOWL", call: "playing", overseas: true, note: "Named in the XI." },
  { id: "burger", name: "Nandre Burger", side: "RR", role: "BOWL", call: "playing", overseas: true, note: "Named in the XI." },
  { id: "punja", name: "Yash Raj Punja", side: "RR", role: "BOWL", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "brijesh", name: "Brijesh Sharma", side: "RR", role: "BOWL", call: "playing", overseas: false, note: "Named in the XI." },
  { id: "jadeja", name: "Ravindra Jadeja", side: "RR", role: "AR", call: "impact", overseas: false, note: "Impact option. Not in the named XI." },
]

export function playerById(id: string) {
  return squad.find((player) => player.id === id)
}

export function credits(player: Player) {
  return ROLE_CREDITS[player.role] + CALL_CREDITS[player.call]
}

export function formatCredits(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export const roleLabel = { WK: "Keeper", BAT: "Batter", AR: "All-round", BOWL: "Bowler" } as const
export const callLabel = { playing: "Playing", impact: "Impact", rested: "Rested" } as const
