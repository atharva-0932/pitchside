"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import {
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"
import Link from "next/link"

const beats = [
  {
    phase: "Stance",
    kicker: "What Pitchside is",
    title: "A match-day companion",
    body: "For the minutes before the toss, when you know the game and still don't want to guess. It explains the choice. It never builds the team.",
    href: "/coach",
    cta: "Meet the coach",
  },
  {
    phase: "Backlift",
    kicker: "Before the toss",
    title: "The numbers, not a tip",
    body: "Team Coach puts recent form, this ground, and the pitch report in one place. Ask why one player over another. Every figure opens the rows it came from.",
    href: "/coach",
    cta: "Open Team Coach",
  },
  {
    phase: "Contact",
    kicker: "At the toss",
    title: "The plan meets the ball",
    body: "Write it in plain words before the toss. When the playing XIs are named, Pitchside applies it and gives you a receipt for every change.",
    href: "/plan",
    cta: "Write a Toss Plan",
  },
  {
    phase: "Follow through",
    kicker: "During the chase",
    title: "What the ball is worth",
    body: "Stakes reads the points table after every ball, net run rate included, so you can see what the chase is worth without doing the sum yourself.",
    href: "/stakes",
    cta: "See the stakes",
  },
] as const

function useSvgTransform(
  ref: RefObject<SVGGElement | null>,
  build: () => string,
  values: MotionValue<number>[],
) {
  useEffect(() => {
    const apply = () => {
      ref.current?.setAttribute("transform", build())
    }
    apply()
    const unsubscribers = values.map((value) => value.on("change", apply))
    return () => {
      for (const unsubscribe of unsubscribers) unsubscribe()
    }
  }, [build, ref, values])
}

