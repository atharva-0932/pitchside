import type { Metadata } from "next"
import { StakesBuilder } from "@/components/stakes/stakes-builder"

export const metadata: Metadata = {
  title: "Stakes",
  description: "Replay the MI chase, watch the points table move, and ask what the NRR cut means.",
}

export default function StakesPage() {
  return <StakesBuilder />
}
