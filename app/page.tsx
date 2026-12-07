import type { Metadata, Viewport } from "next"
import { Instrument_Serif, Inter_Tight, JetBrains_Mono } from "next/font/google"
import { BlocksmithPage } from "@/components/landing/blocksmith-page"
import { smith } from "@/lib/blocksmith-copy"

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

export const metadata: Metadata = {
  title: { absolute: smith.title },
  description: smith.description,
  openGraph: {
    title: smith.title,
    description: smith.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: smith.title,
    description: smith.description,
  },
}

export default function Home() {
  return (
    <div className={`smith ${interTight.variable} ${instrument.variable} ${jetbrains.variable}`}>
      <BlocksmithPage />
    </div>
  )
}
