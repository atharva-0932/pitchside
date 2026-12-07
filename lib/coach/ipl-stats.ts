// Career IPL figures for the coach hover card.
// Numbers are taken from published ball-by-ball career tables
// (fantasy-cricket.com franchise records for the 2026 squads;
// Vaibhav Sooryavanshi from the RR / Times of India career pages).
// These are career totals, not this match's scorecard. Demo credits stay separate.

export type IplCareer = {
  matches: number
  runs: number | null
  batAvg: number | null
  sr: number | null
  hs: number | null
  wickets: number | null
  economy: number | null
}

export const iplCareer: Record<string, IplCareer> = {
  rickelton: { matches: 26, runs: 836, batAvg: 34.83, sr: 168.2, hs: 123, wickets: null, economy: null },
  dhir: { matches: 37, runs: 710, batAvg: 27.31, sr: 164.0, hs: 62, wickets: 0, economy: null },
  sky: { matches: 179, runs: 4581, batAvg: 33.68, sr: 148.6, hs: 103, wickets: 0, economy: null },
  tilak: { matches: 68, runs: 1858, batAvg: 35.73, sr: 144.7, hs: 101, wickets: 0, economy: null },
  hardik: { matches: 162, runs: 2955, batAvg: 27.88, sr: 146.3, hs: 91, wickets: 82, economy: 9.36 },
  jacks: { matches: 28, runs: 602, batAvg: 27.36, sr: 158.8, hs: 100, wickets: 10, economy: 9.86 },
  bosch: { matches: 9, runs: 97, batAvg: 32.33, sr: 154.0, hs: 32, wickets: 13, economy: 9.2 },
  chahar: { matches: 103, runs: 142, batAvg: 14.2, sr: 137.9, hs: 39, wickets: 96, economy: 8.3 },
  shardul: { matches: 114, runs: 349, batAvg: 11.63, sr: 132.7, hs: 68, wickets: 119, economy: 9.57 },
  ghazanfar: { matches: 11, runs: 2, batAvg: null, sr: 66.7, hs: 2, wickets: 15, economy: 10.02 },
  raghu: { matches: 6, runs: null, batAvg: null, sr: null, hs: null, wickets: 1, economy: 8.67 },
  rohit: { matches: 281, runs: 7329, batAvg: 29.79, sr: 132.9, hs: 109, wickets: 15, economy: 8.02 },
  boult: { matches: 124, runs: 93, batAvg: 9.3, sr: 109.4, hs: 17, wickets: 145, economy: 8.49 },
  bumrah: { matches: 158, runs: 75, batAvg: 9.38, sr: 87.2, hs: 16, wickets: 187, economy: 7.34 },
  jaiswal: { matches: 82, runs: 2593, batAvg: 33.68, sr: 152.8, hs: 124, wickets: 0, economy: null },
  vaibhav: { matches: 23, runs: 1028, batAvg: 44.7, sr: 228.95, hs: 103, wickets: 0, economy: null },
  jurel: { matches: 57, runs: 1195, batAvg: 31.45, sr: 154.2, hs: 81, wickets: null, economy: null },
  parag: { matches: 97, runs: 1875, batAvg: 25.68, sr: 144.2, hs: 95, wickets: 9, economy: 9.69 },
  ferreira: { matches: 18, runs: 326, batAvg: 27.17, sr: 170.7, hs: 69, wickets: 1, economy: 13.67 },
  dubey: { matches: 20, runs: 220, batAvg: 22.0, sr: 153.9, hs: 34, wickets: null, economy: null },
  shanaka: { matches: 10, runs: 89, batAvg: 12.71, sr: 123.6, hs: 29, wickets: 1, economy: 10.0 },
  archer: { matches: 68, runs: 326, batAvg: 13.04, sr: 144.9, hs: 32, wickets: 84, economy: 8.22 },
  burger: { matches: 18, runs: 14, batAvg: 14.0, sr: 155.6, hs: 10, wickets: 21, economy: 9.67 },
  punja: { matches: 8, runs: null, batAvg: null, sr: null, hs: null, wickets: 9, economy: 9.3 },
  brijesh: { matches: 13, runs: 2, batAvg: null, sr: 50.0, hs: 1, wickets: 14, economy: 9.89 },
  jadeja: { matches: 267, runs: 3526, batAvg: 29.14, sr: 130.6, hs: 77, wickets: 180, economy: 7.71 },
}

export function careerFor(id: string) {
  return iplCareer[id] ?? null
}

export function formatStat(value: number | null | undefined, digits = 0) {
  if (value == null) return "-"
  if (digits > 0) return value.toFixed(digits)
  const whole = Math.round(value)
  return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}
