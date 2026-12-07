import { squad } from "@/lib/coach/squad"
import type { TossBranch } from "./schema"

// Hardik won the toss and bowled. RR bat first. MI chase.
export const TOSS = {
  winner: "MI" as const,
  decision: "bowl" as const,
  branch: "mi_chase" as TossBranch,
  line: "Hardik won the toss and bowled. MI chase.",
}

export function announcedXi() {
  return squad.filter((player) => player.call === "playing").map((player) => player.id)
}

export function isNamed(id: string, announced = announcedXi()) {
  return announced.includes(id)
}
