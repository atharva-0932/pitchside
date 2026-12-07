import type { Metadata } from "next"
import { CoachBuilder } from "@/components/coach/coach-builder"

export const metadata: Metadata = {
  title: "Team Coach",
  description: "Build an XI from the MI vs RR replay. The coach explains the card and does not pick the side.",
}

export default function CoachPage() {
  return <CoachBuilder />
}
