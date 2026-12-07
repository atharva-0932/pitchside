export type SideCode = "MI" | "RR" | "PBKS" | "DC" | "GT" | "LSG" | "RCB" | "KKR" | "SRH" | "CSK"

export type TableRow = {
  id: SideCode
  name: string
  played: number
  won: number
  lost: number
  points: number
  /** Runs scored across the season so far. */
  runsFor: number
  /** Overs faced as a true decimal (balls / 6). */
  oversFor: number
  /** Runs conceded. */
  runsAgainst: number
  /** Overs bowled as a true decimal (balls / 6). */
  oversAgainst: number
}

/** Convert cricket overs notation (20.3) into a true decimal. */
export function oversDecimal(oversLabel: number) {
  const full = Math.trunc(oversLabel)
  const balls = Math.round((oversLabel - full) * 10)
  return full + balls / 6
}

/**
 * Points table entering Match 69 (hand-built for the replay).
 * RR and MI are on the playoff cut with PBKS just above RR on NRR.
 * Other sides stay fixed for this screen.
 */
export const TABLE_BEFORE: TableRow[] = [
  { id: "GT", name: "Gujarat Titans", played: 13, won: 9, lost: 4, points: 18, runsFor: 2310, oversFor: oversDecimal(248.2), runsAgainst: 2188, oversAgainst: oversDecimal(252.4) },
  { id: "RCB", name: "Royal Challengers", played: 13, won: 8, lost: 5, points: 16, runsFor: 2284, oversFor: oversDecimal(250.1), runsAgainst: 2210, oversAgainst: oversDecimal(251.3) },
  { id: "PBKS", name: "Punjab Kings", played: 13, won: 7, lost: 6, points: 14, runsFor: 2240, oversFor: oversDecimal(252.0), runsAgainst: 2218, oversAgainst: oversDecimal(250.2) },
  { id: "RR", name: "Rajasthan Royals", played: 13, won: 7, lost: 6, points: 14, runsFor: 2268, oversFor: oversDecimal(253.4), runsAgainst: 2254, oversAgainst: oversDecimal(251.1) },
  { id: "MI", name: "Mumbai Indians", played: 13, won: 7, lost: 6, points: 14, runsFor: 2231, oversFor: oversDecimal(251.5), runsAgainst: 2246, oversAgainst: oversDecimal(252.0) },
  { id: "DC", name: "Delhi Capitals", played: 13, won: 6, lost: 7, points: 12, runsFor: 2198, oversFor: oversDecimal(250.4), runsAgainst: 2230, oversAgainst: oversDecimal(249.2) },
  { id: "LSG", name: "Lucknow", played: 13, won: 6, lost: 7, points: 12, runsFor: 2180, oversFor: oversDecimal(249.3), runsAgainst: 2224, oversAgainst: oversDecimal(250.5) },
  { id: "KKR", name: "Kolkata Knight Riders", played: 13, won: 5, lost: 8, points: 10, runsFor: 2144, oversFor: oversDecimal(248.2), runsAgainst: 2210, oversAgainst: oversDecimal(247.1) },
  { id: "SRH", name: "Sunrisers", played: 13, won: 5, lost: 8, points: 10, runsFor: 2160, oversFor: oversDecimal(247.5), runsAgainst: 2240, oversAgainst: oversDecimal(248.4) },
  { id: "CSK", name: "Chennai Super Kings", played: 13, won: 4, lost: 9, points: 8, runsFor: 2098, oversFor: oversDecimal(246.1), runsAgainst: 2260, oversAgainst: oversDecimal(245.2) },
]

export const TARGET = {
  firstInnings: { side: "RR" as const, runs: 205, wickets: 8, overs: 20 },
  chase: { side: "MI" as const, runs: 175, wickets: 9, overs: 20 },
  margin: 30,
  line: "RR 205/8, MI 175/9. Rajasthan won by 30 and took the last playoff spot.",
} as const
