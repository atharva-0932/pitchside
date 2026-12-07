"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { PlayerTip } from "@/components/coach/player-tip"
import { careerFor, formatStat } from "@/lib/coach/ipl-stats"
import { coachReply } from "@/lib/coach/reply"
import { readCard, whyNot, type Selection } from "@/lib/coach/rules"
import {
  callLabel,
  credits,
  formatCredits,
  playerById,
  roleLabel,
  squad,
  type Call,
  type Player,
  type Role,
  type Side,
} from "@/lib/coach/squad"

function tipLabel(player: Player) {
  const career = careerFor(player.id)
  const base = `${player.name}, ${player.side}, ${roleLabel[player.role]}, ${callLabel[player.call]}, ${formatCredits(credits(player))} demo credits`
  if (!career) return `${base}. No IPL career on the card yet.`
  const bat = career.runs != null ? `${formatStat(career.runs)} IPL runs, SR ${formatStat(career.sr, 1)}` : null
  const bowl = career.wickets != null && career.wickets > 0 ? `${formatStat(career.wickets)} IPL wickets, econ ${formatStat(career.economy, 2)}` : null
  const body = [bat, bowl].filter(Boolean).join(", ")
  return `${base}. IPL career ${career.matches} matches${body ? `, ${body}` : ""}.`
}

const prompts = ["Who is named?", "Who is rested?", "What is still open?", "Rohit or Rickelton?"]

type Note = { id: number; from: "you" | "coach"; text: string }

