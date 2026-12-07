"use client"

import dynamic from "next/dynamic"

const StadiumScene = dynamic(
  () => import("@/components/landing/stadium-scene").then((mod) => mod.StadiumScene),
  { ssr: false },
)

export function StadiumCanvas() {
  return <StadiumScene />
}
