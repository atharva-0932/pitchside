"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useEffect, useMemo, useRef, useState } from "react"
import { applyPlan, fixHeld } from "@/lib/plan/apply"
import { findGaps } from "@/lib/plan/gaps"
import { demoPlan, describeRule, parsePlan } from "@/lib/plan/parse"
import { planReply } from "@/lib/plan/reply"
import {
  BRANCH_LABEL,
  DEMO_PLAN_TEXT,
  type DraftTeam,
  type Plan,
  type Receipt,
  type TossBranch,
} from "@/lib/plan/schema"
import { seededTeams } from "@/lib/plan/teams"
import { TOSS } from "@/lib/plan/toss"
import { playerById } from "@/lib/coach/squad"

const prompts = ["What gaps remain?", "What happens if MI chase?", "Who won the toss?", "Show the demo plan"]

type Note = { id: number; from: "you" | "planner"; text: string }
type Phase = "edit" | "flipping" | "done"

export function PlanBuilder() {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  const calm = mounted && reduced === true
  const spring = calm ? { duration: 0 } : { type: "spring" as const, stiffness: 420, damping: 34 }

  useEffect(() => {
    setMounted(true)
  }, [])

  const [text, setText] = useState(DEMO_PLAN_TEXT)
  const [plan, setPlan] = useState<Plan>(() => demoPlan())
  const [branch, setBranch] = useState<TossBranch>("mi_chase")
  const [teams, setTeams] = useState<DraftTeam[]>(() => seededTeams.map((team) => ({ ...team, ids: [...team.ids] })))
  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [phase, setPhase] = useState<Phase>("edit")
  const [notice, setNotice] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [applyMs, setApplyMs] = useState<number | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [question, setQuestion] = useState("")
  const [asking, setAsking] = useState(false)
  const [notes, setNotes] = useState<Note[]>([
    { id: 0, from: "planner", text: "Write the rush before the toss. I find gaps. I do not press simulate." },
  ])

  const openerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const notesRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const wasOpen = useRef(false)

  const gaps = useMemo(() => findGaps(plan), [plan])
  const preview = useMemo(() => applyPlan(plan, seededTeams, branch), [plan, branch])
  const ready = gaps.length === 0 && plan.rules.length > 0

  useEffect(() => {
    const raw = localStorage.getItem("pitchside-plan")
    if (!raw) return
    try {
      const stored = JSON.parse(raw) as Plan
      if (stored?.text) {
        const next = stored.rules?.length ? stored : parsePlan(stored.text)
        setText(next.text)
        setPlan(next)
        setSaved(true)
      }
    } catch {
      localStorage.removeItem("pitchside-plan")
    }
  }, [])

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

  function parse() {
    const next = parsePlan(text)
    setPlan(next)
    setSaved(false)
    setPhase("edit")
    setReceipts([])
    setNotice(next.rules.length ? `${next.rules.length} rules on the card.` : "No rules yet from that text.")
  }

  function loadDemo() {
    setText(DEMO_PLAN_TEXT)
    setPlan(demoPlan())
    setSaved(false)
    setPhase("edit")
    setReceipts([])
    setNotice("Seeded demo plan loaded.")
  }

  function save() {
    if (!ready) {
      setNotice(gaps[0]?.text ?? "Close the gaps before saving.")
      return
    }
    localStorage.setItem("pitchside-plan", JSON.stringify(plan))
    setSaved(true)
    setNotice("Plan saved. Simulate toss applies it with no model call.")
  }

  async function simulate() {
    if (!ready) {
      setNotice(gaps[0]?.text ?? "Close the gaps before the toss.")
      return
    }
    setPhase("flipping")
    setNotice(null)
    await new Promise((resolve) => window.setTimeout(resolve, calm ? 0 : 900))
    const result = applyPlan(plan, seededTeams, TOSS.branch, undefined, new Date().toISOString())
    setTeams(result.teams)
    setReceipts(result.receipts)
    setApplyMs(result.ms)
    setBranch(TOSS.branch)
    setPhase("done")
    setNotice(`${TOSS.line} ${result.changed} changes, ${result.held} held, ${result.ms.toFixed(1)} ms.`)
  }

  function repair(receipt: Receipt) {
    setTeams((current) =>
      current.map((team) => (team.id === receipt.teamId ? fixHeld(team, receipt, plan) : team)),
    )
    setReceipts((current) => current.filter((item) => item.id !== receipt.id))
    setNotice(`Tried a one-tap fix on ${receipt.teamLabel}.`)
  }

  async function ask(value: string) {
    const trimmed = value.trim()
    if (!trimmed || asking) return
    setQuestion("")
    setNotes((current) => [...current, { id: Date.now(), from: "you", text: trimmed }])
    setAsking(true)
    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: trimmed, plan, branch }),
      })
      const payload = (await response.json()) as { reply?: string }
      setNotes((current) => [
        ...current,
        { id: Date.now() + 1, from: "planner", text: payload.reply || planReply(trimmed, plan, branch) },
      ])
    } catch {
      setNotes((current) => [
        ...current,
        { id: Date.now() + 1, from: "planner", text: planReply(trimmed, plan, branch) },
      ])
    } finally {
      setAsking(false)
    }
  }

  return (
    <article className="moment plan">
      <div className="container plan-grid">
        <header className="plan-head">
          <p className="eyebrow">At the toss</p>
          <h1>
            Toss <em>Plan</em>
          </h1>
          <p className="sec-sub">
            Write the rush before first ball. Rules, gaps, both toss previews, then simulate the real MI bowl call onto ten cards.
          </p>
        </header>

        <section className="plan-editor" aria-label="Plan editor">
          <div className="plan-editor-top">
            <h2>Before first ball</h2>
            <div className="plan-editor-tools">
              <button type="button" className="fbtn" onClick={loadDemo}>
                Load demo
              </button>
              <button
                ref={openerRef}
                type="button"
                className="pill solid blue sm plan-ask-inline"
                hidden={chatOpen}
                aria-haspopup="dialog"
                aria-expanded={chatOpen}
                onClick={() => setChatOpen(true)}
              >
                Ask the planner
              </button>
            </div>
          </div>
          <label className="sr" htmlFor="plan-text">
            Plan text
          </label>
          <textarea
            id="plan-text"
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setSaved(false)
            }}
            rows={5}
            placeholder="If MI chase, Hardik is captain…"
          />
          <div className="plan-actions">
            <button type="button" className="pill solid sm" onClick={parse}>
              Read into rules
            </button>
            <button type="button" className="pill solid blue sm" onClick={save} disabled={!ready}>
              {saved ? "Saved" : "Save plan"}
            </button>
          </div>
          <p className="plan-notice" role="status">
            {notice}
          </p>
        </section>

        <section className="plan-side" aria-label="Rules and gaps">
          <div className="plan-card">
            <div className="plan-card-top">
              <h2>Rules</h2>
              <span>{plan.rules.length}</span>
            </div>
            <ul className="rule-list">
              <AnimatePresence initial={false}>
                {plan.rules.map((rule) => (
                  <motion.li
                    key={rule.id}
                    layout={!calm}
                    initial={calm ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={calm ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={spring}
                  >
                    <em>{rule.kind}</em>
                    <strong>{describeRule(rule)}</strong>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {plan.rules.length === 0 ? <p className="plan-empty">No rules yet.</p> : null}
          </div>

          <div className="plan-card">
            <div className="plan-card-top">
              <h2>Gaps</h2>
              <span>{gaps.length}</span>
            </div>
            <ul className="gap-list">
              {gaps.map((gap) => (
                <li key={gap.id}>{gap.text}</li>
              ))}
            </ul>
            {gaps.length === 0 ? <p className="plan-ok">Ready for the toss crunch.</p> : null}
          </div>
        </section>

        <section className="plan-preview" aria-label="Toss previews">
          <div className="plan-card-top">
            <h2>Preview</h2>
            <div className="branch-tabs" role="tablist" aria-label="Toss branch">
              {(["mi_chase", "mi_bat"] as TossBranch[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  className="fbtn"
                  aria-selected={branch === item}
                  onClick={() => setBranch(item)}
                >
                  {BRANCH_LABEL[item]}
                </button>
              ))}
            </div>
          </div>
          <p className="preview-lead">
            {BRANCH_LABEL[branch]} would touch {preview.changed} places across ten cards
            {preview.held ? `, hold ${preview.held}` : ""}.
          </p>
          <ul className="preview-rules">
            {plan.rules
              .filter((rule) => rule.kind === "swap" || rule.when === branch)
              .map((rule) => (
                <li key={rule.id}>{describeRule(rule)}</li>
              ))}
          </ul>
        </section>

        <section className="plan-sim" aria-label="Simulate toss">
          <div className="sim-copy">
            <h2>Simulate toss</h2>
            <p>Loads the real result, applies the plan to ten seeded cards, and writes a receipt for every change. No model call.</p>
          </div>
          <div className={`coin-stage${phase === "flipping" ? " is-flip" : ""}${phase === "done" ? " is-done" : ""}`}>
            <div className="coin" aria-hidden="true">
              <span className="coin-face coin-front">TOSS</span>
              <span className="coin-face coin-back">MI bowl</span>
            </div>
            {phase === "done" ? <p className="coin-result">{TOSS.line}</p> : null}
          </div>
          <button type="button" className="pill solid blue" onClick={() => void simulate()} disabled={!ready || phase === "flipping"}>
            {phase === "flipping" ? "Calling…" : phase === "done" ? "Run again" : "Simulate toss"}
          </button>
          {applyMs != null ? <p className="apply-ms">{applyMs.toFixed(1)} ms on ten cards</p> : null}
        </section>

        <section className="plan-receipts" aria-label="Receipts">
          <div className="plan-card-top">
            <h2>Receipts</h2>
            <span>{receipts.length}</span>
          </div>
          <ul className="receipt-list">
            <AnimatePresence initial={false}>
              {receipts.map((item, index) => (
                <motion.li
                  key={item.id}
                  layout={!calm}
                  initial={calm ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: calm ? 0 : Math.min(index * 0.03, 0.35) }}
                  className={item.held ? "is-held" : undefined}
                >
                  <div>
                    <strong>{item.teamLabel}</strong>
                    <em>{item.change}</em>
                    <span>{item.at ? new Date(item.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "preview"} · {item.ruleId}</span>
                    {item.held && item.fix ? <p>{item.fix}</p> : null}
                  </div>
                  {item.held ? (
                    <button type="button" className="fbtn" onClick={() => repair(item)}>
                      Fix
                    </button>
                  ) : null}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {receipts.length === 0 ? <p className="plan-empty">Simulate the toss to fill the wave.</p> : null}
        </section>

        <section className="plan-teams" aria-label="Ten cards after apply">
          <div className="plan-card-top">
            <h2>Ten cards</h2>
            <span>{teams.length}</span>
          </div>
          <ul className="team-grid">
            {teams.map((team) => {
              const captain = playerById(team.captain ?? "")
              const vice = playerById(team.vice ?? "")
              return (
                <li key={team.id}>
                  <strong>{team.label}</strong>
                  <em>
                    C {captain?.name ?? "—"} · VC {vice?.name ?? "—"}
                  </em>
                  <span>{team.ids.map((id) => playerById(id)?.name.split(" ").at(-1)).join(" · ")}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <AnimatePresence>
          {chatOpen ? (
            <motion.div
              className="coach-pop plan-pop"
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
                aria-labelledby="planner-title"
                initial={calm ? false : { opacity: 0, y: 22, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={calm ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
                transition={spring}
                onClick={(event) => event.stopPropagation()}
              >
                <header className="coach-panel-head">
                  <div>
                    <p>Planner</p>
                    <h2 id="planner-title">
                      Close the <em>gaps</em>
                    </h2>
                  </div>
                  <button type="button" aria-label="Close planner" onClick={() => setChatOpen(false)}>
                    ×
                  </button>
                </header>
                <div className="notes" ref={notesRef}>
                  {notes.map((note) => (
                    <div key={note.id} className={note.from === "you" ? "note you" : "note"}>
                      <span>{note.from === "you" ? "You" : "Planner"}</span>
                      <p>{note.text}</p>
                    </div>
                  ))}
                  {asking ? (
                    <div className="note">
                      <span>Planner</span>
                      <p>Reading the plan…</p>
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
                  <label className="sr" htmlFor="plan-q">
                    Ask the planner
                  </label>
                  <input
                    ref={inputRef}
                    id="plan-q"
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    placeholder="What is still open?"
                  />
                  <button className="pill solid blue sm" type="submit" disabled={asking || !question.trim()}>
                    Ask
                  </button>
                </form>
              </motion.section>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </article>
  )
}
