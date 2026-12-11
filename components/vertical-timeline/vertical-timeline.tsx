"use client"

/**
 * Adapted from react-vertical-timeline-component (MIT).
 * https://github.com/stephane-monnot/react-vertical-timeline
 */

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { useInView } from "react-intersection-observer"
import { cn } from "@/lib/utils"
import "./vertical-timeline.css"

export function VerticalTimeline({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const root = useRef<HTMLOListElement>(null)

  useLayoutEffect(() => {
    const timeline = root.current
    if (!timeline) return

    const items = Array.from(timeline.querySelectorAll<HTMLElement>(":scope > .vtl-item"))
    const nodes = items.map((item) => item.querySelector<HTMLElement>(".vtl-node")!)
    const dates = items.map((item) => item.querySelector<HTMLTimeElement>(".vtl-date")!)
    const header = document.querySelector(".fusion-nav")
    const chapterHeader = timeline.parentElement?.querySelector(".fusion-chapter-nav")
    let frame = 0
    let current = -1

    const update = () => {
      frame = 0
      if (!items.length) return
      const top = Math.max(header?.getBoundingClientRect().bottom ?? 0, chapterHeader?.getBoundingClientRect().bottom ?? 0)
      const readingLine = top + Math.max(0, window.innerHeight - top) * 0.4
      const timelineTop = timeline.getBoundingClientRect().top
      const positions = nodes.map((node, index) => items[index].offsetTop + node.offsetTop + node.offsetHeight / 2)
      let next = 0
      while (next + 1 < positions.length && timelineTop + positions[next + 1] <= readingLine) next++
      if (next !== current) {
        dates[current]?.removeAttribute("aria-current")
        dates[next].setAttribute("aria-current", "true")
        current = next
      }
    }

    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const resize = new ResizeObserver(schedule)
    resize.observe(timeline)
    items.forEach((item) => resize.observe(item))
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    update()

    return () => {
      resize.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <ol ref={root} className={cn("vtl-root", className)}>{children}</ol>
}

export function VerticalTimelineElement({
  year,
  date,
  label,
  eventCount = 0,
  icon,
  accent,
  className,
  children,
}: {
  year: number
  date?: string
  label?: string
  eventCount?: number
  icon: ReactNode
  accent: string
  className?: string
  children: ReactNode
}) {
  const dateTime = date ?? String(year)
  const dateLabel = label ?? date?.replaceAll("-", ".") ?? year

  const { ref, inView } = useInView({
    rootMargin: "0px 0px -12% 0px",
    triggerOnce: true,
  })

  return (
    <li
      ref={ref}
      className={cn("vtl-item", inView && "is-visible", className)}
      style={{ "--vtl-accent": accent } as CSSProperties}
    >
      <span className="vtl-node" aria-hidden="true">
        {icon}
        {eventCount > 1 && (
          <span className="vtl-node-count">{eventCount}</span>
        )}
      </span>

      <time className="vtl-date" dateTime={dateTime}>
        {dateLabel}
      </time>

      <article className="vtl-card">{children}</article>
    </li>
  )
}
