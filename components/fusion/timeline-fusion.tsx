"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Link from "next/link"
import {
  Combine,
  Grid3X3,
  Layers3,
  MoveHorizontal,
  MousePointer2,
  PenLine,
  Rows3,
  type LucideIcon,
} from "lucide-react"
import { Lifeline } from "@/components/lifeline/lifeline"
import { DemoCompanyIcons } from "@/components/demo-company-icons"
import { ThemeSwitcher } from "@/components/theme-switcher"
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "@/components/vertical-timeline"
import {
  fusionMilestones,
  type FusionIconName,
} from "@/lib/fusion-timeline"
import { evilrabbitLifeline } from "@/lib/evilrabbit"

type ViewMode = "rail" | "stack"

const milestoneIcons: Record<FusionIconName, LucideIcon> = {
  pen: PenLine,
  grid: Grid3X3,
  rail: MoveHorizontal,
  motion: MousePointer2,
  layers: Layers3,
  merge: Combine,
}

const modes: {
  id: ViewMode
  label: string
  icon: LucideIcon
}[] = [
  { id: "rail", label: "长卷", icon: MoveHorizontal },
  { id: "stack", label: "章节", icon: Rows3 },
]

function BrandMark() {
  return (
    <span className="fusion-brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  )
}

export function TimelineFusion() {
  const [view, setView] = useState<ViewMode>("rail")

  return (
    <div className="fusion-app">
      <DemoCompanyIcons />
      <nav className="fusion-nav">
        <div
          data-site-nav-inner
          className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
        >
          <Link
            href="/"
            data-site-nav-logo
            className="flex shrink-0 items-center gap-3"
            aria-label="时间折页"
          >
            <BrandMark />
            <span className="fusion-wordmark">
              时间折页
              <small>CHRONICLE / 01</small>
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <div
              className="fusion-mode-switch"
              role="group"
              aria-label="时间线视图"
            >
              {modes.map((mode) => {
                const Icon = mode.icon
                const active = view === mode.id

                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setView(mode.id)}
                    aria-pressed={active}
                    title={mode.label}
                    className={active ? "is-active" : undefined}
                  >
                    <Icon aria-hidden="true" />
                    <span>{mode.label}</span>
                  </button>
                )
              })}
            </div>

            <span className="fusion-nav-divider" aria-hidden="true" />
            <ThemeSwitcher />
          </div>
        </div>
      </nav>

      <main className="fusion-main">
        <AnimatePresence mode="wait" initial={false}>
          {view === "rail" ? (
            <motion.section
              key="rail"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="fusion-rail-frame"
              aria-label="横向长卷视图"
            >
              <Lifeline
                markers={evilrabbitLifeline.markers}
                birthYear={evilrabbitLifeline.birthYear}
                title={evilrabbitLifeline.name}
                mode="embed"
                className="h-full"
              />
            </motion.section>
          ) : (
            <motion.section
              key="stack"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="fusion-stack-frame"
              aria-label="章节竖排视图"
            >
              <VerticalTimeline>
                {fusionMilestones.map((milestone, index) => {
                  const Icon = milestoneIcons[milestone.icon]

                  return (
                    <VerticalTimelineElement
                      key={milestone.id}
                      year={milestone.year}
                      accent={milestone.accent}
                      icon={<Icon />}
                    >
                      <div className="fusion-card-meta">
                        <span>{milestone.era}</span>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                      </div>
                      <h2>{milestone.title}</h2>
                      <p className="fusion-card-lead">{milestone.excerpt}</p>
                      <p className="fusion-card-body">{milestone.body}</p>
                      <div className="fusion-tag-list">
                        {milestone.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    </VerticalTimelineElement>
                  )
                })}
              </VerticalTimeline>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="fusion-footer">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            SAME COORDINATES <span aria-hidden="true">×</span> TWO READING SCALES
          </p>
          <p>LIFELINE + REACT VERTICAL TIMELINE</p>
        </div>
      </footer>
    </div>
  )
}
