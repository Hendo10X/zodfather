import Link from "next/link"
import { cn } from "@/lib/utils"

export function Logo({
  className,
  href = "/",
  asLink = true,
}: {
  className?: string
  href?: string
  asLink?: boolean
}) {
  const inner = (
    <span
      className={cn(
        "font-medium tracking-tight text-foreground select-none",
        className
      )}
    >
      Zodfather<span className="text-muted-foreground">.</span>
    </span>
  )
  if (!asLink) return inner
  return (
    <Link href={href} aria-label="Zodfather home" className="outline-none focus-visible:opacity-80">
      {inner}
    </Link>
  )
}
