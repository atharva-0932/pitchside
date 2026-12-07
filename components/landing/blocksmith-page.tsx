"use client"

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { useReducedMotion } from "motion/react"
import { smith, type SmithLayout } from "@/lib/blocksmith-copy"
import { CricketBall } from "./cricket-ball"
import "./blocksmith.css"

const bars = [34, 48, 40, 62, 54, 72, 66, 86, 100]
const callClass: Record<string, string> = { Playing: "won", Impact: "prop", Rested: "new", Won: "won" }

function Rich({ text }: { text: string }) {
  return text.split("\n").map((line, index) => (
    <span key={line}>
      {index > 0 ? <br /> : null}
      {line.split(/(\*[^*]+\*)/g).map((part) =>
        part.startsWith("*") ? <em key={part}>{part.slice(1, -1)}</em> : part,
      )}
    </span>
  ))
}

function Brand() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
      <i className="b" />
    </span>
  )
}

let thumbTick = 0
function box(x: number, y: number, w: number, h: number, kind = "w", rx = 3) {
  const i = thumbTick++ % 9
  return `<rect class="u ${kind}" style="--i:${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`
}

const thumbs: Record<SmithLayout, () => string> = {
  crm: () => {
    let svg = ""
    for (let column = 0; column < 3; column++) {
      const x = 10 + column * 49
      svg += box(x, 10, 44, 100, "g", 5) + box(x + 5, 16, 20, 4, "k", 2)
      const cards = column === 1 ? 2 : 3
      for (let row = 0; row < cards; row++) {
        const accent = row === 0 && column === 1
        svg += box(x + 5, 26 + row * 27, 34, 22, accent ? "b" : "w", 4)
        svg += box(x + 9, 31 + row * 27, 18, 3, accent ? "wl" : "k", 1.5)
        svg += box(x + 9, 38 + row * 27, 12, 3, accent ? "wl" : "k2", 1.5)
      }
      if (column === 2) svg += box(x + 31, 33, 5, 5, "m", 2.5)
    }
    return svg
  },
  ops: () => {
    let svg = box(10, 10, 140, 100, "g", 6)
    for (let i = 0; i < 3; i++) {
      svg += box(16 + i * 44, 16, 40, 20, "w", 4)
      svg += box(20 + i * 44, 21, 14, 3, "k2", 1.5)
      svg += box(20 + i * 44, 27, 22, 5, i === 0 ? "b" : "k", 2)
    }
    ;[18, 28, 22, 36, 30, 42, 38].forEach((height, i) => {
      svg += box(18 + i * 9, 78 - height, 6, height, i === 6 ? "m" : "b", 1.5)
    })
    for (let i = 0; i < 3; i++) {
      svg += box(88, 44 + i * 20, 56, 14, "w", 3)
      svg += box(92, 49 + i * 20, 20, 3, "k", 1.5)
      svg += box(126, 48 + i * 20, 14, 5, i === 0 ? "m" : "bl", 2.5)
    }
    return svg
  },
  portal: () => {
    let svg = box(10, 10, 140, 100, "g", 6) + box(10, 10, 140, 16, "w", 6) + box(16, 15, 8, 6, "m", 2) + box(28, 16, 30, 4, "k", 2)
    for (let i = 0; i < 3; i++) {
      svg += box(16, 36 + i * 22, 62, 16, "w", 3)
      svg += box(20, 41 + i * 22, 24, 3, "k", 1.5)
      svg += box(20, 47 + i * 22, 54 - i * 14, 3, i === 0 ? "b" : "bl", 1.5)
    }
    svg += box(88, 36, 56, 28, "w", 4) + box(94, 42, 22, 3, "k", 1.5) + box(94, 49, 40, 3, "k2", 1.5) + box(94, 55, 14, 5, "m", 2.5)
    svg += box(88, 70, 56, 34, "b", 4) + box(94, 77, 30, 3, "wl", 1.5) + box(94, 84, 44, 3, "wl", 1.5) + box(94, 91, 24, 3, "wl", 1.5)
    return svg
  },
  mobile: () => {
    let svg = box(52, 6, 56, 108, "k", 9) + box(55, 10, 50, 100, "w", 7) + box(70, 13, 20, 3, "k", 1.5)
    for (let i = 0; i < 4; i++) {
      svg += box(60, 24 + i * 17, 40, 12, "g", 3)
      svg += box(63, 27 + i * 17, 6, 6, i < 2 ? "m" : "k2", 3)
      svg += box(73, 28 + i * 17, 22, 3, "k", 1.5)
    }
    return svg + box(60, 94, 40, 12, "b", 6)
  },
  inbox: () => {
    let svg = box(10, 10, 140, 100, "g", 6) + box(10, 10, 52, 100, "w", 6)
    for (let i = 0; i < 5; i++) {
      svg += box(16, 18 + i * 18, 40, 13, i === 1 ? "bl" : "g", 3)
      svg += box(19, 22 + i * 18, 20, 3, "k", 1.5)
      svg += box(19, 27 + i * 18, 30, 2.5, "k2", 1.2)
    }
    return svg + box(70, 18, 74, 6, "k", 3) + box(70, 32, 74, 4, "k2", 2) + box(70, 41, 66, 4, "k2", 2) + box(70, 50, 72, 4, "k2", 2) + box(70, 82, 74, 20, "w", 4) + box(128, 88, 12, 8, "b", 3)
  },
  calendar: () => {
    let svg = box(10, 10, 140, 100, "g", 6) + box(10, 10, 140, 14, "w", 6) + box(16, 15, 28, 4, "k", 2)
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < 7; column++) {
        const n = row * 7 + column
        const kind = n % 5 === 2 ? "b" : n % 8 === 4 ? "m" : "w"
        svg += box(15 + column * 19, 30 + row * 20, 16, 16, kind, 3)
      }
    }
    return svg
  },
  approvals: () => {
    let svg = box(10, 10, 140, 100, "g", 6)
    for (let i = 0; i < 4; i++) {
      svg += box(16, 17 + i * 22, 128, 17, "w", 4)
      svg += box(21, 22 + i * 22, 7, 7, "bl", 3.5)
      svg += box(33, 23 + i * 22, 36, 3.5, "k", 1.75)
      svg += box(33, 29 + i * 22, 22, 2.5, "k2", 1.2)
      svg += box(104, 21 + i * 22, 14, 9, i === 2 ? "k2" : "m", 4.5)
      svg += box(122, 21 + i * 22, 14, 9, i === 2 ? "b" : "g", 4.5)
    }
    return svg
  },
  map: () => {
    let svg = box(10, 10, 140, 100, "g", 6) + box(18, 18, 50, 36, "bl", 8) + box(76, 26, 64, 30, "bl", 10) + box(30, 58, 70, 12, "bl", 6)
    svg += '<path class="u" d="M30 52 C 50 30, 70 60, 96 34 S 124 44, 132 30" fill="none" stroke="#2E5BFF" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6" style="--i:3"/>'
    svg += '<circle class="u b" cx="30" cy="52" r="5" style="--i:1"/><circle class="u m" cx="96" cy="34" r="5" style="--i:4"/><circle class="u b" cx="132" cy="30" r="5" style="--i:6"/>'
    svg += box(16, 78, 128, 26, "w", 6) + box(22, 85, 40, 4, "k", 2) + box(22, 93, 60, 3, "k2", 1.5) + box(116, 84, 22, 12, "b", 6)
    return svg
  },
}

