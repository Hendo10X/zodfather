"use client"

import { Suspense, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { motion } from "motion/react"
import { ConvertHeader } from "@/components/convert/convert-header"
import { JsonInputPane } from "@/components/convert/json-input-pane"
import { SchemaTreePane } from "@/components/convert/schema-tree-pane"
import { ZodOutputPane } from "@/components/convert/zod-output-pane"
import { DesktopGate } from "@/components/shared/desktop-gate"
import { STARTER_JSON, useSchemaState } from "@/hooks/use-schema-state"
import { DESKTOP_QUERY, useMediaQuery } from "@/hooks/use-media-query"
import { findExample } from "@/lib/examples"

export default function ConvertPage() {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  if (isDesktop === undefined) {
    return <div className="h-svh bg-background" aria-hidden />
  }

  if (!isDesktop) {
    return <DesktopGate />
  }

  return (
    <Suspense fallback={<div className="h-svh bg-background" />}>
      <ConvertInner />
    </Suspense>
  )
}

function ConvertInner() {
  const s = useSchemaState()
  const params = useSearchParams()
  const exampleSlug = params.get("example")
  const modeParam = params.get("mode")

  useEffect(() => {
    if (!exampleSlug) return
    const ex = findExample(exampleSlug)
    if (ex) s.loadExample(ex.json, ex.name)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exampleSlug])

  // Deep-link from the landing page: /convert?mode=build opens the visual
  // schema builder directly. Only honored on mount and when the param changes.
  useEffect(() => {
    if (modeParam === "build" || modeParam === "import") {
      s.setMode(modeParam)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeParam])

  const canFormat = s.parse.status === "ok"
  const isBuild = s.mode === "build"

  return (
    <div className="flex h-svh flex-col overflow-hidden">
      <ConvertHeader
        name={s.name}
        onNameChange={s.setName}
        onLoadExample={() => s.loadExample(STARTER_JSON, "user")}
        onFormat={s.format}
        canFormat={canFormat}
        strict={s.strict}
        onToggleStrict={s.toggleStrict}
        fieldCount={s.fieldCount}
        mode={s.mode}
        onModeChange={s.setMode}
        onResetBuild={s.resetBuild}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className={
          isBuild
            ? "grid min-h-0 flex-1 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
            : "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)]"
        }
      >
        {!isBuild ? (
          <div className="min-h-0 border-r border-border/60">
            <JsonInputPane value={s.raw} onChange={s.setRaw} parse={s.parse} />
          </div>
        ) : null}
        <div className="min-h-0 border-r border-border/60">
          <SchemaTreePane
            parse={s.parse}
            editable={isBuild}
            handlers={{
              onToggleOptional: s.onToggleOptional,
              onToggleNullable: s.onToggleNullable,
              onToggleRefinement: s.onToggleRefinement,
              onUpdateRefinementValue: s.onUpdateRefinementValue,
              onAddChild: s.onAddChild,
              onRemoveNode: s.onRemoveNode,
              onRenameKey: s.onRenameKey,
              onChangeKind: s.onChangeKind,
            }}
          />
        </div>
        <div className="min-h-0">
          <ZodOutputPane code={s.code} />
        </div>
      </motion.div>
    </div>
  )
}
