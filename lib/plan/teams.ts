import type { DraftTeam } from "./schema"

// Ten seeded fantasy sides for the toss crunch. Some still carry Bumrah
// so the missing-XI swap can fire when the real sheet is named.

export const seededTeams: DraftTeam[] = [
  {
    id: "t1",
    label: "Card 1",
    ids: ["rickelton", "dhir", "sky", "hardik", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "hardik",
    vice: "parag",
  },
  {
    id: "t2",
    label: "Card 2",
    ids: ["rickelton", "rohit", "sky", "hardik", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "rohit",
    vice: "hardik",
  },
  {
    id: "t3",
    label: "Card 3",
    ids: ["rickelton", "dhir", "sky", "hardik", "bumrah", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "hardik",
    vice: "jaiswal",
  },
  {
    id: "t4",
    label: "Card 4",
    ids: ["rickelton", "tilak", "sky", "hardik", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "sky",
    vice: "hardik",
  },
  {
    id: "t5",
    label: "Card 5",
    ids: ["rickelton", "dhir", "sky", "hardik", "bumrah", "raghu", "ferreira", "jaiswal", "parag", "archer", "burger"],
    captain: "jaiswal",
    vice: "parag",
  },
  {
    id: "t6",
    label: "Card 6",
    ids: ["rickelton", "dhir", "sky", "jacks", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "parag",
    vice: "jacks",
  },
  {
    id: "t7",
    label: "Card 7",
    ids: ["rickelton", "dhir", "sky", "hardik", "chahar", "boult", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "hardik",
    vice: "sky",
  },
  {
    id: "t8",
    label: "Card 8",
    ids: ["rickelton", "rohit", "sky", "hardik", "bumrah", "raghu", "jurel", "jaiswal", "jadeja", "archer", "burger"],
    captain: "rohit",
    vice: "jadeja",
  },
  {
    id: "t9",
    label: "Card 9",
    ids: ["rickelton", "dhir", "tilak", "hardik", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
    captain: "hardik",
    vice: "tilak",
  },
  {
    id: "t10",
    label: "Card 10",
    ids: ["rickelton", "dhir", "sky", "hardik", "chahar", "raghu", "jurel", "vaibhav", "parag", "archer", "burger"],
    captain: "vaibhav",
    vice: "hardik",
  },
]
