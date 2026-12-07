"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { ReplayBadge } from "@/components/replay-badge"
import { moments } from "@/lib/match"

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
      <i className="b" />
    </span>
  )
}

export function MatchNav() {
  const pathname = usePathname()
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const linksRef = useRef<HTMLUListElement>(null)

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

  return (
    <header className={`nav is-scrolled${menu ? " is-open" : ""}`}>
      <nav className="nav-pill" aria-label="Primary">
        <Link className="brand" href="/" aria-label="Pitchside home">
          <BrandMark />
          Pitchside
        </Link>
        <ul className="nav-links" id="nav-links" ref={linksRef}>
          {moments.map((moment) => {
            const current = pathname === moment.href
            return (
              <li key={moment.href}>
                <Link
                  href={moment.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  {moment.label}
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="nav-actions">
          <ReplayBadge />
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
        </div>
      </nav>
    </header>
  )
}
