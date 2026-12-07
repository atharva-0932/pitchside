import { stakesLine } from "./line"
import { formatNrr, oversToLeapPbks, projectTable, rowOf, tableBefore, finalScenario } from "./nrr"
import { snapshotAt, openingLine, CHASE_BALLS } from "./replay"
import { TARGET } from "./table"

export function stakesReply(question: string, ballIndex: number) {
  const asked = question.toLowerCase()
  const snap = snapshotAt(ballIndex)
  const before = tableBefore()
  const projected = projectTable(finalScenario())

  if (/open|before|start|intro/.test(asked)) return openingLine()
  if (/line|stake|what does this mean/.test(asked)) return stakesLine(snap)
  if (/final|result|who won|margin/.test(asked)) return TARGET.line
  if (/pbks|punjab|cut|playoff|qualify/.test(asked)) {
    const leap = oversToLeapPbks()
    const rr = rowOf(projected, "RR")
    const pbks = rowOf(before, "PBKS")
    return `PBKS enter on ${pbks?.points ?? 14} pts, NRR ${formatNrr(pbks?.nrr ?? 0)}. After this replay RR land ${rr?.position ?? "—"} on ${formatNrr(rr?.nrr ?? 0)}. The winner of this chase takes the last playoff seat on 16 pts. ${leap == null ? "Even a win may not lift MI above RCB on NRR." : `An MI win inside ${leap.toFixed(1)} overs also clears RCB on NRR.`}`
  }
  if (/nrr|net run/.test(asked)) {
    const mi = rowOf(projected, "MI")
    const rr = rowOf(projected, "RR")
    return `Projected after the real finish: MI NRR ${formatNrr(mi?.nrr ?? 0)} (P${mi?.position}), RR NRR ${formatNrr(rr?.nrr ?? 0)} (P${rr?.position}).`
  }
  if (/ball|over|score|chase|need/.test(asked)) {
    return `Chase ball ${Math.max(0, snap.index + 1)}/${CHASE_BALLS.length}: MI ${snap.runs}/${snap.wickets} (${snap.oversLabel}), need ${snap.need} off ${snap.ballsLeft} balls.`
  }
  return stakesLine(snap)
}
