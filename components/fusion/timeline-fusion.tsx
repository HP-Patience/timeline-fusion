"use client"

import { useId, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Link from "next/link"
import {
  ChevronDown,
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
  type FusionTimelineEvent,
} from "@/lib/fusion-timeline"
import { evilrabbitLifeline, evilrabbitRailMarkers } from "@/lib/evilrabbit"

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

function getEventTimestamp(event: FusionTimelineEvent) {
  if (!event.occurredAt) return Number.POSITIVE_INFINITY
  const timestamp = Date.parse(event.occurredAt)
  return Number.isFinite(timestamp) ? timestamp : Number.POSITIVE_INFINITY
}

function FusionEventGroup({ events }: { events: FusionTimelineEvent[] }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const listId = useId()
  const orderedEvents = useMemo(
    () =>
      [...events].sort(
        (left, right) =>
          getEventTimestamp(left) - getEventTimestamp(right),
      ),
    [events],
  )
  const visibleEvents = isExpanded ? orderedEvents : orderedEvents.slice(0, 1)

  if (events.length === 0) return null

  return (
    <div className="fusion-event-group">
      <div className="fusion-event-group-head">
        <span>同一天的事件</span>
        <span>{events.length} EVENTS</span>
      </div>

      <ol id={listId} className="fusion-event-list">
        {visibleEvents.map((event) => (
          <li key={event.id} className="fusion-event-item">
            <span className="fusion-event-dot" aria-hidden="true" />
            <div>
              <div className="fusion-event-time">
                {event.time ?? "时间未记录"}
              </div>
              <h3>{event.title}</h3>
              {event.body && <p>{event.body}</p>}
              {event.tags && event.tags.length > 0 && (
                <div className="fusion-event-tags">
                  {event.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      {events.length > 1 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={() => setIsExpanded((current) => !current)}
          className="fusion-event-toggle"
        >
          <span>
            {isExpanded ? "收起事件" : `展开全部 ${events.length} 个事件`}
          </span>
          <ChevronDown
            className={isExpanded ? "rotate-180" : undefined}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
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
                markers={evilrabbitRailMarkers}
                birthYear={evilrabbitLifeline.birthYear}
                title={evilrabbitLifeline.name}
                mode="embed"
                collapseMultiEventMarkers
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
                  const groupEvents = milestone.events ?? []

                  return (
                    <VerticalTimelineElement
                      key={milestone.id}
                      year={milestone.year}
                      date={milestone.date}
                      eventCount={groupEvents.length}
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
                      <FusionEventGroup events={groupEvents} />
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