function Batsman({
  torso,
  arm,
  bat,
  foot,
  ballX,
  ballY,
  ballOpacity,
  spark,
}: {
  torso: MotionValue<number>
  arm: MotionValue<number>
  bat: MotionValue<number>
  foot: MotionValue<number>
  ballX: MotionValue<number>
  ballY: MotionValue<number>
  ballOpacity: MotionValue<number>
  spark: MotionValue<number>
}) {
  const torsoRef = useRef<SVGGElement>(null)
  const armRef = useRef<SVGGElement>(null)
  const batRef = useRef<SVGGElement>(null)
  const footRef = useRef<SVGGElement>(null)
  const ballRef = useRef<SVGGElement>(null)
  const sparkRef = useRef<SVGGElement>(null)

  useSvgTransform(torsoRef, () => `rotate(${torso.get()} 210 300)`, [torso])
  useSvgTransform(armRef, () => `rotate(${arm.get()} 228 196)`, [arm])
  useSvgTransform(batRef, () => `rotate(${bat.get()} 250 242)`, [bat])
  useSvgTransform(footRef, () => `rotate(${foot.get()} 210 300)`, [foot])
  useSvgTransform(
    ballRef,
    () => `translate(${ballX.get()} ${ballY.get()})`,
    [ballX, ballY],
  )
  useSvgTransform(sparkRef, () => `translate(${ballX.get()} ${ballY.get()})`, [ballX, ballY])

  useEffect(() => {
    const apply = () => {
      if (ballRef.current) ballRef.current.style.opacity = String(ballOpacity.get())
      if (sparkRef.current) sparkRef.current.style.opacity = String(spark.get())
    }
    apply()
    const stops = [ballOpacity.on("change", apply), spark.on("change", apply)]
    return () => {
      for (const stop of stops) stop()
    }
  }, [ballOpacity, spark])

  return (
    <svg
      viewBox="20 80 480 440"
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full"
      role="img"
      aria-label="Batsman playing a shot"
    >
      <ellipse cx="250" cy="478" rx="168" ry="26" fill="#0c3d2e" />
      <rect x="118" y="452" width="250" height="36" rx="2" fill="#b08958" />
      <rect x="156" y="456" width="58" height="28" fill="#d4b483" />
      <line x1="118" y1="460" x2="368" y2="460" stroke="#f4f0e6" strokeWidth="1.5" opacity="0.55" />
      <ellipse cx="230" cy="492" rx="52" ry="6" fill="#000" opacity="0.35" />

      <g>
        <rect x="146" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
        <rect x="160" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
        <rect x="174" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
        <rect x="144" y="364" width="38" height="6" rx="1" fill="#f5b942" />
      </g>

      <path d="M186 300 C174 348 166 400 160 450 L186 454 C194 402 198 348 204 300 Z" fill="#1a2233" />
      <path d="M168 358 H198 M166 388 H200 M168 418 H196" stroke="#f4f0e6" strokeWidth="2" opacity="0.35" />
      <path d="M154 448 H194 L190 470 H158 Z" fill="#d9d3c6" />

      <g ref={footRef}>
        <path d="M208 304 C232 336 252 392 256 448 L228 452 C222 400 208 344 196 304 Z" fill="#141a28" />
        <path d="M214 352 H246 M212 384 H250 M216 416 H248" stroke="#f4f0e6" strokeWidth="2" opacity="0.5" />
        <path d="M222 446 H270 L264 470 H226 Z" fill="#f4f0e6" />
      </g>

      <g ref={torsoRef}>
        <path
          d="M174 186 C166 220 162 262 176 304 H240 C260 262 264 220 246 182 C230 168 190 168 174 186 Z"
          fill="#f4f0e6"
        />
        <path d="M188 208 H228" stroke="#3ee0c5" strokeWidth="5" strokeLinecap="round" />
        <circle cx="208" cy="140" r="30" fill="#f5b942" />
        <path d="M196 126 Q208 116 226 126 L230 148 Q208 156 190 146 Z" fill="#e2a62e" />
        <circle cx="216" cy="144" r="18" fill="#121820" />
        <path d="M226 130 V158 M234 134 V154" stroke="#f4f0e6" strokeWidth="1.6" />
      </g>

      <g ref={armRef}>
        <path
          d="M226 196 C246 210 256 228 250 246 C242 258 226 252 224 236 C222 218 218 204 226 196 Z"
          fill="#e7e0d2"
        />
        <circle cx="250" cy="242" r="9" fill="#c9a15b" />
        <g ref={batRef}>
          <rect x="242" y="242" width="14" height="26" rx="3" fill="#6b4423" />
          <path d="M240 266 H258 L266 430 H234 Z" fill="#f6edd6" />
          <path d="M252 274 L260 422" stroke="#e4d2a4" strokeWidth="3" />
          <path d="M234 418 H266 L262 434 H238 Z" fill="#c4a36a" />
        </g>
      </g>

      <g ref={sparkRef}>
        <circle cx="0" cy="0" r="28" fill="none" stroke="#3ee0c5" strokeWidth="3" />
        <circle cx="0" cy="0" r="8" fill="#f4f0e6" />
      </g>
      <g ref={ballRef}>
        <circle cx="0" cy="0" r="13" fill="#e23d2b" />
        <path d="M-8 -6 Q0 0 8 -7 M-9 4 Q0 0 9 5" stroke="#f4f0e6" strokeWidth="1.6" fill="none" />
      </g>
    </svg>
  )
}

