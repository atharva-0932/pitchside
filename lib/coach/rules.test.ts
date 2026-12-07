import { describe, expect, it } from "vitest"
import { coachReply } from "./reply"
import { readCard, whyNot } from "./rules"
import { credits, playerById } from "./squad"

const legal = {
  ids: ["rickelton", "dhir", "sky", "hardik", "chahar", "raghu", "jurel", "jaiswal", "parag", "archer", "burger"],
  captain: "hardik",
  vice: "parag",
}

describe("demo credits", () => {
  it("prices a named keeper above an impact batter", () => {
    const keeper = playerById("rickelton")
    const impact = playerById("rohit")
    expect(keeper && credits(keeper)).toBe(9.5)
    expect(impact && credits(impact)).toBe(8.5)
  })
})

describe("the card", () => {
  it("accepts a full side inside the bands", () => {
    const card = readCard(legal)
    expect(card.spent).toBe(100)
    expect(card.legal).toBe(true)
    expect(card.reasons).toEqual([])
  })

  it("refuses a rested bowler", () => {
    const bumrah = playerById("bumrah")
    expect(bumrah && whyNot(bumrah, [])).toMatch(/rested/i)
  })

  it("refuses an eighth player from one side", () => {
    const tilak = playerById("tilak")
    const ids = ["rickelton", "dhir", "sky", "hardik", "chahar", "raghu", "shardul"]
    expect(tilak && whyNot(tilak, ids)).toMatch(/Mumbai/i)
  })

  it("refuses a fifth overseas player", () => {
    const boult = playerById("boult")
    const ids = ["rickelton", "jacks", "bosch", "ghazanfar"]
    expect(boult && whyNot(boult, ids)).toMatch(/overseas/i)
  })

  it("does not save a side whose captain and vice-captain are the same", () => {
    const card = readCard({ ...legal, vice: "hardik" })
    expect(card.legal).toBe(false)
  })
})

describe("coach", () => {
  it("compares two names and does not choose", () => {
    const reply = coachReply("Rohit or Rickelton?", { ids: [], captain: null, vice: null })
    expect(reply).toMatch(/Rohit Sharma/)
    expect(reply).toMatch(/Ryan Rickelton/)
    expect(reply).toMatch(/8\.5/)
    expect(reply).toMatch(/9\.5/)
    expect(reply.toLowerCase()).toMatch(/do not choose/)
  })

  it("refuses to pick the side", () => {
    const reply = coachReply("Pick my XI", { ids: [], captain: null, vice: null })
    expect(reply.toLowerCase()).toMatch(/do not pick/)
    expect(reply).not.toMatch(/Hardik/)
  })

  it("reads a rested name from the card", () => {
    expect(coachReply("Who is rested?", { ids: [], captain: null, vice: null })).toMatch(/Bumrah/)
  })
})
