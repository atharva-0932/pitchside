import { MatchNav } from "@/components/match-nav"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MatchNav />
      <main>{children}</main>
    </>
  )
}
