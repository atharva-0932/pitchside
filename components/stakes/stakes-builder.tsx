"use client"

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"
import { fantasyFrom, fantasyTotal } from "@/lib/stakes/fantasy"
import { chaseStateFrom, scenarioFacts, stakesLine } from "@/lib/stakes/line"
import { formatNrr, liveScenario, projectTable, tableBefore } from "@/lib/stakes/nrr"
import { CHASE_BALLS, openingLine, snapshotAt } from "@/lib/stakes/replay"
import { stakesReply } from "@/lib/stakes/reply"
import { oversDecimal, TARGET } from "@/lib/stakes/table"
import { playerById } from "@/lib/coach/squad"
import type { Selection } from "@/lib/coach/rules"

const speeds = [
  { id: "pause", label: "Pause", ms: 0 },
  { id: "1x", label: "1×", ms: 700 },
  { id: "2x", label: "2×", ms: 350 },
  { id: "4x", label: "4×", ms: 160 },
] as const

const prompts = ["What is at stake?", "Who takes the playoff cut?", "What is the NRR line?", "Read this ball"]

type Note = { id: number; from: "you" | "stakes"; text: string }

function loadCard(): Selection {
  if (typeof window === "undefined") return { ids: [], captain: null, vice: null }
  try {
    const raw = localStorage.getItem("pitchside-coach")
    if (!raw) return { ids: [], captain: null, vice: null }
    const parsed = JSON.parse(raw) as Selection
    return {
      ids: Array.isArray(parsed.ids) ? parsed.ids.slice(0, 11) : [],
      captain: parsed.captain ?? null,
      vice: parsed.vice ?? null,
    }
  } catch {
    return { ids: [], captain: null, vice: null }
  }
}

