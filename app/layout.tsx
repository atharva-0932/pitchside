import type { Metadata, Viewport } from "next"
import { Barlow_Condensed, Geist, Geist_Mono } from "next/font/google"
import { replay } from "@/lib/match"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
})

export const viewport: Viewport = {
  themeColor: "#0A0B0A",
}

export const metadata: Metadata = {
  title: {
    default: "Pitchside",
    template: "%s · Pitchside",
  },
  description: replay.pitch,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${barlow.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">{children}</body>
    </html>
  )
}
