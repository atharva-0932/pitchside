"use client"

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { useReducedMotion } from "motion/react"
import {
  landing,
  rankRows,
  type LayerKey,
} from "@/lib/landing-copy"
import { ShotStage } from "@/components/landing/shot-stage"
import "./contour.css"

const layerKeys: LayerKey[] = ["form", "ground", "stakes"]

const brandMark = (
  <svg className="brand-mark" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M15.5 3.5l-7 13" strokeLinecap="round" />
    <path d="M7.2 15.2h3.1l1.7 4.3H9.6L8.2 16.4H7.2z" fill="currentColor" stroke="none" />
    <circle cx="17.2" cy="17.2" r="2.1" fill="currentColor" stroke="none" />
  </svg>
)

function plain(text: string) {
  return text.replaceAll("*", "")
}

function Words({ text, start = 0.45 }: { text: string; start?: number }) {
  const tokens = text.split(/(\s+)/)
  let word = 0
  return tokens.map((token, index) => {
    if (/^\s+$/.test(token)) return <span key={index}>{token}</span>
    const italic = token.startsWith("*") && token.endsWith("*")
    const label = italic ? token.slice(1, -1) : token
    const delay = `${start + word * 0.07}s`
    word += 1
    const inner = (
      <span className="w" style={{ animationDelay: delay }}>
        {label}
      </span>
    )
    return (
      <span className="w-mask" key={index}>
        {italic ? <em>{inner}</em> : inner}
      </span>
    )
  })
}