export function StakesBuilder() {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const calm = mounted && reduced === true
  const spring = calm ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 }

  const [index, setIndex] = useState(-1)
  const [speed, setSpeed] = useState<(typeof speeds)[number]["id"]>("pause")
  const [card, setCard] = useState<Selection>({ ids: [], captain: null, vice: null })
  const [whatIfRuns, setWhatIfRuns] = useState(206)
  const [whatIfOvers, setWhatIfOvers] = useState(18.2)
  const [chatOpen, setChatOpen] = useState(false)
  const [question, setQuestion] = useState("")
  const [asking, setAsking] = useState(false)
  const [notes, setNotes] = useState<Note[]>([
    { id: 0, from: "stakes", text: openingLine() },
  ])

  const openerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const notesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    setMounted(true)
    setCard(loadCard())
  }, [])

  useEffect(() => {
    if (speed === "pause" || calm) return
    const ms = speeds.find((item) => item.id === speed)?.ms ?? 0
    if (!ms) return
    const timer = window.setInterval(() => {
      setIndex((current) => {
        if (current >= CHASE_BALLS.length - 1) {
          setSpeed("pause")
          return current
        }
        return current + 1
      })
    }, ms)
    return () => window.clearInterval(timer)
  }, [speed, calm])

  useEffect(() => {
    if (!chatOpen) {
      if (wasOpen.current) openerRef.current?.focus()
      return
    }
    wasOpen.current = true
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusId = window.requestAnimationFrame(() => inputRef.current?.focus())
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setChatOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.cancelAnimationFrame(focusId)
      document.removeEventListener("keydown", onKey)
    }
  }, [chatOpen])

  useEffect(() => {
    const node = notesRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
  }, [notes, asking, chatOpen])

  const snap = useMemo(() => snapshotAt(index), [index])
  const line = useMemo(() => stakesLine(snap), [snap])
  const before = useMemo(() => tableBefore(), [])
  const projected = useMemo(() => {
    if (index < 0) return before
    return projectTable(liveScenario(chaseStateFrom(snap)))
  }, [before, index, snap])
  const balls = useMemo(() => (index < 0 ? [] : CHASE_BALLS.slice(0, index + 1)), [index])
  const fantasy = useMemo(() => fantasyFrom(card, balls), [card, balls])
  const fantasySum = fantasyTotal(fantasy)
  const whatIf = useMemo(
    () => scenarioFacts(whatIfRuns, oversDecimal(whatIfOvers), whatIfRuns > TARGET.firstInnings.runs),
    [whatIfRuns, whatIfOvers],
  )

  async function ask(value: string) {
    const trimmed = value.trim()
    if (!trimmed || asking) return
    setQuestion("")
    setNotes((current) => [...current, { id: Date.now(), from: "you", text: trimmed }])
    setAsking(true)
    try {
      const response = await fetch("/api/stakes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          ballIndex: index,
          whatIf: { miRuns: whatIfRuns, miOvers: whatIfOvers },
        }),
      })
      const payload = (await response.json()) as { reply?: string }
      setNotes((current) => [
        ...current,
        { id: Date.now() + 1, from: "stakes", text: payload.reply || stakesReply(trimmed, index) },
      ])
    } catch {
      setNotes((current) => [
        ...current,
        { id: Date.now() + 1, from: "stakes", text: stakesReply(trimmed, index) },
      ])
    } finally {
      setAsking(false)
    }
  }

  return (
    <article className="moment stakes">
      <div className="container stakes-grid">
        <header className="stakes-head">
          <p className="eyebrow">During the match</p>
          <h1>
            The <em>Stakes</em>
          </h1>
          <p className="sec-sub">
            Replay the chase ball by ball. The stakes line and the table come from the NRR engine. Gemini only explains the numbers.
          </p>
        </header>

        <section className="stakes-score" aria-label="Scoreboard">
          <div className="score-card">
            <span>RR</span>
            <strong>
              {TARGET.firstInnings.runs}/{TARGET.firstInnings.wickets}
            </strong>
            <em>20.0</em>
          </div>
          <div className="score-card is-live">
            <span>MI chase</span>
            <strong>
              {snap.runs}/{snap.wickets}
            </strong>
            <em>{snap.oversLabel || "0.0"}</em>
          </div>
          <div className="score-need">
            {snap.done ? (
              <>
                <p>
                  {snap.won ? "MI home" : `RR win by ${TARGET.margin}`}
                </p>
                <p>{snap.won ? "Chase done" : `${snap.runs}/${snap.wickets} in ${snap.oversLabel}`}</p>
              </>
            ) : (
              <>
                <p>
                  Need <strong>{snap.need}</strong> off <strong>{snap.ballsLeft}</strong> balls
                </p>
                <p>RRR {snap.requiredRate.toFixed(1)}</p>
              </>
            )}
          </div>
        </section>

        <section className="stakes-line-card" aria-live="polite">
          <div className="stakes-line-top">
            <h2>Stakes line</h2>
            <button
              ref={openerRef}
              type="button"
              className="pill solid blue sm"
              hidden={chatOpen}
              aria-haspopup="dialog"
              aria-expanded={chatOpen}
              onClick={() => setChatOpen(true)}
            >
              Ask stakes
            </button>
          </div>
          <p className="stakes-line">{line}</p>
        </section>

        <section className="stakes-controls" aria-label="Replay controls">
          <div className="speed-tabs" role="group" aria-label="Speed">
            {speeds.map((item) => (
              <button
                key={item.id}
                type="button"
                className="fbtn"
                aria-pressed={speed === item.id}
                onClick={() => setSpeed(item.id)}
              >
                {item.label}
              </button>
            ))}
            <button type="button" className="fbtn" onClick={() => { setSpeed("pause"); setIndex(-1) }}>
              Reset
            </button>
            <button
              type="button"
              className="fbtn"
              onClick={() => {
                setSpeed("pause")
                setIndex(CHASE_BALLS.length - 1)
              }}
            >
              Final
            </button>
          </div>
          <label className="scrub">
            <span className="sr">Ball scrubber</span>
            <input
              type="range"
              min={-1}
              max={CHASE_BALLS.length - 1}
              value={index}
              onChange={(event) => {
                setSpeed("pause")
                setIndex(Number(event.target.value))
              }}
            />
            <em>
              Ball {Math.max(0, index + 1)} / {CHASE_BALLS.length}
            </em>
          </label>
          <ul className="ball-strip" aria-label="Recent balls">
            {snap.recent.map((event) => (
              <li key={event.id} className={event.wicket ? "is-out" : undefined}>
                {event.wicket ? "W" : event.runs}
              </li>
            ))}
          </ul>
          {snap.event ? (
            <p className="ball-note">
              {snap.event.over}.{snap.event.ball} · {playerById(snap.event.batterId)?.name ?? snap.event.batterId}
              {" to "}
              {playerById(snap.event.bowlerId)?.name ?? snap.event.bowlerId}
              {snap.event.wicket ? " · wicket" : ` · ${snap.event.runs} run${snap.event.runs === 1 ? "" : "s"}`}
            </p>
          ) : (
            <p className="ball-note">Press play to start the chase. RR have {TARGET.firstInnings.runs} on the board.</p>
          )}
        </section>

        <section className="stakes-table" aria-label="Points table">
          <div className="stakes-card-top">
            <h2>Table</h2>
            <span>{snap.done ? "After this replay" : "Projected finish"}</span>
          </div>
          <LayoutGroup>
            <ol className="table-list">
              <AnimatePresence initial={false}>
                {projected.map((row) => {
                  const prior = before.find((item) => item.id === row.id)?.position ?? row.position
                  const delta = prior - row.position
                  return (
                    <motion.li
                      key={row.id}
                      layout={!calm}
                      initial={calm ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={spring}
                      className={row.id === "MI" || row.id === "RR" ? "is-focus" : undefined}
                    >
                      <b>{row.position}</b>
                      <strong>{row.id}</strong>
                      <span>{row.points} pts</span>
                      <em>{formatNrr(row.nrr)}</em>
                      <i aria-label={delta === 0 ? "unchanged" : delta > 0 ? `up ${delta}` : `down ${Math.abs(delta)}`}>
                        {delta === 0 ? "—" : delta > 0 ? `↑${delta}` : `↓${Math.abs(delta)}`}
                      </i>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ol>
          </LayoutGroup>
        </section>

        <section className="stakes-fantasy" aria-label="Fantasy points">
          <div className="stakes-card-top">
            <h2>Your card</h2>
            <span>{card.ids.length ? `${fantasySum} pts` : "Save an XI on Coach"}</span>
          </div>
          {card.ids.length === 0 ? (
            <p className="stakes-empty">No saved Coach card yet. Fantasy points will track here once you lock an XI.</p>
          ) : (
            <ul className="fantasy-list">
              {fantasy
                .slice()
                .sort((a, b) => b.points - a.points)
                .map((line) => (
                  <li key={line.playerId}>
                    <strong>
                      {line.name}
                      {line.captain ? " C" : line.vice ? " VC" : ""}
                    </strong>
                    <span>{line.points}</span>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="stakes-whatif" aria-label="What if">
          <div className="stakes-card-top">
            <h2>What if</h2>
            <span>NRR engine only</span>
          </div>
          <div className="whatif-fields">
            <label>
              MI finish on
              <input
                type="number"
                min={0}
                max={260}
                value={whatIfRuns}
                onChange={(event) => setWhatIfRuns(Number(event.target.value) || 0)}
              />
            </label>
            <label>
              Overs faced
              <input
                type="number"
                min={0.1}
                max={20}
                step={0.1}
                value={whatIfOvers}
                onChange={(event) => setWhatIfOvers(Number(event.target.value) || 0.1)}
              />
            </label>
          </div>
          <p className="whatif-result">
            {whatIf.miWon ? "MI win" : "RR win"}. MI P{whatIf.mi?.position} ({formatNrr(whatIf.mi?.nrr ?? 0)}), RR P
            {whatIf.rr?.position} ({formatNrr(whatIf.rr?.nrr ?? 0)}), PBKS P{whatIf.pbks?.position}.
            {whatIf.leapOvers == null
              ? " No overs window lifts MI above RCB on NRR."
              : ` Clear RCB on NRR inside ${whatIf.leapOvers.toFixed(1)} overs.`}
          </p>
        </section>
      </div>

      <AnimatePresence>
        {chatOpen ? (
          <motion.div
            className="coach-pop"
            initial={calm ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setChatOpen(false)}
          >
            <motion.section
              ref={panelRef}
              className="coach-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="stakes-title"
              initial={calm ? false : { opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={calm ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
              transition={spring}
              onClick={(event) => event.stopPropagation()}
            >
              <header className="coach-panel-head">
                <div>
                  <p>Stakes</p>
                  <h2 id="stakes-title">
                    Ask the <em>cut</em>
                  </h2>
                </div>
                <button type="button" aria-label="Close stakes" onClick={() => setChatOpen(false)}>
                  ×
                </button>
              </header>
              <div className="notes" ref={notesRef}>
                {notes.map((note) => (
                  <div key={note.id} className={note.from === "you" ? "note you" : "note"}>
                    <span>{note.from === "you" ? "You" : "Stakes"}</span>
                    <p>{note.text}</p>
                  </div>
                ))}
                {asking ? (
                  <div className="note">
                    <span>Stakes</span>
                    <p>Asking Gemini…</p>
                  </div>
                ) : null}
              </div>
              <div className="prompts">
                {prompts.map((prompt) => (
                  <button key={prompt} type="button" className="fbtn" onClick={() => ask(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  void ask(question)
                }}
              >
                <label className="sr" htmlFor="stakes-q">
                  Ask stakes
                </label>
                <input
                  ref={inputRef}
                  id="stakes-q"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="What if MI finish on 190?"
                />
                <button className="pill solid blue sm" type="submit" disabled={asking || !question.trim()}>
                  Ask
                </button>
              </form>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  )
}