function Thumb({ layout }: { layout: SmithLayout }) {
  thumbTick = 0
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" preserveAspectRatio="xMidYMid meet" dangerouslySetInnerHTML={{ __html: thumbs[layout]() }} />
  )
}

const chipIcon: Record<string, ReactNode> = {
  chart: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="11" width="3.2" height="6" rx=".8" />
      <rect x="8.4" y="6" width="3.2" height="11" rx=".8" />
      <rect x="13.8" y="3" width="3.2" height="14" rx=".8" />
    </svg>
  ),
  table: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2.5" y="3.5" width="15" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2.5 8h15M2.5 12h15M8 8v8.5" stroke="currentColor" strokeWidth="1.6" fill="none" />
    </svg>
  ),
  form: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="3" y="3.5" width="14" height="4.2" rx="1.4" />
      <rect x="3" y="9.4" width="14" height="4.2" rx="1.4" opacity=".55" />
      <rect x="3" y="15.2" width="7" height="2" rx="1" opacity=".35" />
    </svg>
  ),
  button: (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2.5" y="6" width="15" height="8" rx="4" />
      <path d="M11 12l1.6 3.4 1.2-1.2 1.6 2" stroke="#2E5BFF" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  ),
}

function qrCells() {
  const cells: Array<[number, number]> = []
  const block = (x: number, y: number) => {
    for (let row = 0; row < 3; row++) for (let column = 0; column < 3; column++) cells.push([x + column, y + row])
  }
  block(0, 0)
  block(4, 0)
  block(0, 4)
  ;[[3, 3], [3, 1], [3, 5], [5, 3], [4, 5], [6, 6], [4, 4], [6, 4], [1, 3]].forEach(([x, y]) => cells.push([x, y]))
  return cells
}