export function CoachBuilder() {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const calm = mounted && reduced === true
  const [ids, setIds] = useState<string[]>([])
  const [captain, setCaptain] = useState<string | null>(null)
  const [vice, setVice] = useState<string | null>(null)
  const [side, setSide] = useState<"ALL" | Side>("ALL")
  const [role, setRole] = useState<"ALL" | Role>("ALL")
  const [call, setCall] = useState<"ALL" | Call>("ALL")
  const [notice, setNotice] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [bump, setBump] = useState<string | null>(null)
  const [question, setQuestion] = useState("")
  const [asking, setAsking] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [dock, setDock] = useState(false)
  const [heldTip, setHeldTip] = useState<string | null>(null)
  const sheetRef = useRef<HTMLElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const notesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const wasOpen = useRef(false)
  const holdTimer = useRef<number | null>(null)
  const skipAdd = useRef(false)

  useEffect(() => {
    setMounted(true)
  }, [])
  const [notes, setNotes] = useState<Note[]>([
    { id: 0, from: "coach", text: "Ask why one name over another. I read this card. I do not pick the side." },
  ])

  const selection: Selection = { ids, captain, vice }
  const card = readCard(selection)
  const selected = card.players
  const spring = calm ? { duration: 0 } : { type: "spring" as const, stiffness: 460, damping: 34 }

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
      if (event.key === "Escape") {
        setChatOpen(false)
        return
      }
      if (event.key !== "Tab" || !panelRef.current) return
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])")]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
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

  useEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return
    const target: HTMLElement = sheet
    function measure() {
      const box = target.getBoundingClientRect()
      const away = box.bottom < 72 || box.top > window.innerHeight - 24
      setDock((current) => (current === away ? current : away))
    }
    measure()
    window.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    return () => {
      window.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
    }
  }, [])

  function openChat(button: HTMLButtonElement) {
    openerRef.current = button
    setChatOpen(true)
  }

  function clearHold() {
    if (holdTimer.current != null) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
  }

  function startHold(id: string, pointerType: string) {
    clearHold()
    skipAdd.current = false
    if (pointerType !== "touch") return
    holdTimer.current = window.setTimeout(() => {
      skipAdd.current = true
      setHeldTip(id)
    }, 480)
  }

  function pick(player: Player) {
    clearHold()
    if (skipAdd.current) {
      skipAdd.current = false
      return
    }
    setHeldTip(null)
    add(player)
  }

  useEffect(() => {
    const raw = localStorage.getItem("pitchside-coach")
    if (!raw) return
    try {
      const stored = JSON.parse(raw) as Selection
      const kept = (stored.ids ?? []).filter((id) => playerById(id))
      setIds(kept)
      setCaptain(stored.captain ?? null)
      setVice(stored.vice ?? null)
      setSaved(true)
    } catch {
      localStorage.removeItem("pitchside-coach")
    }
  }, [])

  function change(next: Selection) {
    setIds(next.ids)
    setCaptain(next.captain)
    setVice(next.vice)
    setSaved(false)
  }

  function add(player: Player) {
    const reason = whyNot(player, ids)
    if (reason) {
      setNotice(reason)
      setBump(player.id)
      return
    }
    setNotice(null)
    change({ ...selection, ids: [...ids, player.id] })
  }

  function remove(id: string) {
    change({
      ids: ids.filter((item) => item !== id),
      captain: captain === id ? null : captain,
      vice: vice === id ? null : vice,
    })
    setNotice(null)
  }

  function mark(id: string, which: "captain" | "vice") {
    if (which === "captain") {
      change({ ...selection, captain: captain === id ? null : id, vice: vice === id ? null : vice })
    } else {
      change({ ...selection, vice: vice === id ? null : id, captain: captain === id ? null : captain })
    }
  }

  function save() {
    if (!card.legal) {
      setNotice(card.reasons[0] ?? "The card is not ready to save.")
      return
    }
    localStorage.setItem("pitchside-coach", JSON.stringify(selection))
    setSaved(true)
    setNotice("Saved. An illegal card is never stored.")
  }

  async function ask(text: string) {
    const trimmed = text.trim()
    if (!trimmed || asking) return
    setQuestion("")
    setNotes((current) => [...current, { id: Date.now(), from: "you", text: trimmed }])
    setAsking(true)
    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: trimmed, selection }),
      })
      const payload = (await response.json()) as { reply?: string; source?: string }
      const reply =
        payload.reply?.trim() ||
        (payload.source === "error"
          ? "I could not reach Gemini just now. Try again in a moment."
          : coachReply(trimmed, selection))
      setNotes((current) => [...current, { id: Date.now() + 1, from: "coach", text: reply }])
    } catch {
      setNotes((current) => [
        ...current,
        {
          id: Date.now() + 1,
          from: "coach",
          text: "I could not reach the coach. Check your connection and ask again.",
        },
      ])
    } finally {
      setAsking(false)
    }
  }

  const visible = squad.filter((player) => {
    if (side !== "ALL" && player.side !== side) return false
    if (role !== "ALL" && player.role !== role) return false
    if (call !== "ALL" && player.call !== call) return false
    return !ids.includes(player.id)
  })

  return (
    <article className="moment coach">
      <div className="container coach-grid">
        <header className="coach-head">
          <p className="eyebrow">Before the toss</p>
          <h1>
            Team <em>Coach</em>
          </h1>
          <p className="sec-sub">
            Build the XI from the named squad. Demo credits, role bands, seven from one side, four overseas. The coach explains. It does not pick the side.
          </p>
        </header>

        <section className="coach-sheet" aria-label="Your card" ref={sheetRef}>
          <div className="coach-sheet-top">
            <span className="coach-count">
              <strong>{selected.length}/11</strong>
              <em>{formatCredits(card.spent)} / 100</em>
            </span>
            <button
              className="pill solid blue sm coach-ask"
              type="button"
              aria-haspopup="dialog"
              aria-expanded={chatOpen}
              onClick={(event) => openChat(event.currentTarget)}
            >
              Ask the coach
            </button>
          </div>
          <div className="credit-track" aria-hidden="true">
            <motion.i animate={{ width: `${Math.max(0, Math.min(100, card.spent))}%` }} transition={spring} />
          </div>
          <ul className="bands">
            {(["WK", "BAT", "AR", "BOWL"] as Role[]).map((item) => (
              <li key={item}>
                <span>{roleLabel[item]}</span>
                <b>{card.byRole[item]}</b>
              </li>
            ))}
          </ul>
          <div className="places" aria-hidden="true">
            {Array.from({ length: 11 }, (_, index) => {
              const player = selected[index]
              return <span className={player ? `place is-on is-${player.role}` : "place"} key={index} />
            })}
          </div>
          {selected.length === 0 ? <p className="chosen-empty">Tap a name to put it on the card.</p> : null}
          <ul className="chosen">
            <AnimatePresence initial={false}>
              {selected.map((player) => (
                <motion.li
                  key={player.id}
                  className="chosen-item"
                  layout={!calm}
                  initial={calm ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={calm ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={spring}
                >
                  <span>
                    <b>{player.name}</b>
                    <em>{player.side} · {formatCredits(credits(player))}</em>
                  </span>
                  <span className="marks">
                    <button type="button" aria-pressed={captain === player.id} onClick={() => mark(player.id, "captain")}>C</button>
                    <button type="button" aria-pressed={vice === player.id} onClick={() => mark(player.id, "vice")}>VC</button>
                    <button type="button" aria-label={`Remove ${player.name}`} onClick={() => remove(player.id)}>×</button>
                  </span>
                  <PlayerTip id={player.id} name={player.name} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <button className="pill solid blue save" type="button" onClick={save} disabled={!card.legal}>
            {saved ? "Saved" : "Save the card"}
          </button>
          <p className="coach-notice" role="status">{notice}</p>
        </section>

        <section className="coach-squad" aria-label="Squad">
          <div className="squad-head">
            <h2>Squad</h2>
            <p>{visible.length} {side === "ALL" && role === "ALL" && call === "ALL" ? "left" : "shown"}</p>
          </div>
          <div className="filters" role="toolbar" aria-label="Filter the squad">
            <div className="filter-set" role="group" aria-label="Side">
              {(["ALL", "MI", "RR"] as const).map((item) => (
                <button key={item} type="button" className="fbtn" aria-pressed={side === item} onClick={() => setSide(item)}>
                  {item === "ALL" ? "Both" : item}
                </button>
              ))}
            </div>
            <div className="filter-set" role="group" aria-label="Role">
              {(["ALL", "WK", "BAT", "AR", "BOWL"] as const).map((item) => (
                <button key={item} type="button" className="fbtn" aria-pressed={role === item} onClick={() => setRole(item)}>
                  {item === "ALL" ? "Any role" : roleLabel[item]}
                </button>
              ))}
            </div>
            <div className="filter-set" role="group" aria-label="Call">
              {(["ALL", "playing", "impact", "rested"] as const).map((item) => (
                <button key={item} type="button" className="fbtn" aria-pressed={call === item} onClick={() => setCall(item)}>
                  {item === "ALL" ? "Any call" : callLabel[item]}
                </button>
              ))}
            </div>
          </div>
          <ul className="roster">
            <AnimatePresence initial={false}>
              {visible.map((player) => (
                <motion.li
                  key={player.id}
                  className={`roster-item${heldTip === player.id ? " is-tip" : ""}`}
                  layout={!calm}
                  initial={calm ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, x: bump === player.id && !calm ? [0, -6, 6, -3, 0] : 0 }}
                  exit={calm ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={spring}
                  onPointerLeave={() => {
                    clearHold()
                    setHeldTip((current) => (current === player.id ? null : current))
                  }}
                >
                  <button
                    type="button"
                    className={`roster-card is-${player.role}${player.call === "rested" ? " is-rested" : ""}`}
                    aria-label={tipLabel(player)}
                    onClick={() => pick(player)}
                    onPointerDown={(event) => startHold(player.id, event.pointerType)}
                    onPointerUp={clearHold}
                    onPointerCancel={clearHold}
                  >
                    <i />
                    <span>
                      <b>{player.name}</b>
                      <em>{player.side} · {roleLabel[player.role]} · {callLabel[player.call]}</em>
                    </span>
                    <strong>{formatCredits(credits(player))}</strong>
                  </button>
                  <PlayerTip id={player.id} name={player.name} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>

        <button
          className="coach-dock pill solid blue"
          type="button"
          hidden={!dock || chatOpen}
          aria-haspopup="dialog"
          onClick={(event) => openChat(event.currentTarget)}
        >
          Ask the coach
        </button>

        <AnimatePresence>
          {chatOpen ? (
            <motion.div
              className="coach-pop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={calm ? { duration: 0 } : { duration: 0.18 }}
              onClick={() => setChatOpen(false)}
            >
              <motion.section
                ref={panelRef}
                className="coach-panel"
                role="dialog"
                aria-modal="true"
                aria-labelledby="coach-title"
                initial={calm ? false : { opacity: 0, y: 22, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={calm ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
                transition={spring}
                onClick={(event) => event.stopPropagation()}
              >
                <header className="coach-panel-head">
                  <div>
                    <p>Coach</p>
                    <h2 id="coach-title">
                      Ask <em>why</em>
                    </h2>
                  </div>
                  <button type="button" aria-label="Close coach" onClick={() => setChatOpen(false)}>
                    ×
                  </button>
                </header>
                <div className="notes" ref={notesRef}>
                  {notes.map((note) => (
                    <div key={note.id} className={note.from === "you" ? "note you" : "note"}>
                      <span>{note.from === "you" ? "You" : "Coach"}</span>
                      <p>{note.text}</p>
                    </div>
                  ))}
                  {asking ? (
                    <div className="note">
                      <span>Coach</span>
                      <p>Asking Gemini…</p>
                    </div>
                  ) : null}
                </div>
                <p className="sr" aria-live="polite">
                  {asking ? "Asking Gemini." : notes.length > 1 && notes.at(-1)?.from === "coach" ? notes.at(-1)?.text : ""}
                </p>
                <div className="prompts">
                  {prompts.map((prompt) => (
                    <button key={prompt} type="button" className="fbtn" onClick={() => ask(prompt)}>{prompt}</button>
                  ))}
                </div>
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    void ask(question)
                  }}
                >
                  <label className="sr" htmlFor="coach-q">Ask the coach</label>
                  <input
                    ref={inputRef}
                    id="coach-q"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="Why this name, not that one?"
                  />
                  <button className="pill solid blue sm" type="submit" disabled={asking || !question.trim()}>Ask</button>
                </form>
              </motion.section>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </article>
  )
}
