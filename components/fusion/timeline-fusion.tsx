"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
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
import { LifelineEventWithParticipants } from "@/components/lifeline/lifeline-people"
import { FusionEventMedia } from "./fusion-event-media"
import { DemoCompanyIcons } from "@/components/demo-company-icons"
import { ThemeSwitcher } from "@/components/theme-switcher"
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from "@/components/vertical-timeline"
import {
  fusionMilestones,
  getFusionChapterGroups,
  getFusionTimeGroups,
  type FusionIconName,
  type FusionTimeGroup,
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


function FusionTimeOverview({ groups }: { groups: FusionTimeGroup[] }) {
  return (
    <ol className="fusion-event-list">
      {groups.map(({ time, summary, events, participants, media }) => (
        <li key={time} className="fusion-event-item">
          <span className="fusion-event-dot" aria-hidden="true" />
          <div className="min-w-0">
            <LifelineEventWithParticipants event={{ text: summary, participants }}>
              <div className="fusion-event-time">
                <time dateTime={events[0]?.occurredAt}>{time}</time>
              </div>
              <p>{summary}</p>
            </LifelineEventWithParticipants>
            {media && <FusionEventMedia media={media} />}
          </div>
        </li>
      ))}
    </ol>
  )
}

function FusionChapters() {
  const [scope, setScope] = useState("")
  const [returnTo, setReturnTo] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const returnCard = useRef<HTMLButtonElement>(null)
  const isYear = scope.length === 0
  const isDay = scope.length === 7
  const [year, month] = scope.split("-")
  const groups = getFusionChapterGroups(fusionMilestones, scope)

  useLayoutEffect(() => {
    if (returnTo && returnCard.current) {
      returnCard.current.focus({ preventScroll: true })
      returnCard.current.scrollIntoView({ block: "center" })
    } else if (scope) {
      window.scrollTo({ top: 0, behavior: "instant" })
      heading.current?.focus({ preventScroll: true })
    }
  }, [scope, returnTo])

  return (
    <>
      {!isYear && (
        <header className="fusion-chapter-nav">
          <button type="button" onClick={() => {
            setReturnTo(scope)
            setScope(isDay ? year : "")
          }}>
            <ArrowLeft aria-hidden="true" />
            {isDay ? "返回月视图" : "返回年视图"}
          </button>
          <h1 ref={heading} tabIndex={-1}>
            {isDay ? `${year} 年 ${Number(month)} 月 · 日视图` : `${year} 年 · 月视图`}
          </h1>
        </header>
      )}

      {groups.length === 0 ? (
        <p className="fusion-chapter-empty" role="status">当前没有事件</p>
      ) : (
        <VerticalTimeline key={scope}>
          {groups.map(({ date, milestone, events, summary }, index) => {
            const Icon = milestoneIcons[milestone.icon]
            const [, cardMonth, cardDay] = date.split("-")
            const label = isYear ? date : isDay ? `${Number(cardDay)} 日` : `${Number(cardMonth)} 月`
            const title = isYear ? milestone.title : label
            const childGroups = isDay ? [] : getFusionChapterGroups(fusionMilestones, date)
            const timeGroups = isDay ? getFusionTimeGroups(milestone, date, events) : []
            const eventCount = isDay ? undefined : childGroups.length

            return (
              <VerticalTimelineElement
                key={date}
                year={milestone.year}
                date={isYear ? undefined : date}
                label={label}
                eventCount={eventCount}
                accent={milestone.accent}
                icon={<Icon />}
              >
                <div className="fusion-card-meta">
                  {isYear && <span>{milestone.era}</span>}
                  {isDay && <span>{Number(month)} 月</span>}
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h2>
                  {isDay ? title : (
                    <button
                      ref={returnTo === date ? returnCard : undefined}
                      type="button"
                      className="fusion-chapter-open"
                      aria-label={isYear ? `${title}，查看 ${date} 年月份` : `查看 ${year} 年 ${Number(cardMonth)} 月日期`}
                      onClick={() => {
                        setReturnTo("")
                        setScope(date)
                      }}
                    >
                      {title}<ArrowRight aria-hidden="true" />
                    </button>
                  )}
                </h2>
                {summary && <p className="fusion-card-lead">{summary}</p>}
                {isYear && childGroups.length === 0 && (
                  <p className="fusion-card-body">{milestone.body}</p>
                )}
                {isDay ? <FusionTimeOverview groups={timeGroups} /> : childGroups.length > 0 && (
                  <ul className="fusion-chapter-overview">
                    {childGroups.map(({ date: childDate, summary: childSummary }) => {
                      const number = isYear ? Number(childDate.slice(5, 7)) : Number(childDate.slice(8, 10))
                      return (
                        <li key={childDate}>
                          <h3><time dateTime={childDate}>{number} {isYear ? "月" : "日"}</time></h3>
                          {childSummary && <p className="fusion-card-body">{childSummary}</p>}
                        </li>
                      )
                    })}
                  </ul>
                )}
                {isYear && (
                  <div className="fusion-tag-list">
                    {milestone.tags.map((tag) => <span key={tag}>{tag}</span>)}
                  </div>
                )}
              </VerticalTimelineElement>
            )
          })}
        </VerticalTimeline>
      )}
    </>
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
              <FusionChapters />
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
