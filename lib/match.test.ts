import { describe, expect, it } from "vitest"
import { moments, replay } from "./match"

describe("replay", () => {
  it("labels every screen as a replay of the demo match", () => {
    expect(replay.label).toBe("Replay of MI vs RR, 24 May 2026")
  })
})

describe("moments", () => {
  it("has one route for each match-day moment", () => {
    expect(moments.map((moment) => moment.href)).toEqual([
      "/coach",
      "/plan",
      "/stakes",
    ])
  })
})
