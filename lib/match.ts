export const replay = {
  label: "Replay of MI vs RR, 24 May 2026",
  home: "MI",
  away: "RR",
  venue: "Wankhede Stadium",
  date: "24 May 2026",
  matchNumber: "Match 69",
  pitch:
    "Decide calmly before the toss. Pitchside handles the rush after it.",
} as const

export const moments = [
  {
    href: "/coach",
    label: "Team Coach",
    shortLabel: "Coach",
    when: "Before the toss",
    summary:
      "See the stats that matter for this match and ask why one player over another.",
    next: "Squad, stat cards, and the coach arrive with the Cricsheet numbers.",
  },
  {
    href: "/plan",
    label: "Toss Plan",
    shortLabel: "Plan",
    when: "At the toss",
    summary:
      "Write what happens if MI bat or chase. Pitchside applies it when the XIs are named.",
    next: "Rule cards, the two previews, and the toss replay arrive with the rule engine.",
  },
  {
    href: "/stakes",
    label: "Stakes",
    shortLabel: "Stakes",
    when: "During the match",
    summary:
      "See what this chase means for the points table after every ball.",
    next: "Chase replay, stakes line, fantasy points, and the spring table.",
  },
] as const

export type Moment = (typeof moments)[number]
