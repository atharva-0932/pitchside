/** All landing copy lives here so a brand rewrite stays in one file. */

export const landing = {
  name: "PITCHSIDE",
  title: "PITCHSIDE — See the whole XI before you lock it",
  description:
    "Pitchside lays out form, this ground and the table before the toss. It explains the choice. It never builds the team.",
  nav: {
    links: [
      { label: "Reads", href: "#layers" },
      { label: "Replay", href: "#sample" },
      { label: "Stakes", href: "#numbers" },
      { label: "Walkthrough", href: "#demo" },
    ],
    cta: "Walk the replay",
  },
  hero: {
    eyebrow: "✳ REPLAY OF MI VS RR, 24 MAY 2026",
    headline: "See the whole XI *before* you lock it.",
    sub: "Pitchside lays out form, this ground and the table, so the choice is explained before the toss. It never builds the team.",
    cta1: "Walk the replay",
    cta2: "Read the sample XI",
    hintScroll: "SCROLL TO PLAY THE SHOT",
    hintScale: "MATCH 69 · WANKHEDE · 24 MAY 2026",
  },
  layers: {
    eyebrow: "01 / THREE LAYERS",
    title: "One match, three *questions* answered.",
    sub: "Every name is read on the same three layers. Switch them on and off: the batsman behind this page takes that colour, and the list below re-sorts.",
    legendIdle: "ACTIVE LAYERS",
    items: [
      {
        key: "form" as const,
        name: "Form",
        tag: "LAST FIVE GAMES",
        desc: "Recent returns, role and who is actually playing. Names in form rise. A rested bowler falls away.",
      },
      {
        key: "ground" as const,
        name: "Ground",
        tag: "THIS VENUE",
        desc: "Wankhede, the pitch and the toss. A chase here is not the same read as a bat-first afternoon.",
      },
      {
        key: "stakes" as const,
        name: "Stakes",
        tag: "THE TABLE",
        desc: "What the chase is worth, net run rate included. A dead game stays quiet. A playoff race does not.",
      },
    ],
  },
  sample: {
    eyebrow: "02 / SAMPLE REGION",
    flyover: "REPLAY · WANKHEDE · MATCH 69",
    title: "A side, read in *forty-one* seconds.",
    sub: "Mumbai Indians against Rajasthan Royals, 24 May 2026. Eight names from the replay. The order follows the layers you switched on above.",
    region: "MI VS RR · WANKHEDE",
    scoring: "READING WITH",
    none: "Switch on at least one layer to rank the names.",
    cols: ["#", "Name", "Role", "Form", "Ground", "Stakes", "Call", "Read"],
    footnote:
      "Form, ground and stakes are sample weights for this replay, 0–100, not fantasy points. The read uses 30 / 40 / 30 until you switch a layer off. Pitchside does not pick the XI.",
  },
  numbers: {
    eyebrow: "03 / IN THE FIELD",
    title: "Built for the minutes *before* the toss.",
    logosLabel: "ON THIS REPLAY",
    logos: [
      { name: "MI", style: "caps" },
      { name: "Rajasthan", style: "serif" },
      { name: "Wankhede", style: "serif" },
      { name: "MATCH 69", style: "caps" },
      { name: "24 May", style: "mono" },
      { name: "IPL", style: "mono" },
    ],
    stats: [
      { value: 3, decimals: 0, suffix: "", label: "moments on the day: before the toss, at the toss, during the chase" },
      { value: 11, decimals: 0, suffix: "", label: "players in the XI, inside the role, credit and overseas limits" },
      { value: 100, decimals: 0, suffix: "", label: "demo credits to spend before a side can be saved" },
      { value: 1, decimals: 0, suffix: "", label: "replay on this page: MI against RR, 24 May 2026" },
    ],
  },
  demo: {
    eyebrow: "04 / REQUEST A DEMO",
    title: "Read this match *this week*.",
    sub: "Tell us the moment. We will open this replay on your question and walk the ranked list with you.",
    steps: [
      "You pick the moment: the team, the toss, or the chase.",
      "The walkthrough stays on this replay, MI against RR.",
      "The screen explains the choice. It never builds the team.",
    ],
    fields: {
      name: "Full name",
      email: "Email",
      company: "Team name",
      useCase: "What are you deciding?",
      region: "Side you follow",
    },
    useCases: [
      "The team, before the toss",
      "The toss plan",
      "The chase and the table",
      "One player over another",
      "The rules of the XI",
    ],
    submit: "Request a walkthrough",
    sending: "Sending",
    successTitle: "Request received.",
    successBody:
      "Thank you. Nothing was sent on. When a walkthrough address is connected, a person will write within one business day.",
    errors: {
      name: "Please enter your name.",
      email: "Please enter a valid email.",
      company: "Please enter your team name.",
    },
    privacy: "No newsletter. We use your details only to arrange the walkthrough.",
  },
  footer: {
    note: "A match-day companion for the minutes before the toss. It explains the choice. It never builds the team.",
    columns: [
      {
        title: "Product",
        links: [
          { label: "Reads", href: "#layers" },
          { label: "Sample XI", href: "#sample" },
          { label: "On the day", href: "#numbers" },
        ],
      },
      {
        title: "Replay",
        links: [
          { label: "Team Coach", href: "/coach" },
          { label: "Toss Plan", href: "/plan" },
          { label: "Stakes", href: "/stakes" },
        ],
      },
    ],
    legal: "© 2026 Pitchside",
    coord: "18.9389° N · 72.8258° E",
  },
} as const

