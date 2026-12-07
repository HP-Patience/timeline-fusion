"use client"

/**
 * Adapted from react-vertical-timeline-component (MIT).
 * https://github.com/stephane-monnot/react-vertical-timeline
 */

import type { CSSProperties, ReactNode } from "react"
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
  return <ol className={cn("vtl-root", className)}>{children}</ol>
}

export function VerticalTimelineElement({
  year,
  icon,
  accent,
  className,
  children,
}: {
  year: number
  icon: ReactNode
  accent: string
  className?: string
  children: ReactNode
}) {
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
      </span>

      <time className="vtl-date" dateTime={String(year)}>
        {year}
      </time>

      <article className="vtl-card">{children}</article>
    </li>
  )
}