export function ShotScroll() {
  const reduced = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })

  const torso = useTransform(scrollYProgress, [0, 0.28, 0.55, 1], [0, 4, -3, -8])
  const arm = useTransform(scrollYProgress, [0, 0.25, 0.55, 1], [0, 8, -4, -12])
  const bat = useTransform(scrollYProgress, [0, 0.22, 0.42, 0.56, 0.78, 1], [16, 108, 28, -22, -125, -150])
  const foot = useTransform(scrollYProgress, [0, 0.32, 0.52, 1], [0, 2, -20, -22])
  const ballX = useTransform(scrollYProgress, [0, 0.16, 0.5, 0.58, 0.76, 1], [510, 440, 340, 292, 410, 530])
  const ballY = useTransform(scrollYProgress, [0, 0.16, 0.5, 0.58, 0.76, 1], [90, 180, 270, 345, 150, 50])
  const ballOpacity = useTransform(scrollYProgress, [0, 0.08, 0.16, 0.94, 1], [0, 0, 1, 1, 0.35])
  const spark = useTransform(scrollYProgress, [0.5, 0.56, 0.64], [0, 1, 0])

  const [beat, setBeat] = useState(0)
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.24 ? 0 : value < 0.48 ? 1 : value < 0.72 ? 2 : 3
    setBeat((current) => (current === next ? current : next))
  })

  if (reduced) {
    return (
      <section id="shot" className="border-t border-border bg-background px-5 py-16 sm:px-10">
        <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-2 sm:items-center">
          <div>
            <p className="text-[0.72rem] font-medium tracking-[0.18em] text-floodlight uppercase">
              The shot, held still
            </p>
            <h2 className="font-display mt-3 text-5xl leading-none font-semibold">
              One swing. Three moments.
            </h2>
            <ol className="mt-8 flex flex-col gap-6">
              {beats.map((item) => (
                <li key={item.phase}>
                  <p className="text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase">
                    {item.phase} · {item.kicker}
                  </p>
                  <p className="font-display mt-1 text-2xl">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="h-80 sm:h-[28rem]" aria-hidden="true">
            <StillShot />
          </div>
        </div>
      </section>
    )
  }

  const active = beats[beat] ?? beats[0]

  return (
    <section id="shot" ref={ref} className="relative h-[460vh] bg-background">
      <div className="sticky top-0 grid h-dvh grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-4 sm:px-8 sm:pt-6">
          <p className="font-display text-sm tracking-[0.18em]">PITCHSIDE</p>
          <p className="text-[0.68rem] tracking-[0.18em] text-floodlight uppercase">{active.phase}</p>
        </div>
        <div className="relative min-h-0">
          <Batsman
            torso={torso}
            arm={arm}
            bat={bat}
            foot={foot}
            ballX={ballX}
            ballY={ballY}
            ballOpacity={ballOpacity}
            spark={spark}
          />
        </div>
        <div className="px-5 pb-4 sm:px-8 sm:pb-6">
          <div className="rounded-2xl border border-white/10 bg-background/80 px-4 py-3 backdrop-blur-md">
            <div className="flex items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[0.68rem] font-medium tracking-[0.18em] text-floodlight uppercase">
                  {active.kicker}
                </p>
                <h2 className="font-display mt-1 text-2xl leading-none font-semibold sm:text-4xl">
                  {active.title}
                </h2>
                <p className="mt-1 line-clamp-1 text-sm text-foreground/80">{active.body}</p>
              </div>
              <Link
                href={active.href}
                className="shrink-0 pb-0.5 text-sm font-medium text-live underline-offset-4 hover:underline"
              >
                {active.cta}
              </Link>
            </div>
            <ol className="mt-3 flex gap-2" aria-label="Shot progress">
              {beats.map((item, index) => (
                <li
                  key={item.phase}
                  className={`h-1 flex-1 rounded-full ${index <= beat ? "bg-floodlight" : "bg-white/15"}`}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

function StillShot() {
  const torso = useMotionValue(-3)
  const arm = useMotionValue(6)
  const bat = useMotionValue(20)
  const foot = useMotionValue(0)
  const ballX = useMotionValue(430)
  const ballY = useMotionValue(80)
  const ballOpacity = useMotionValue(1)
  const spark = useMotionValue(0)

  return (
    <Batsman
      torso={torso}
      arm={arm}
      bat={bat}
      foot={foot}
      ballX={ballX}
      ballY={ballY}
      ballOpacity={ballOpacity}
      spark={spark}
    />
  )
}