export function BlocksmithPage() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const linksRef = useRef<HTMLUListElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const hudRef = useRef<HTMLSpanElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const cursorMode = useRef("")
  const [placed, setPlaced] = useState<Record<string, boolean>>({})
  const [rows, setRows] = useState<string[][]>(smith.demo.app.rows.map((row) => [...row]))
  const [tip, setTip] = useState(false)
  const [ping, setPing] = useState(false)
  const [filter, setFilter] = useState<(typeof smith.templates.filters)[number]>("All")
  const [chase, setChase] = useState(false)
  const [prices, setPrices] = useState<number[]>(smith.pricing.tiers.map((tier) => tier.card))
  const [tab, setTab] = useState(0)
  const [form, setForm] = useState<"idle" | "bad" | "sending" | "ok">("idle")
  const [email, setEmail] = useState("")
  const emailRef = useRef<HTMLInputElement>(null)
  const buildRef = useRef<HTMLElement>(null)
  const tabTimer = useRef(0)

  const filled = smith.demo.blocks.filter((block) => placed[block.id]).length
  const complete = filled === smith.demo.blocks.length

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in")
          seen.unobserve(entry.target)
        }
      })
    }, { threshold: 0.15 })
    root.querySelectorAll("[data-reveal]").forEach((node) => seen.observe(node))
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduced
    if (fine) root.classList.add("has-cursor")
    const move = (event: PointerEvent) => {
      const dot = cursorRef.current
      if (dot) {
        dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
        const target = event.target instanceof Element ? event.target : null
        const mode = `cursor is-on${target?.closest("a, button, input, .blk-chip") ? " is-link" : ""}`
        if (mode !== cursorMode.current) {
          cursorMode.current = mode
          dot.className = mode
        }
      }
      const hero = root.querySelector(".hero")?.getBoundingClientRect()
      if (hero && hudRef.current) {
        const x = ((event.clientX - hero.left) / hero.width) * 2 - 1
        const y = -(((event.clientY - hero.top) / hero.height) * 2 - 1)
        hudRef.current.textContent = `X ${x.toFixed(2)}  Y ${y.toFixed(2)}`
      }
    }
    if (fine) window.addEventListener("pointermove", move)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointermove", move)
      seen.disconnect()
    }
  }, [reduced])

  useEffect(() => {
    if (!menu) return
    const list = linksRef.current
    const first = list?.querySelector<HTMLElement>("a")
    first?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(false)
        menuRef.current?.focus()
      }
      if (event.key !== "Tab" || !list) return
      const items = [...list.querySelectorAll<HTMLElement>("a")]
      if (!items.length) return
      const firstLink = items[0]
      const lastLink = items[items.length - 1]
      if (event.shiftKey && document.activeElement === firstLink) {
        event.preventDefault()
        lastLink.focus()
      } else if (!event.shiftKey && document.activeElement === lastLink) {
        event.preventDefault()
        firstLink.focus()
      }
    }
    const onPointer = (event: Event) => {
      if (!(event.target instanceof Node)) return
      if (list?.contains(event.target) || menuRef.current?.contains(event.target)) return
      setMenu(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [menu])

  useEffect(() => {
    const section = buildRef.current
    if (!section || reduced) return
    let seen = false
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry?.isIntersecting ?? false
    }, { threshold: 0.35 })
    watch.observe(section)
    const tick = () => {
      tabTimer.current = window.setTimeout(() => {
        if (seen) setTab((current) => (current + 1) % smith.build.tabs.length)
        tick()
      }, 7200)
    }
    tick()
    return () => {
      clearTimeout(tabTimer.current)
      watch.disconnect()
    }
  }, [reduced])

  useEffect(() => {
    const from = prices
    const to = smith.pricing.tiers.map((tier) => (chase ? tier.chase : tier.card))
    if (reduced) {
      setPrices(to)
      return
    }
    const start = performance.now()
    let frame = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 600)
      const eased = 1 - (1 - t) ** 3
      setPrices(to.map((value, index) => Math.round(from[index] + (value - from[index]) * eased)))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
    // prices is the rolling display; restarting from it is the point of the toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chase, reduced])

  function place(id: string) {
    setPlaced((current) => ({ ...current, [id]: true }))
    setTip(false)
  }

  function onChipDown(event: ReactPointerEvent<HTMLButtonElement>, id: string) {
    if (placed[id] || event.button !== 0) return
    const wrap = event.currentTarget.parentElement
    if (!wrap) return
    const startX = event.clientX
    const startY = event.clientY
    const button = event.currentTarget
    wrap.classList.add("is-drag")
    const move = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 4) button.dataset.dragged = "1"
      wrap.style.transform = `translate(${ev.clientX - startX}px, ${ev.clientY - startY}px)`
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((node) => node instanceof HTMLElement && node.dataset.slot)
      rootRef.current?.querySelectorAll(".slot").forEach((slot) => {
        slot.classList.toggle("is-target", slot === hit && (hit as HTMLElement).dataset.slot === id)
      })
    }
    const up = (ev: PointerEvent) => {
      const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find((node) => node instanceof HTMLElement && node.dataset.slot === id)
      wrap.style.transform = ""
      wrap.classList.remove("is-drag")
      rootRef.current?.querySelectorAll(".slot.is-target").forEach((slot) => slot.classList.remove("is-target"))
      if (hit) place(id)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
  }

  function addName() {
    if (!placed.table) {
      setTip(true)
      return
    }
    setRows((current) => current.some((row) => row[0] === smith.demo.app.extraRow[0]) ? current : [...current, [...smith.demo.app.extraRow]])
    setPing(true)
    window.setTimeout(() => setPing(false), 380)
  }

  function resetDemo() {
    setPlaced({})
    setRows(smith.demo.app.rows.map((row) => [...row]))
    setTip(false)
    setPing(false)
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (form === "sending" || form === "ok") return
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    if (!valid) {
      setForm("bad")
      emailRef.current?.focus()
      return
    }
    setForm("sending")
    window.setTimeout(() => setForm("ok"), 700)
  }

  const app = smith.demo.app
  const mock = smith.build.mocks
  const orderBars = [38, 52, 46, 64, 58, 76, 70, 88, 80, 96, 90, 100]

  return (
    <div ref={rootRef}>
      <a className="skip" href="#top">Skip to content</a>
      <div ref={cursorRef} className="cursor" aria-hidden="true"><span className="cursor-i"><span className="cursor-face" /></span></div>
      <header className={`nav${scrolled ? " is-scrolled" : ""}${menu ? " is-open" : ""}`} data-intro="nav">
        <nav className="nav-pill" aria-label="Primary">
          <a className="brand" href="#top" aria-label="Pitchside home"><Brand />{smith.name}</a>
          <ul className="nav-links" id="nav-links" ref={linksRef}>
            {smith.nav.links.map((link) => (
              <li key={link.href}><a href={link.href} onClick={() => setMenu(false)}>{link.label}</a></li>
            ))}
          </ul>
          <div className="nav-actions">
            <a className="nav-signin" href={smith.nav.signinHref}>{smith.nav.signin}</a>
            <button
              ref={menuRef}
              className="menu-btn"
              type="button"
              aria-expanded={menu}
              aria-controls="nav-links"
              aria-label={menu ? "Close menu" : "Menu"}
              onClick={() => setMenu((open) => !open)}
            >
              <span />
            </button>
            <a className="pill solid sm" href={smith.nav.ctaHref}>{smith.nav.cta}</a>
          </div>
        </nav>
      </header>

      <main id="top">
        <section className="hero" id="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-word" aria-hidden="true">{smith.word}</div>
          <div className="sphere-zone" aria-hidden="true">
            <div className="sphere-anchor" id="sphere-anchor">
              <CricketBall />
            </div>
            <div className="reticle" id="reticle">
              <span className="rt tl" />
              <span className="rt tr" />
              <span className="rt bl" />
              <span className="rt br" />
              <span className="rl rl-a">FIG.01  /  ONE BALL</span>
              <span className="rl rl-b" ref={hudRef}>X 0.00  Y 0.00</span>
            </div>
          </div>
          <div className="hero-scrim" aria-hidden="true" />
          <div className="drift-layer" aria-hidden="true">
            <span className="drift-blk" style={{ left: "58%", top: "22%" }}><i />Form</span>
            <span className="drift-blk g" style={{ left: "74%", top: "38%" }}><i />Ground</span>
            <span className="drift-blk k" style={{ left: "61%", top: "70%" }}><i />Table</span>
          </div>
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="chip" data-intro="eyebrow"><i className="chip-dot" /><span>{smith.hero.eyebrow}</span></span>
              <h1 data-intro="headline"><Rich text={smith.hero.headline} /></h1>
              <p className="hero-sub" data-intro="sub">{smith.hero.sub}</p>
              <div className="hero-cta" data-intro="cta">
                <a className="pill solid blue" href="#start"><span>{smith.hero.cta1}</span><span className="arrow" aria-hidden="true">→</span></a>
                <a className="pill ghost" href="#build">{smith.hero.cta2}</a>
              </div>
              <div className="hero-proof" data-intro="proof">
                <span className="mark-row" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                <span><strong>{smith.hero.proof}</strong><span className="proof-sub">{smith.hero.proofSub}</span></span>
              </div>
            </div>

            <div className="demo" id="demo">
              <div className="demo-top" id="demo-top">
                {smith.demo.blocks.map((block) => (
                  <div className={`chip-wrap cw-${block.id}${placed[block.id] ? " is-placed" : ""}`} key={block.id}>
                    <span className="chip-ghost" />
                    <button
                      className="blk-chip"
                      type="button"
                      disabled={Boolean(placed[block.id])}
                      aria-label={`${block.label} block: drag onto the card, or press Enter to add`}
                      onPointerDown={(event) => onChipDown(event, block.id)}
                      onClick={(event) => {
                        if (event.currentTarget.dataset.dragged === "1") {
                          event.currentTarget.dataset.dragged = ""
                          return
                        }
                        place(block.id)
                      }}
                    >
                      <span className="chip-in">
                        <span className="ci">{chipIcon[block.id]}</span>
                        <span className="cl"><b>{block.label}</b><em>{block.meta}</em></span>
                        <span className="grip" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
                      </span>
                    </button>
                  </div>
                ))}
                <p className={`demo-hint${complete ? " is-done" : ""}`}>
                  <span className="hint-dot" />
                  <span>{complete ? smith.demo.done : smith.demo.hint}</span>
                </p>
              </div>
              <div className={`mock${ping ? " is-ping" : ""}${complete ? " is-complete" : ""}`} role="group" aria-label="The card: drop reads here">
                <div className="mock-bar">
                  <i /><i /><i />
                  <span className="mock-url">{app.url}</span>
                  <span className="mock-status" data-state={complete ? "live" : "draft"}><b /><em>{complete ? app.live : app.draft}</em></span>
                </div>
                <div className="mock-body">
                  <div className="mock-head"><span className="mock-logo" /><strong>{app.name}</strong><span className="mock-count mono">{filled}/4</span></div>
                  <div className={`slot s-chart${placed.chart ? " is-filled" : ""}`} data-slot="chart" aria-label="Form slot">
                    <span className="slot-hint">{app.empty.chart}</span>
                    <div className="blk blk-chart">
                      <div className="bc-head"><span>{app.chartTitle}</span><b>{app.chartValue}</b><i className="delta">{app.chartDelta}</i></div>
                      <div className="bars">{bars.map((height, index) => <i key={height} style={{ ["--h" as string]: `${height}%`, ["--i" as string]: index }} className={index === bars.length - 1 ? "hi" : ""} />)}</div>
                    </div>
                    <button className="rm" type="button" aria-label="Remove Form block" onClick={() => setPlaced((current) => ({ ...current, chart: false }))}>×</button>
                  </div>
                  <div className={`slot s-table${placed.table ? " is-filled" : ""}`} data-slot="table" aria-label="Table slot">
                    <span className="slot-hint">{app.empty.table}</span>
                    <div className="blk blk-table">
                      <div className="tr th">{app.tableCols.map((col) => <span key={col}>{col}</span>)}</div>
                      {rows.map((row, index) => (
                        <div className="tr in" style={{ ["--i" as string]: index }} key={row[0]}>
                          <span className="tn">{row[0]}</span>
                          <span><i className={`st st-${callClass[row[2]] || "new"}`}>{row[1]}</i></span>
                          <span className="num">{row[2]}</span>
                        </div>
                      ))}
                    </div>
                    <button className="rm" type="button" aria-label="Remove Table block" onClick={() => setPlaced((current) => ({ ...current, table: false }))}>×</button>
                  </div>
                  <div className="slot-row">
                    <div className={`slot s-form${placed.form ? " is-filled" : ""}`} data-slot="form" aria-label="Ground slot">
                      <span className="slot-hint">{app.empty.form}</span>
                      <div className="blk blk-form">
                        <b>{app.formTitle}</b>
                        <div className="in"><span className="ph">{app.formName}</span><span className="typed">{app.typedName}</span></div>
                        <div className="in"><span className="ph">{app.formRole}</span><span className="typed t2">{app.typedRole}</span></div>
                      </div>
                      <button className="rm" type="button" aria-label="Remove Ground block" onClick={() => setPlaced((current) => ({ ...current, form: false }))}>×</button>
                    </div>
                    <div className={`slot s-button${placed.button ? " is-filled" : ""}`} data-slot="button" aria-label="Name slot">
                      <span className="slot-hint">{app.empty.button}</span>
                      <div className="blk blk-button">
                        <button className="app-btn" type="button" onClick={addName}>{app.button}<span aria-hidden="true">+</span></button>
                        <span className={`app-tip${tip ? " show" : ""}`}>{app.needTable}</span>
                      </div>
                      <button className="rm" type="button" aria-label="Remove Name block" onClick={() => setPlaced((current) => ({ ...current, button: false }))}>×</button>
                    </div>
                  </div>
                </div>
                <div className="mock-foot"><span className="mono">{app.loc}</span><button className="mock-reset mono" type="button" onClick={resetDemo}>{smith.demo.reset}</button></div>
              </div>
            </div>
          </div>
        </section>

        <section className="teams" aria-label="On the card">
          <div className="container teams-row" data-reveal>
            <p className="teams-label">{smith.teams.label}</p>
            <ul className="teams-list">{smith.teams.names.map((name) => <li key={name}>{name}</li>)}</ul>
          </div>
        </section>

        <section className="stats" aria-label="Pitchside in numbers">
          <div className="container stats-grid" data-reveal>
            {smith.stats.map((stat) => (
              <div className="stat" key={stat.label}><b><Count value={stat.value} /></b><span>{stat.label}</span></div>
            ))}
          </div>
        </section>

        <section className="sec" id="build" ref={buildRef}>
          <div className="container">
            <header className="sec-head" data-reveal>
              <span className="eyebrow">{smith.build.eyebrow}</span>
              <h2><Rich text={smith.build.title} /></h2>
              <p className="sec-sub">{smith.build.sub}</p>
            </header>
            <div className="build" data-reveal>
              <div className="tabs" role="tablist" aria-label="What you can read">
                {smith.build.tabs.map((item, index) => (
                  <button
                    className={`tab${tab === index ? " is-on" : ""}${tab === index && !reduced ? " is-auto" : ""}`}
                    role="tab"
                    id={`tab-${item.id}`}
                    key={item.id}
                    aria-controls={`panel-${item.id}`}
                    aria-selected={tab === index}
                    tabIndex={tab === index ? 0 : -1}
                    onClick={() => setTab(index)}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
                      event.preventDefault()
                      const next = event.key === "ArrowDown" || event.key === "ArrowRight" ? (index + 1) % 3 : (index + 2) % 3
                      setTab(next)
                      document.getElementById(`tab-${smith.build.tabs[next].id}`)?.focus()
                    }}
                  >
                    <span className="tab-n mono">0{index + 1}</span>
                    <span className="tab-body">
                      <strong>{item.label}</strong>
                      <span className="tab-more">
                        <span className="tab-more-in">
                          <span className="tab-title">{item.title}</span>
                          <span className="tab-text">{item.text}</span>
                          <span className="pts">{item.points.map((point) => <span className="pt" key={point}><i className="tick" aria-hidden="true" />{point}</span>)}</span>
                          <span className="tab-blocks">{item.blocks.map((block) => <i className="bchip" key={block}>{block}</i>)}</span>
                        </span>
                      </span>
                    </span>
                    <span className="tab-bar" aria-hidden="true"><i /></span>
                  </button>
                ))}
              </div>
              <div className="panels">
                <div className={`panel${tab === 0 ? " is-on" : ""}`} role="tabpanel" id="panel-coach" aria-labelledby="tab-coach" hidden={tab !== 0}>
                  <div className="m-frame m-ops">
                    <aside className="m-side" aria-hidden="true"><span className="m-logo" /><i className="on" /><i /><i /><i /><i className="end" /></aside>
                    <div className="m-main">
                      <div className="m-top"><strong>The card</strong><span className="m-pill mono">Today</span><span className="m-avatar" aria-hidden="true" /></div>
                      <div className="m-kpis">
                        {mock.kpis.map((kpi, index) => (
                          <div className="kpi" style={{ ["--i" as string]: index }} key={kpi.label}>
                            <span>{kpi.label}</span><b><Count value={kpi.value} /></b>
                          </div>
                        ))}
                      </div>
                      <div className="m-split">
                        <div className="m-card m-chartc">
                          <div className="m-ch"><span>Names, last 12 games</span><i className="delta">+9%</i></div>
                          <div className="bars">{orderBars.map((height, index) => <i key={index} style={{ ["--h" as string]: `${height}%`, ["--i" as string]: index }} className={index === orderBars.length - 1 ? "hi" : ""} />)}</div>
                        </div>
                        <div className="m-card m-tablec">
                          <div className="m-ch"><span>The XI</span><i className="dot-live mono"><b />live</i></div>
                          {mock.orders.map((row, index) => (
                            <div className="tr" style={{ ["--i" as string]: index }} key={row[0]}>
                              <span className="mono">{row[0]}</span>
                              <span className="tn">{row[1]}</span>
                              <span><i className={`st st-${callClass[row[2]] || "new"}`}>{row[2]}</i></span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`panel${tab === 1 ? " is-on" : ""}`} role="tabpanel" id="panel-plan" aria-labelledby="tab-plan" hidden={tab !== 1}>
                  <div className="m-frame m-portal">
                    <div className="m-pbar"><span className="m-logo mint" /><strong>{mock.portalName}</strong><span className="mono m-url">replay.pitchside/mi-rr</span><span className="m-avatar" aria-hidden="true" /></div>
                    <div className="m-pbody">
                      <div className="m-welcome"><h4>{mock.portalGreeting}</h4><span className="mono">{mock.portalMeta}</span></div>
                      <div className="m-pgrid">
                        <div className="m-card">
                          <div className="m-ch"><span>Phases</span></div>
                          {mock.projects.map((project, index) => (
                            <div className="prog" style={{ ["--i" as string]: index, ["--p" as string]: `${project.pct}%` }} key={project.name}>
                              <div className="prog-t"><span>{project.name}</span><b className="mono">{project.pct}%</b></div>
                              <div className="prog-b"><i /></div>
                            </div>
                          ))}
                        </div>
                        <div className="m-col">
                          <div className="m-card">
                            <div className="m-ch"><span>The card</span></div>
                            {mock.invoices.map((row, index) => (
                              <div className="inv" style={{ ["--i" as string]: index }} key={row[0]}>
                                <span className="mono">{row[0]}</span><b>{row[1]}</b>
                                <span className={`pay${index === 0 ? " paid" : ""}`}>{index === 0 ? "Bowled" : "Chase"}</span>
                              </div>
                            ))}
                          </div>
                          <div className="m-card chat">
                            <div className="bubble them">{mock.message}</div>
                            <div className="bubble me">{mock.reply}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={`panel${tab === 2 ? " is-on" : ""}`} role="tabpanel" id="panel-stakes" aria-labelledby="tab-stakes" hidden={tab !== 2}>
                  <div className="m-frame m-mobile">
                    <div className="phone">
                      <span className="notch" aria-hidden="true" />
                      <div className="ph-screen">
                        <div className="ph-top"><span className="mono">9:41</span><span className="ph-sig" aria-hidden="true"><i /><i /><i /></span></div>
                        <h4>{mock.appName}</h4>
                        <p className="mono">Wankhede, the chase</p>
                        <div className="ph-list">
                          {mock.tasks.map((task, index) => (
                            <div className="task" style={{ ["--i" as string]: index }} key={task}>
                              <span className="cb"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4l2.3 2.3 4.7-5" /></svg></span>
                              <span>{task}</span>
                            </div>
                          ))}
                        </div>
                        <div className="ph-fab" aria-hidden="true">+</div>
                        <div className="ph-tabs" aria-hidden="true"><i className="on" /><i /><i /><i /></div>
                      </div>
                    </div>
                    <div className="m-float push"><span className="push-ic" aria-hidden="true" /><div><b>{mock.push.title}</b><span>{mock.push.text}</span></div><em className="mono">now</em></div>
                    <div className="m-float qr">
                      <svg viewBox="0 0 7 7" aria-hidden="true">{qrCells().map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}</svg>
                      <div><b>Open it on the day</b><span className="mono">Coach, plan, chase</span></div>
                    </div>
                    <div className="m-float shipped"><i className="ok-dot" /><span className="mono">RR won by 30</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec-tint" id="templates">
          <div className="container">
            <header className="sec-head row" data-reveal>
              <div>
                <span className="eyebrow">{smith.templates.eyebrow}</span>
                <h2><Rich text={smith.templates.title} /></h2>
                <p className="sec-sub">{smith.templates.sub}</p>
              </div>
              <div className="filters" role="group" aria-label="Filter reads">
                {smith.templates.filters.map((item) => (
                  <button key={item} type="button" className="fbtn" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>
                ))}
              </div>
            </header>
            <div className="tpl-grid">
              {smith.templates.items.filter((item) => filter === "All" || item.kind === filter).map((item) => (
                <article className="tpl is-in" data-kind={item.kind} key={item.name}>
                  <a className="tpl-a" href={item.href} aria-label={`${smith.templates.use}: ${item.name}`}>
                    <div className="tpl-thumb"><Thumb layout={item.layout} /></div>
                    <div className="tpl-body">
                      <div className="tpl-top"><h3>{item.name}</h3><span className="tpl-kind mono">{item.kind}</span></div>
                      <p>{item.text}</p>
                      <div className="tpl-foot"><span className="mono">{item.blocks} blocks</span><span className="tpl-use">{smith.templates.use} <i aria-hidden="true">→</i></span></div>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" id="integrations">
          <div className="container integ">
            <div className="integ-copy" data-reveal>
              <span className="eyebrow">{smith.integrations.eyebrow}</span>
              <h2><Rich text={smith.integrations.title} /></h2>
              <p className="sec-sub">{smith.integrations.sub}</p>
              <ul className="ticks">{smith.integrations.points.map((point) => <li key={point}><i className="tick" aria-hidden="true" />{point}</li>)}</ul>
              <pre className="snippet" aria-hidden="true">
                {smith.integrations.snippet.map((line) => <span key={line}>{line}</span>)}
              </pre>
            </div>
            <div className="integ-board" data-reveal>
              <div className="board-bar"><span className="mono"><i className="ok-dot" />sync: the replay</span><span className="mono">12 facts</span></div>
              <div className="board-grid">
                {smith.integrations.items.map((item, index) => (
                  <div className="itile" style={{ ["--i" as string]: index }} key={item.name}>
                    <span className="ig">{item.glyph}</span>
                    <b>{item.name}</b>
                    <em>{item.kind}</em>
                    <i className="sync" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="sec sec-tint" id="pricing">
          <div className="container">
            <header className="sec-head center" data-reveal>
              <span className="eyebrow">{smith.pricing.eyebrow}</span>
              <h2><Rich text={smith.pricing.title} /></h2>
              <p className="sec-sub">{smith.pricing.sub}</p>
              <div className="bill" role="group" aria-label="Which numbers">
                <button type="button" className="bbtn" aria-pressed={!chase} onClick={() => setChase(false)}>{smith.pricing.card}</button>
                <button type="button" className="bbtn" aria-pressed={chase} onClick={() => setChase(true)}>{smith.pricing.chase}<i className="save">{smith.pricing.save}</i></button>
              </div>
            </header>
            <div className="price-grid">
              {smith.pricing.tiers.map((tier, index) => (
                <article className={`plan${"featured" in tier && tier.featured ? " featured" : ""}`} data-reveal key={tier.name}>
                  {"badge" in tier && tier.badge ? <span className="plan-badge mono">{tier.badge}</span> : null}
                  <h3>{tier.name}</h3>
                  <p className="plan-blurb">{tier.blurb}</p>
                  <div className="plan-price">
                    <b>{prices[index]}</b>
                    <span className="per">{chase ? smith.pricing.perChase : smith.pricing.perCard}</span>
                  </div>
                  <a className={`pill ${"featured" in tier && tier.featured ? "solid blue" : "ghost"}`} href={tier.href}>{tier.cta}<span className="arrow" aria-hidden="true">→</span></a>
                  <ul>{tier.features.map((feature) => <li key={feature}><i className="tick" aria-hidden="true" />{feature}</li>)}</ul>
                </article>
              ))}
            </div>
            <p className="price-note" data-reveal><span>{smith.pricing.note}</span> <a href={smith.pricing.noteHref}>{smith.pricing.noteLink}</a></p>
          </div>
        </section>

        <section className="cta" id="start">
          <div className="container">
            <div className="cta-card" data-reveal>
              <div className="cta-blocks" aria-hidden="true">
                {Array.from({ length: 14 * 8 }, (_, index) => {
                  const n = Math.abs(Math.sin((index + 1) * 12.9898) * 43758.5453) % 1
                  const kind = n > 0.93 ? "mint pulse" : n > 0.8 ? "lite pulse" : n > 0.5 ? "lite" : ""
                  return <i key={index} className={kind} style={{ ["--d" as string]: `${(n * 6).toFixed(2)}s` }} />
                })}
              </div>
              <div className="cta-inner">
                <h2><Rich text={smith.cta.title} /></h2>
                <p>{smith.cta.sub}</p>
                <form className={`cta-form${form === "bad" ? " is-bad" : ""}${form === "ok" ? " is-ok" : ""}`} noValidate onSubmit={submit}>
                  <label className="sr" htmlFor="cta-email">Email</label>
                  <div className="cta-row">
                    <input
                      ref={emailRef}
                      id="cta-email"
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder={smith.cta.placeholder}
                      value={email}
                      aria-invalid={form === "bad"}
                      disabled={form === "ok" || form === "sending"}
                      onChange={(event) => {
                        setEmail(event.target.value)
                        if (form === "bad") setForm("idle")
                      }}
                      onBlur={() => {
                        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) setForm("bad")
                      }}
                    />
                    <button className="pill solid" type="submit" disabled={form === "sending" || form === "ok"}>
                      <span>{form === "sending" ? smith.cta.sending : smith.cta.button}</span>
                      <span className="arrow" aria-hidden="true">→</span>
                    </button>
                  </div>
                  <p className={`cta-msg${form === "bad" ? " bad" : ""}${form === "ok" ? " ok" : ""}`} role="status" aria-live="polite">
                    {form === "bad" ? smith.cta.invalid : form === "ok" ? smith.cta.success : ""}
                  </p>
                </form>
                <p className="cta-fine">{smith.cta.fine}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="container foot-grid">
          <div className="foot-brand">
            <a className="brand" href="#top"><Brand />{smith.name}</a>
            <p>{smith.footer.tagline}</p>
          </div>
          <div className="foot-cols">
            {smith.footer.cols.map((col) => (
              <nav aria-label={col.title} key={col.title}>
                <h3>{col.title}</h3>
                <ul>{col.links.map((link) => <li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="container foot-legal">
          <span>{smith.footer.legal}</span>
          <span className="mono">{smith.footer.status} <i className="ok-dot" /></span>
        </div>
      </footer>
    </div>
  )
}

function Count({ value }: { value: number }) {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(reduced ? value : 0)
  useEffect(() => {
    if (reduced) {
      setShown(value)
      return
    }
    const node = ref.current
    if (!node) return
    let frame = 0
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      watch.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 1100)
        setShown(Math.round(value * (1 - (1 - t) ** 3)))
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    }, { threshold: 0.4 })
    watch.observe(node)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
    }
  }, [reduced, value])
  return <span ref={ref}>{shown.toLocaleString("en-US")}</span>
}
