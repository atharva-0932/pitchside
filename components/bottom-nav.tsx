"use client"

import { Activity, ListChecks, MessagesSquare } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { moments } from "@/lib/match"
import { cn } from "@/lib/utils"

const icons = {
  "/coach": MessagesSquare,
  "/plan": ListChecks,
  "/stakes": Activity,
} as const

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Match day"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/92 backdrop-blur-md"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-3">
        {moments.map((moment) => {
          const active = pathname === moment.href
          const Icon = icons[moment.href]

          return (
            <li key={moment.href}>
              <Link
                href={moment.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-muted-foreground",
                  active && "text-floodlight",
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {moment.shortLabel}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
