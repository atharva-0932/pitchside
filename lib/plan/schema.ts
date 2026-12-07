import type { Selection } from "@/lib/coach/rules"

export type TossBranch = "mi_bat" | "mi_chase"

export type PlanRule =
  | {
      id: string
      kind: "captain"
      when: TossBranch
      playerId: string
      text: string
    }
  | {
      id: string
      kind: "vice"
      when: TossBranch
      playerId: string
      text: string
    }
  | {
      id: string
      kind: "swap"
      when: "not_in_xi"
      outId: string
      inId: string
      text: string
    }

export type Plan = {
  text: string
  rules: PlanRule[]
}

export type DraftTeam = Selection & {
  id: string
  label: string
}

export type Receipt = {
  id: string
  teamId: string
  teamLabel: string
  ruleId: string
  change: string
  at: string
  held: boolean
  fix: string | null
}

export type ApplyResult = {
  branch: TossBranch
  announced: string[]
  teams: DraftTeam[]
  receipts: Receipt[]
  held: number
  changed: number
  ms: number
}

export const DEMO_PLAN_TEXT =
  "If MI chase, Hardik is captain. If MI bat first, Rohit is captain. Swap Bumrah for Deepak Chahar if Bumrah is not in the XI."

export const BRANCH_LABEL: Record<TossBranch, string> = {
  mi_bat: "MI bat first",
  mi_chase: "MI chase",
}
