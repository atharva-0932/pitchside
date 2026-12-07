"use client"

import { motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { ReplayBadge } from "@/components/replay-badge"
import { moments, replay } from "@/lib/match"

export function LandingOverlay() {
  const reduced = useReducedMotion()

  return (
    <div className="relative z-10 flex h-full flex-col">
      <header className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <Link href="/" className="font-display text-2xl tracking-[0.14em]">
          PITCHSIDE
        </Link>
        <ReplayBadge />
      </header>

      <div className="flex flex-1 flex-col justify-end px-5 pb-5 sm:justify-center sm:px-10 sm:pb-8">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
          className="max-w-xl"
        >
          <p className="text-[0.72rem] font-medium tracking-[0.22em] text-floodlight uppercase">
            {replay.matchNumber} · {replay.venue}
          </p>
          <h1 className="font-display mt-2 text-[clamp(3.3rem,6.2vw,6.4rem)] leading-[0.84] font-semibold tracking-tight">
            Decide
            <span className="block text-floodlight">calmly.</span>
          </h1>
          <p className="mt-5 max-w-sm text-lg leading-7 text-foreground/90">
            {replay.pitch}
          </p>
          <p className="mt-6 flex items-end gap-3 font-display text-5xl leading-none tabular-nums sm:text-6xl">
            <span>{replay.home}</span>
            <span className="pb-1 text-2xl text-floodlight">vs</span>
            <span>{replay.away}</span>
            <span className="pb-1 font-sans text-sm font-medium tracking-normal text-muted-foreground">
              {replay.date}
            </span>
          </p>
        </motion.div>
      </div>

      {reduced ? null : (
        <a
          href="#shot"
          className="mb-2 block text-center text-[0.65rem] tracking-[0.22em] text-live uppercase"
        >
          Scroll the shot
        </a>
      )}
      <nav aria-label="Match day" className="px-5 pb-5 sm:px-8 sm:pb-8">
        <ul className="grid grid-cols-3 gap-2 sm:gap-3">
          {moments.map((moment, index) => (
            <motion.li
              key={moment.href}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 320, damping: 28, delay: 0.12 + index * 0.07 }
              }
            >
              <Link
                href={moment.href}
                className="group flex h-full flex-col rounded-2xl border border-white/10 bg-background/50 px-3 py-3 backdrop-blur-md transition-colors hover:border-floodlight/70 hover:bg-background/75 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-4"
              >
                <span className="font-display text-xl text-floodlight tabular-nums sm:text-2xl">
                  0{index + 1}
                </span>
                <span className="mt-2 text-[0.62rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  {moment.when}
                </span>
                <span className="font-display mt-1 text-xl leading-none font-semibold sm:text-3xl">
                  {moment.label}
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