export function ContourPage() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const rankBody = useRef<HTMLDivElement>(null)
  const tops = useRef<Map<string, number>>(new Map())
  const [ready, setReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const menuPanel = useRef<HTMLDivElement>(null)
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    form: true,
    ground: false,
    stakes: false,
  })
  const [focusId, setFocusId] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const formRef = useRef<HTMLFormElement>(null)
  const ranked = rankRows(layers)
  const rankKey = ranked.map((row) => `${row.id}:${row.score}`).join("|")
  const activeNames = landing.layers.items.filter((item) => layers[item.key]).map((item) => item.name.toUpperCase())

  useEffect(() => {
    if (reduced) return
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [reduced])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const nodes = [...root.querySelectorAll<HTMLElement>("[data-reveal]")]
    if (reduced) return
    nodes.forEach((node) => {
      node.style.opacity = "0"
      node.style.transform = "translateY(28px)"
    })
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const node = entry.target as HTMLElement
          const delay = Number(node.dataset.revealDelay || 0)
          if (entry.isIntersecting) {
            node.style.transition = `opacity .9s cubic-bezier(.22,1,.36,1) ${delay}s, transform .9s cubic-bezier(.22,1,.36,1) ${delay}s`
            node.style.opacity = "1"
            node.style.transform = "none"
          } else if (entry.boundingClientRect.top > 0) {
            node.style.transition = "none"
            node.style.opacity = "0"
            node.style.transform = "translateY(28px)"
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [reduced])

  useEffect(() => {
    if (reduced) {
      rootRef.current?.querySelectorAll<HTMLElement>("[data-count]").forEach((node) => {
        const value = Number(node.dataset.count || 0)
        const decimals = Number(node.dataset.decimals || 0)
        node.textContent = `${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${node.dataset.suffix || ""}`
      })
      return
    }
    const nodes = [...(rootRef.current?.querySelectorAll<HTMLElement>("[data-count]") ?? [])]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const node = entry.target as HTMLElement
          const target = Number(node.dataset.count || 0)
          const decimals = Number(node.dataset.decimals || 0)
          const suffix = node.dataset.suffix || ""
          const start = performance.now()
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / 1600)
            const eased = 1 - (1 - t) ** 3
            const value = target * eased
            node.textContent = `${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`
            if (t < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
          observer.unobserve(node)
        }
      },
      { threshold: 0.4 },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [reduced])

  useEffect(() => {
    const coords = rootRef.current?.querySelector(".coords")
    if (!coords) return
    let hud = false
    let swapping = false
    const onScroll = () => {
      const next = window.scrollY > window.innerHeight * 0.55
      if (next === hud || swapping) return
      if (reduced) {
        hud = next
        coords.classList.toggle("hud", next)
        return
      }
      swapping = true
      coords.classList.add("swap")
      window.setTimeout(() => {
        hud = next
        coords.classList.toggle("hud", next)
        coords.classList.remove("swap")
        swapping = false
        onScroll()
      }, 260)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [reduced])

  useEffect(() => {
    if (!menuOpen) return
    const panel = menuPanel.current
    const button = menuBtn.current
    const links = [...(panel?.querySelectorAll<HTMLElement>("a") ?? [])]
    links[0]?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        button?.focus()
        return
      }
      if (event.key !== "Tab" || links.length === 0) return
      const first = links[0]
      const last = links[links.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panel?.contains(target) && !button?.contains(target)) setMenuOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
    }
  }, [menuOpen])

  useLayoutEffect(() => {
    const body = rankBody.current
    if (!body || reduced) {
      tops.current = new Map(
        [...(body?.querySelectorAll<HTMLElement>(".tr") ?? [])].map((row) => [row.dataset.id || "", row.getBoundingClientRect().top]),
      )
      return
    }
    const rows = [...body.querySelectorAll<HTMLElement>(".tr")]
    rows.forEach((row, index) => {
      const id = row.dataset.id || ""
      const previous = tops.current.get(id)
      const next = row.getBoundingClientRect().top
      if (previous != null && Math.abs(previous - next) > 1) {
        row.animate([{ transform: `translateY(${previous - next}px)` }, { transform: "translateY(0)" }], {
          duration: 700,
          delay: index * 12,
          easing: "cubic-bezier(.22,1,.36,1)",
        })
      }
      const bar = row.querySelector<HTMLElement>(".score-bar i")
      if (bar) {
        bar.animate([{ transform: "scaleX(0)" }, { transform: bar.style.transform || "scaleX(1)" }], {
          duration: 800,
          easing: "cubic-bezier(.22,1,.36,1)",
        })
      }
    })
    tops.current = new Map(rows.map((row) => [row.dataset.id || "", row.getBoundingClientRect().top]))
  }, [rankKey, reduced])

  function go(href: string) {
    if (!href.startsWith("#")) return
    const id = href.slice(1)
    const target = document.getElementById(id)
    if (!target) return
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
  }

  function onNav(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (!href.startsWith("#")) return
    event.preventDefault()
    setMenuOpen(false)
    go(href)
  }

  function toggleLayer(key: LayerKey) {
    setLayers((current) => ({ ...current, [key]: !current[key] }))
  }

  function validate(form: HTMLFormElement) {
    const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? ""
    const next: Record<string, string> = {}
    if (value("name").length < 2) next.name = landing.demo.errors.name
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value("email"))) next.email = landing.demo.errors.email
    if (value("company").length < 2) next.company = landing.demo.errors.company
    return next
  }

  function onBlur(name: string) {
    const form = formRef.current
    if (!form) return
    const next = validate(form)
    setErrors((current) => ({ ...current, [name]: next[name] ?? "" }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const next = validate(form)
    setErrors(next)
    const first = layerKeys.length && Object.keys(next)[0]
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true)
    await new Promise((resolve) => setTimeout(resolve, 700))
    setSending(false)
    setDone(true)
  }

  useEffect(() => {
    if (!done) return
    rootRef.current?.querySelector<HTMLElement>("#demo-success h3")?.focus()
  }, [done])

  const shown = reduced || ready

  return (
    <div ref={rootRef} className={shown && !reduced ? "contour is-ready" : "contour booting"}>
      <a className="skip" href="#top" onClick={(event) => onNav(event, "#top")}>
        Skip to content
      </a>
      <ShotStage layers={layers} reduced={reduced} />

      <header className="nav" data-intro="nav">
        <nav className="nav-bar" aria-label="Primary">
          <a className="brand" href="#top" aria-label="Pitchside home" onClick={(event) => onNav(event, "#top")}>
            {brandMark}
            <span className="brand-name">{landing.name}</span>
          </a>
          <ul className="nav-links">
            {landing.nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={(event) => onNav(event, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-right">
            <a className="pill solid sm" href="#demo" onClick={(event) => onNav(event, "#demo")}>
              {landing.nav.cta}
            </a>
            <button
              ref={menuBtn}
              className="menu-btn"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="menu-panel"
              aria-label="Menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
            </button>
          </div>
        </nav>
        <div ref={menuPanel} className="menu-panel" id="menu-panel" hidden={!menuOpen}>
          {landing.nav.links.map((link) => (
            <a key={link.href} href={link.href} onClick={(event) => onNav(event, link.href)}>
              {link.label}
            </a>
          ))}
        </div>
      </header>

      <aside className="coords" aria-label="The shot">
        <div className="coords-in" data-intro="proof">
          <span className="k">SHOT</span><span className="v v-view" id="c-shot">STANCE</span>
          <span className="k">BALL</span><span className="v" id="c-ball">COMING</span>
          <span className="k">FOOT</span><span className="v" id="c-foot">SET</span>
        </div>
      </aside>

      <main id="top">
        <section className="hero">
          <div className="container hero-inner">
            <span className="chip mono" data-intro="eyebrow">{landing.hero.eyebrow}</span>
            <h1 data-hero-headline aria-label={plain(landing.hero.headline)}>
              <Words text={landing.hero.headline} />
            </h1>
            <p className="sub" data-intro="sub">{landing.hero.sub}</p>
            <div className="cta-row" data-intro="cta">
              <a className="pill solid" href="#demo" onClick={(event) => onNav(event, "#demo")}>
                <span>{landing.hero.cta1}</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a className="pill ghost" href="#sample" onClick={(event) => onNav(event, "#sample")}>
                <span>{landing.hero.cta2}</span>
              </a>
            </div>
          </div>
          <div className="hero-foot mono" data-intro="proof" aria-hidden="true">
            <span className="hint"><i className="hint-line" /><span>{landing.hero.hintScroll}</span></span>
            <span className="hint-scale">{landing.hero.hintScale}</span>
          </div>
        </section>

        <section className="layers" id="layers">
          <div className="container layers-grid">
            <div className="layers-copy">
              <p className="eyebrow mono" data-reveal>{landing.layers.eyebrow}</p>
              <h2 data-reveal aria-label={plain(landing.layers.title)}>
                <Rich text={landing.layers.title} />
              </h2>
              <p className="lede" data-reveal>{landing.layers.sub}</p>
              <div className="layer-list">
                {landing.layers.items.map((item, index) => (
                  <div className={`layer-row${layers[item.key] ? " is-on" : ""}`} data-reveal data-reveal-delay={index * 0.08} key={item.key}>
                    <span className="layer-idx mono">0{index + 1}</span>
                    <div className="layer-body">
                      <div className="layer-head">
                        <span className={`swatch dot-${item.key === "form" ? "terrain" : item.key === "ground" ? "sun" : "grid"}`} aria-hidden="true" />
                        <h3>{item.name}</h3>
                        <span className="mono-label">{item.tag}</span>
                      </div>
                      <p>{item.desc}</p>
                    </div>
                    <button
                      className="switch"
                      type="button"
                      role="switch"
                      aria-checked={layers[item.key]}
                      aria-label={`${item.name} layer`}
                      onClick={() => toggleLayer(item.key)}
                    >
                      <span className="switch-knob" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="legend" data-reveal aria-live="polite">
              <span className="mono-label">{landing.layers.legendIdle}</span>
              <b className="mono">{activeNames.length ? activeNames.join(" + ") : "NONE"}</b>
              <div
                className="ramp"
                aria-hidden="true"
                data-terrain={String(layers.form)}
                data-sun={String(layers.ground)}
                data-grid={String(layers.stakes)}
              >
                <i />
              </div>
              <div className="ramp-labels mono" aria-hidden="true"><span>LOW</span><span>HIGH</span></div>
            </div>
          </div>
        </section>

        <div className="deck" id="deck">
          <section className="sample" id="sample">
            <div className="map-gap" aria-hidden="true">
              <span className="gap-label mono">{landing.sample.flyover}</span>
            </div>
            <div className="container">
              <p className="eyebrow mono scrim" data-reveal>{landing.sample.eyebrow}</p>
              <div className="sec-head scrim">
                <h2 data-reveal aria-label={plain(landing.sample.title)}>
                  <Rich text={landing.sample.title} />
                </h2>
                <p className="lede" data-reveal>{landing.sample.sub}</p>
              </div>
              <div className="rank" data-reveal>
                <div className="rank-bar mono">
                  <span>{landing.sample.region}</span>
                  <span className="rank-scoring">
                    <em>{landing.sample.scoring}</em>{" "}
                    <b id="rank-scoring" className={activeNames.length ? undefined : "is-empty"}>
                      {activeNames.length ? activeNames.join(" + ") : landing.sample.none}
                    </b>
                  </span>
                </div>
                <div className="rank-scroll">
                  <div className="rank-table" role="table" aria-label="Sample XI, ranked">
                    <div className="tr th" role="row">
                      {landing.sample.cols.map((col, index) => (
                        <span role="columnheader" className={`c${index}`} key={col}>{col}</span>
                      ))}
                    </div>
                    <div
                      ref={rankBody}
                      role="rowgroup"
                      aria-live="polite"
                      onPointerLeave={(event) => {
                        if (event.pointerType === "touch") return
                        setFocusId(null)
                      }}
                    >
                      {ranked.map((row, index) => (
                        <div
                          key={row.id}
                          className={`tr${index === 0 && row.score ? " is-top" : ""}${index < 3 ? " is-pin" : ""}${row.id === focusId ? " is-focus" : ""}`}
                          role="row"
                          tabIndex={0}
                          data-id={row.id}
                          onPointerEnter={(event) => {
                            if (event.pointerType === "touch") return
                            setFocusId(row.id)
                          }}
                          onFocus={() => setFocusId(row.id)}
                          onClick={() => setFocusId((current) => (current === row.id ? null : row.id))}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault()
                              setFocusId((current) => (current === row.id ? null : row.id))
                            }
                          }}
                        >
                          <span role="cell" className="c0 mono">
                            {String(index + 1).padStart(2, "0")}
                            {index < 3 ? <i className="pin" aria-hidden="true" /> : null}
                          </span>
                          <span role="cell" className="c1"><b className="mono">{row.id}</b><i>{row.place}</i></span>
                          <span role="cell" className="c2 mono">{row.role}</span>
                          <span role="cell" className="c3 mono">{row.form}</span>
                          <span role="cell" className="c4 mono">{row.ground}</span>
                          <span role="cell" className="c5 mono">{row.stakes}</span>
                          <span role="cell" className="c6">
                            <span className={`zone zone-${row.call.toLowerCase()}`}>{row.call}</span>
                          </span>
                          <span role="cell" className="c7">
                            <span className="score-bar"><i style={{ transform: `scaleX(${row.score / 100})` }} /></span>
                            <b className="mono">{row.score || "–"}</b>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="foot mono">{landing.sample.footnote}</p>
              </div>
            </div>
          </section>

          <section className="numbers" id="numbers">
            <div className="container">
              <p className="eyebrow mono scrim" data-reveal>{landing.numbers.eyebrow}</p>
              <h2 className="narrow scrim" data-reveal aria-label={plain(landing.numbers.title)}>
                <Rich text={landing.numbers.title} />
              </h2>
              <div className="stats">
                {landing.numbers.stats.map((stat, index) => (
                  <div className="stat" data-reveal data-reveal-delay={index * 0.07} key={stat.label}>
                    <div className="stat-num">
                      <span data-count={stat.value} data-decimals={stat.decimals} data-suffix={stat.suffix}>0</span>
                    </div>
                    <p>{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="logos-wrap" data-reveal>
                <span className="mono-label scrim">{landing.numbers.logosLabel}</span>
                <ul className="logos">
                  {landing.numbers.logos.map((logo) => (
                    <li className={`logo logo-${logo.style}`} key={logo.name}>{logo.name}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="demo" id="demo">
            <div className="container demo-grid">
              <div className="demo-copy scrim">
                <p className="eyebrow mono" data-reveal>{landing.demo.eyebrow}</p>
                <h2 data-reveal aria-label={plain(landing.demo.title)}>
                  <Rich text={landing.demo.title} />
                </h2>
                <p className="lede" data-reveal>{landing.demo.sub}</p>
                <ol className="steps" data-reveal>
                  {landing.demo.steps.map((step, index) => (
                    <li key={step}><span className="mono">0{index + 1}</span>{step}</li>
                  ))}
                </ol>
              </div>
              <div className={`demo-card${done ? " is-done" : ""}`} data-reveal>
                {done ? (
                  <div className="success" id="demo-success">
                    <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="24" cy="24" r="20" />
                      <circle cx="24" cy="24" r="12" opacity=".5" />
                      <path d="M17 24.5l5 5 9-11" stroke="var(--accent)" strokeWidth="2.4" />
                    </svg>
                    <h3 tabIndex={-1}>{landing.demo.successTitle}</h3>
                    <p>{landing.demo.successBody}</p>
                  </div>
                ) : (
                  <form ref={formRef} id="demo-form" noValidate onSubmit={onSubmit}>
                    <Field label={landing.demo.fields.name} name="name" autoComplete="name" error={errors.name} onBlur={() => onBlur("name")} />
                    <Field label={landing.demo.fields.email} name="email" type="email" autoComplete="email" inputMode="email" error={errors.email} onBlur={() => onBlur("email")} />
                    <Field label={landing.demo.fields.company} name="company" autoComplete="organization" error={errors.company} onBlur={() => onBlur("company")} />
                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="f-use">{landing.demo.fields.useCase}</label>
                        <select id="f-use" name="useCase" defaultValue="">
                          <option value="" disabled>Select one</option>
                          {landing.demo.useCases.map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </div>
                      <Field label={landing.demo.fields.region} name="region" placeholder="e.g. MI" />
                    </div>
                    <button className="pill solid submit" type="submit" disabled={sending}>
                      <span>{sending ? `${landing.demo.sending}…` : landing.demo.submit}</span>
                      <b className="arrow" aria-hidden="true">↗</b>
                    </button>
                    <p className="foot mono">{landing.demo.privacy}</p>
                  </form>
                )}
              </div>
            </div>
          </section>

          <footer className="footer" id="docs">
            <div className="container footer-grid">
              <div className="footer-brand">
                <a className="brand" href="#top" aria-label="Pitchside top" onClick={(event) => onNav(event, "#top")}>
                  {brandMark}
                  <span className="brand-name">{landing.name}</span>
                </a>
                <p>{landing.footer.note}</p>
              </div>
              <div className="footer-cols">
                {landing.footer.columns.map((column) => (
                  <div key={column.title}>
                    <h3 className="mono-label">{column.title}</h3>
                    <ul>
                      {column.links.map((link) => (
                        <li key={link.label}>
                          <a href={link.href} onClick={(event) => onNav(event, link.href)}>{link.label}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="container legal mono">
              <span>{landing.footer.legal}</span>
              <span>{landing.footer.coord}</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  )
}

function Field({
  label,
  name,
  error,
  onBlur,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
}: {
  label: string
  name: string
  error?: string
  onBlur?: () => void
  type?: string
  autoComplete?: string
  inputMode?: "email" | "text"
  placeholder?: string
}) {
  const id = `f-${name}`
  return (
    <div className={`field${error ? " has-error" : ""}`} data-field={name}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        onBlur={onBlur}
      />
      <span className="err" id={`${id}-err`} role="alert">{error}</span>
    </div>
  )
}

function Rich({ text }: { text: string }) {
  return text.split(/(\*[^*]+\*)/g).map((part, index) =>
    part.startsWith("*") && part.endsWith("*") ? <em key={index}>{part.slice(1, -1)}</em> : <span key={index}>{part}</span>,
  )
}
