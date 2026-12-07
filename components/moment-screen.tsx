import { replay, type Moment } from "@/lib/match"

export function MomentScreen({ moment }: { moment: Moment }) {
  const words = moment.label.split(" ")
  const accent = words.length > 1 ? words.at(-1) : null
  const lead = accent ? words.slice(0, -1).join(" ") : moment.label

  return (
    <article className="moment">
      <div className="container">
        <p className="eyebrow">{moment.when}</p>
        <h1>
          {lead}
          {accent ? <> <em>{accent}</em></> : null}
        </h1>
        <p className="sec-sub">{moment.summary}</p>
        <p className="moment-next">{moment.next}</p>
        <ul className="moment-facts" aria-label={replay.label}>
          <li>{replay.matchNumber}</li>
          <li>{replay.venue}</li>
          <li>{replay.date}</li>
        </ul>
      </div>
    </article>
  )
}
