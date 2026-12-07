import { careerFor, formatStat, type IplCareer } from "@/lib/coach/ipl-stats"

function rows(career: IplCareer) {
  const batting =
    career.runs != null
      ? [
          { label: "Runs", value: formatStat(career.runs) },
          { label: "Avg", value: formatStat(career.batAvg, 2) },
          { label: "SR", value: formatStat(career.sr, 1) },
          { label: "HS", value: formatStat(career.hs) },
        ]
      : []
  const bowling =
    career.wickets != null && career.wickets > 0
      ? [
          { label: "Wkts", value: formatStat(career.wickets) },
          { label: "Econ", value: formatStat(career.economy, 2) },
        ]
      : career.wickets === 0
        ? [{ label: "Wkts", value: "0" }]
        : career.economy != null
          ? [{ label: "Econ", value: formatStat(career.economy, 2) }]
          : []
  return { batting, bowling }
}

export function PlayerTip({ id, name }: { id: string; name: string }) {
  const career = careerFor(id)
  if (!career) {
    return (
      <div className="player-tip" aria-hidden="true">
        <p className="tip-kicker">IPL career</p>
        <strong>{name}</strong>
        <p className="tip-empty">No published IPL career on the card yet.</p>
      </div>
    )
  }

  const { batting, bowling } = rows(career)

  return (
    <div className="player-tip" aria-hidden="true">
      <p className="tip-kicker">IPL career</p>
      <strong>{name}</strong>
      <p className="tip-matches">{career.matches} matches</p>
      {batting.length > 0 ? (
        <ul className="tip-grid">
          {batting.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <b>{item.value}</b>
            </li>
          ))}
        </ul>
      ) : null}
      {bowling.length > 0 ? (
        <ul className="tip-grid tip-bowl">
          {bowling.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <b>{item.value}</b>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="tip-note">Career totals · not this match</p>
    </div>
  )
}
