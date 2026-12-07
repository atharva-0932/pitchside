import type { Metadata } from "next"
import { PlanBuilder } from "@/components/plan/plan-builder"

export const metadata: Metadata = {
  title: "Toss Plan",
  description: "Write what happens if MI bat or chase, close the gaps, and apply the plan when the toss lands.",
}

export default function PlanPage() {
  return <PlanBuilder />
}
