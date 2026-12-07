"use client"

import { useEffect, useRef } from "react"
import type { LayerKey } from "@/lib/landing-copy"

const phases = ["STANCE", "BACKLIFT", "CONTACT", "FOLLOW"] as const

function mix(stops: number[], values: number[], t: number) {
  if (t <= stops[0]) return values[0]
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i]) {
      const u = (t - stops[i - 1]) / (stops[i] - stops[i - 1])
      return values[i - 1] + (values[i] - values[i - 1]) * u
    }
  }
  return values[values.length - 1]
}

function progress() {
  const travel = document.documentElement.scrollHeight - window.innerHeight
  if (travel <= 0) return 0
  return Math.min(1, Math.max(0, window.scrollY / travel))
}

export function ShotStage({
  layers,
  reduced,
}: {
  layers: Record<LayerKey, boolean>
  reduced: boolean | null
}) {
  const torsoRef = useRef<SVGGElement>(null)
  const armRef = useRef<SVGGElement>(null)
  const batRef = useRef<SVGGElement>(null)
  const footRef = useRef<SVGGElement>(null)
  const ballRef = useRef<SVGGElement>(null)
  const sparkRef = useRef<SVGGElement>(null)
  useEffect(() => {
    let frame = 0
    const draw = () => {
      frame = 0
      // The stroke plays across the hero, the layers, and the full-screen
      // gap. Later sections hold the follow-through.
      const t = reduced ? 0.56 : Math.min(1, progress() / 0.56)
      const torso = mix([0, 0.28, 0.55, 1], [0, 4, -3, -8], t)
      const arm = mix([0, 0.25, 0.55, 1], [0, 8, -4, -12], t)
      const bat = mix([0, 0.22, 0.42, 0.56, 0.78, 1], [16, 108, 28, -22, -125, -150], t)
      const foot = mix([0, 0.32, 0.52, 1], [0, 2, -20, -22], t)
      const ballX = mix([0, 0.16, 0.5, 0.58, 0.76, 1], [510, 440, 340, 292, 410, 530], t)
      const ballY = mix([0, 0.16, 0.5, 0.58, 0.76, 1], [90, 180, 270, 345, 150, 50], t)
      const ballOpacity = mix([0, 0.08, 0.16, 0.94, 1], [0, 0, 1, 1, 0.35], t)
      const spark = t < 0.5 ? 0 : t < 0.56 ? (t - 0.5) / 0.06 : t < 0.64 ? 1 - (t - 0.56) / 0.08 : 0
      torsoRef.current?.setAttribute("transform", `rotate(${torso} 210 300)`)
      armRef.current?.setAttribute("transform", `rotate(${arm} 228 196)`)
      batRef.current?.setAttribute("transform", `rotate(${bat} 250 242)`)
      footRef.current?.setAttribute("transform", `rotate(${foot} 210 300)`)
      ballRef.current?.setAttribute("transform", `translate(${ballX} ${ballY})`)
      sparkRef.current?.setAttribute("transform", `translate(${ballX} ${ballY})`)
      if (ballRef.current) ballRef.current.style.opacity = String(ballOpacity)
      if (sparkRef.current) sparkRef.current.style.opacity = String(spark)
      const phase = t < 0.24 ? 0 : t < 0.48 ? 1 : t < 0.72 ? 2 : 3
      const ball =
        t < 0.16 ? "COMING" : t < 0.52 ? "IN" : t < 0.64 ? "MEET" : t < 0.9 ? "AWAY" : "GONE"
      const footRead = t < 0.4 ? "SET" : t < 0.7 ? "OUT" : "HELD"
      const shot = document.getElementById("c-shot")
      const ballEl = document.getElementById("c-ball")
      const footEl = document.getElementById("c-foot")
      if (shot && shot.textContent !== phases[phase]) shot.textContent = phases[phase]
      if (ballEl && ballEl.textContent !== ball) ballEl.textContent = ball
      if (footEl && footEl.textContent !== footRead) footEl.textContent = footRead
    }
    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [reduced])

  const jersey = layers.form ? "#f4f0e6" : "#6B6B66"
  const stripe = layers.stakes ? "#3ee0c5" : "#6B6B66"
  const pitch = layers.ground ? "#FF5B1F" : "#b08958"
  const helmet = layers.form ? "#f5b942" : "#6B6B66"

  return (
    <div className="shot-stage" aria-hidden="true">
      <svg viewBox="70 70 420 470" preserveAspectRatio="xMidYMax meet">
        <ellipse cx="250" cy="478" rx="168" ry="26" fill="#0c3d2e" />
        <rect className="pitch" x="118" y="452" width="250" height="36" rx="2" fill={pitch} />
        <rect x="156" y="456" width="58" height="28" fill="#d4b483" opacity={layers.ground ? 0.55 : 1} />
        <line x1="118" y1="460" x2="368" y2="460" stroke="#E9E9E4" strokeWidth="1.5" opacity="0.55" />
        <ellipse cx="230" cy="492" rx="52" ry="6" fill="#000" opacity="0.35" />

        <g>
          <rect x="146" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
          <rect x="160" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
          <rect x="174" y="368" width="6" height="86" rx="1" fill="#f0ddb0" />
          <rect x="144" y="364" width="38" height="6" rx="1" fill={helmet} />
        </g>

        <path d="M186 300 C174 348 166 400 160 450 L186 454 C194 402 198 348 204 300 Z" fill="#1a2233" />
        <path d="M168 358 H198 M166 388 H200 M168 418 H196" stroke="#E9E9E4" strokeWidth="2" opacity="0.35" />
        <path d="M154 448 H194 L190 470 H158 Z" fill="#d9d3c6" />

        <g ref={footRef}>
          <path d="M208 304 C232 336 252 392 256 448 L228 452 C222 400 208 344 196 304 Z" fill="#141a28" />
          <path d="M214 352 H246 M212 384 H250 M216 416 H248" stroke="#E9E9E4" strokeWidth="2" opacity="0.5" />
          <path d="M222 446 H270 L264 470 H226 Z" fill="#f4f0e6" />
        </g>

        <g ref={torsoRef}>
          <path
            d="M174 186 C166 220 162 262 176 304 H240 C260 262 264 220 246 182 C230 168 190 168 174 186 Z"
            fill={jersey}
          />
          <path d="M188 208 H228" stroke={stripe} strokeWidth="5" strokeLinecap="round" />
          <circle cx="208" cy="140" r="30" fill={helmet} />
          <path d="M196 126 Q208 116 226 126 L230 148 Q208 156 190 146 Z" fill={layers.form ? "#e2a62e" : "#6B6B66"} />
          <circle cx="216" cy="144" r="18" fill="#121820" />
          <path d="M226 130 V158 M234 134 V154" stroke="#E9E9E4" strokeWidth="1.6" />
        </g>

        <g ref={armRef}>
          <path
            d="M226 196 C246 210 256 228 250 246 C242 258 226 252 224 236 C222 218 218 204 226 196 Z"
            fill={layers.form ? "#e7e0d2" : "#8a8a84"}
          />
          <circle cx="250" cy="242" r="9" fill={helmet} />
          <g ref={batRef}>
            <rect x="242" y="242" width="14" height="26" rx="3" fill="#6b4423" />
            <path d="M240 266 H258 L266 430 H234 Z" fill="#f6edd6" />
            <path d="M252 274 L260 422" stroke="#e4d2a4" strokeWidth="3" />
            <path d="M234 418 H266 L262 434 H238 Z" fill="#c4a36a" />
          </g>
        </g>

        <g ref={sparkRef} opacity="0">
          <circle cx="0" cy="0" r="28" fill="none" stroke={stripe} strokeWidth="3" />
          <circle cx="0" cy="0" r="8" fill="#E9E9E4" />
        </g>
        <g ref={ballRef} opacity="0">
          <circle cx="0" cy="0" r="13" fill="#e23d2b" />
          <path d="M-8 -6 Q0 0 8 -7 M-9 4 Q0 0 9 5" stroke="#E9E9E4" strokeWidth="1.6" fill="none" />
        </g>
      </svg>
    </div>
  )
}
