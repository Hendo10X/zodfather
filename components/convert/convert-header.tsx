"use client"

import { useEffect, useRef } from "react"
import { motion } from "motion/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, SparklesIcon } from "@hugeicons/core-free-icons"
import { Logo } from "@/components/shared/logo"
import { cn } from "@/lib/utils"
import type { Mode } from "@/hooks/use-schema-state"

type Props = {
  name: string
  onNameChange: (next: string) => void
  onLoadExample: () => void
  onFormat: () => void
  canFormat: boolean
  strict: boolean
  onToggleStrict: () => void
  fieldCount: number | null
  mode: Mode
  onModeChange: (next: Mode) => void
  onResetBuild: () => void
}

export function ConvertHeader({
  name,
  onNameChange,
  onLoadExample,
  onFormat,
  canFormat,
  strict,
  onToggleStrict,
  fieldCount,
  mode,
  onModeChange,
  onResetBuild,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const text = name || el.placeholder || "schema"
    el.style.width = `${Math.max(4, text.length + 1)}ch`
  }, [name])

  return (
    <motion.header
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-4 border-b border-border/60 bg-background px-6"
    >
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex items-baseline gap-2">
          <Logo />
          <span aria-hidden className="text-muted-foreground/60 select-none">
            /
          </span>
          <input
            ref={inputRef}
            aria-label="Schema name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            spellCheck={false}
            placeholder="schema"
            className={cn(
              "min-w-0 border-b border-transparent bg-transparent pb-px font-mono text-xs text-foreground outline-none transition-colors",
              "hover:border-border focus:border-foreground/40 placeholder:text-muted-foreground/60"
            )}
          />
          {fieldCount !== null ? (
            <span className="ml-2 hidden font-mono text-[10px] text-muted-foreground sm:inline">
              · {fieldCount} field{fieldCount === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        <ModeSwitch mode={mode} onModeChange={onModeChange} />
      </div>

      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
        <HeaderToggle
          active={strict}
          onClick={onToggleStrict}
          label=".strict()"
        />
        {mode === "import" ? (
          <HeaderButton
            onClick={onFormat}
            disabled={!canFormat}
            icon={SparklesIcon}
          >
            format
          </HeaderButton>
        ) : (
          <HeaderButton onClick={onResetBuild} icon={SparklesIcon}>
            reset
          </HeaderButton>
        )}
        <HeaderButton onClick={onLoadExample} icon={CheckmarkCircle02Icon}>
          load example
        </HeaderButton>
      </div>
    </motion.header>
  )
}

function ModeSwitch({
  mode,
  onModeChange,
}: {
  mode: Mode
  onModeChange: (next: Mode) => void
}) {
  return (
    <div
      role="tablist"
      aria-label="Editor mode"
      className="relative flex h-6 items-center rounded-full border border-border/70 bg-muted/40 p-0.5 font-mono text-[10px]"
    >
      {(["import", "build"] as const).map((m) => {
        const active = mode === m
        return (
          <button
            key={m}
            role="tab"
            aria-selected={active}
            type="button"
            onClick={() => onModeChange(m)}
            className="relative z-10 rounded-full px-2.5 py-0.5 transition-colors"
          >
            <span
              className={cn(
                "relative z-10 transition-colors",
                active ? "text-background" : "text-muted-foreground"
              )}
            >
              {m}
            </span>
            {active ? (
              <motion.span
                layoutId="mode-pill"
                transition={{ type: "spring", stiffness: 600, damping: 40 }}
                className="absolute inset-0 rounded-full bg-foreground"
              />
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

function HeaderButton({
  onClick,
  disabled,
  icon,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  icon: Parameters<typeof HugeiconsIcon>[0]["icon"]
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[11px] transition-colors",
        "text-muted-foreground hover:text-foreground",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-muted-foreground"
      )}
    >
      <HugeiconsIcon icon={icon} size={11} />
      {children}
    </button>
  )
}

function HeaderToggle({
  active,
  onClick,
  label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors",
        active
          ? "border-foreground/80 bg-foreground text-background"
          : "border-border/70 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
      )}
    >
      {label}
    </button>
  )
}