export type LayerKey = "form" | "ground" | "stakes"

export const layerWeights: Record<LayerKey, number> = {
  form: 0.3,
  ground: 0.4,
  stakes: 0.3,
}

export type SampleRow = {
  id: string
  place: string
  role: string
  form: number
  ground: number
  stakes: number
  call: "Playing" | "Impact" | "Rested"
  x: number
  z: number
}

/** Sample weights only. Positions sit on the same ground the map camera flies. */
export const sampleRows: SampleRow[] = [
  { id: "MI-12", place: "Hardik Pandya", role: "Captain", form: 92, ground: 94, stakes: 97, call: "Playing", x: 4.4, z: -1.6 },
  { id: "MI-07", place: "Rohit Sharma", role: "Opener", form: 98, ground: 88, stakes: 81, call: "Impact", x: 2.7, z: -0.2 },
  { id: "RR-01", place: "Sanju Samson", role: "Keeper", form: 95, ground: 83, stakes: 88, call: "Playing", x: 6.2, z: 2.4 },
  { id: "MI-93", place: "Jasprit Bumrah", role: "Death", form: 78, ground: 91, stakes: 90, call: "Rested", x: 1.2, z: -3.6 },
  { id: "RR-04", place: "Yashasvi Jaiswal", role: "Opener", form: 84, ground: 99, stakes: 70, call: "Playing", x: 0.8, z: 3.2 },
  { id: "MI-63", place: "Suryakumar Yadav", role: "Middle", form: 71, ground: 80, stakes: 99, call: "Playing", x: 5, z: -4.4 },
  { id: "RR-18", place: "Riyan Parag", role: "Middle", form: 90, ground: 86, stakes: 52, call: "Playing", x: 3.4, z: 4.4 },
  { id: "MI-09", place: "Tilak Varma", role: "Middle", form: 62, ground: 74, stakes: 94, call: "Playing", x: 7.8, z: 0.2 },
]

export type RankedRow = SampleRow & { score: number; index: number }

export function rankRows(layers: Record<LayerKey, boolean>): RankedRow[] {
  const active = (Object.keys(layerWeights) as LayerKey[]).filter((key) => layers[key])
  const total = active.reduce((sum, key) => sum + layerWeights[key], 0)
  const ranked = sampleRows.map((row, index) => {
    const score = total
      ? Math.round(active.reduce((sum, key) => sum + layerWeights[key] * row[key], 0) / total)
      : 0
    return { ...row, score, index }
  })
  ranked.sort((a, b) => b.score - a.score || a.index - b.index)
  return ranked
}
