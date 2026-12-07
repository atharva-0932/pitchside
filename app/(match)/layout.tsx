import type { Viewport } from "next"
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google"
import { AppShell } from "@/components/app-shell"
import "@/components/landing/blocksmith.css"
import "@/components/match/match.css"

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
})

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-instrument",
  display: "swap",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
})

export const viewport: Viewport = {
  themeColor: "#ECEEF1",
}

export default function MatchLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`smith ${interTight.variable} ${instrument.variable} ${jetbrains.variable}`}>
      <AppShell>{children}</AppShell>
    </div>
  )
}
