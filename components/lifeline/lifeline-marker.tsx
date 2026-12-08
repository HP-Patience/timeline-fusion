"use client"

import { forwardRef, useState, type CSSProperties } from "react"
import { ChevronDown, Film, Image as ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { CompanyIcon } from "./company-icon"
import {
  getLifelineEventEffect,
  getLifelineEventImage,
  getLifelineEventKey,
  getLifelineEventTime,
  getLifelineEventTitle,
  LifelineEventText,
} from "./lifeline-event"
import { useLifelineFireworks } from "./lifeline-fireworks"
import { useLifelineHoverImage } from "./lifeline-hover-image"
import { aggregateLifelinePeople, LifelinePeople } from "./lifeline-people"
import type { LifelineMarker } from "./types"

interface LifelineMarkerColumnProps {
  marker: LifelineMarker
  birthYear: number
  minWidth: number
  animateIntro?: boolean
  introDelay?: number
  introDuration?: number
}

function getEventSortValue(event: LifelineMarker["events"][number]) {
  if (
    typeof event === "object" &&
    !Array.isArray(event) &&
    "occurredAt" in event &&
    event.occurredAt
  ) {
    const timestamp = Date.parse(event.occurredAt)
    if (Number.isFinite(timestamp)) return timestamp
  }

  return Number.POSITIVE_INFINITY
}

export const LifelineMarkerColumn = forwardRef<
  HTMLDivElement,
  LifelineMarkerColumnProps
>(function LifelineMarkerColumn(
  {
    marker,
    birthYear,
    minWidth,
    animateIntro = false,
    introDelay = 0,
    introDuration = 420,
  },
  ref,
) {
  const age = marker.age ?? marker.year - birthYear
  const people = aggregateLifelinePeople(marker)
  const hoverImage = useLifelineHoverImage()
  const fireworks = useLifelineFireworks()
  const isDateGroup = Boolean(marker.date && marker.events.length > 1)
  const [isExpanded, setIsExpanded] = useState(false)
  const orderedEvents = isDateGroup
    ? [...marker.events].sort(
        (left, right) => getEventSortValue(left) - getEventSortValue(right),
      )
    : marker.events
  const visibleEvents =
    isDateGroup && !isExpanded ? orderedEvents.slice(0, 1) : orderedEvents
  const markerDateLabel =
    marker.label ?? marker.date?.replaceAll("-", ".") ?? marker.year

  return (
    <div
      ref={ref}
      className="group relative shrink-0 pr-8 transition-opacity duration-300 ease-out will-change-opacity"
      style={{ width: minWidth }}
      aria-label={markerDateLabel.toString()}
    >
      <div
        className={cn("relative", animateIntro && "lifeline-marker-intro")}
        style={{
          animationDelay: animateIntro ? `${introDelay}ms` : undefined,
          ...(animateIntro
            ? ({
                "--lifeline-marker-fade-ms": `${introDuration}ms`,
              } as CSSProperties)
            : {}),
        }}
      >
        <div
          className="absolute left-0 top-[var(--lifeline-rail)] z-10 flex -translate-y-1/2 items-center gap-1.5"
          aria-hidden="true"
        >
          <span className="h-[10px] w-px bg-zinc-400 transition-colors duration-300 group-hover:bg-zinc-600 dark:bg-zinc-700 dark:group-hover:bg-zinc-400" />
          {isDateGroup && (
            <span className="grid h-4 min-w-4 place-items-center rounded-full bg-zinc-700 px-1 font-mono text-[9px] font-bold leading-none text-white dark:bg-zinc-200 dark:text-zinc-900">
              {marker.events.length}
            </span>
          )}
        </div>

        <div className="flex w-full flex-col items-start text-left">
          <p className="mb-5 h-4 text-[11px] font-medium leading-4 tabular-nums text-zinc-500 transition-colors duration-300 group-hover:text-black dark:text-zinc-600 dark:group-hover:text-zinc-400">
            {age}
          </p>

          <div className="mb-6 flex h-5 items-center gap-2 whitespace-nowrap text-[15px] font-medium leading-5 tabular-nums text-zinc-500 transition-colors duration-300 group-hover:text-black dark:group-hover:text-white">
            <time dateTime={marker.date}>{markerDateLabel}</time>
            {isDateGroup && (
              <span className="font-mono text-[9px] font-bold uppercase leading-none tracking-[0.04em] text-zinc-400 dark:text-zinc-500">
                {marker.events.length} events
              </span>
            )}
          </div>

          <div className="relative w-full pb-10 text-zinc-500 transition-colors duration-300 group-hover:text-black dark:group-hover:text-zinc-300">
            {/* When this column carries people, the content block reserves
                the band's height as a floor: short and average columns put
                their portraits on the same line as every other column, and
                a column whose events run past the floor pushes its own
                portraits below them instead of under them. pb-6 is the gap
                in the overflow case — absorbed by the floor otherwise. */}
            <div
              className={cn(
                "flex w-full flex-col items-start pt-6",
                people.length > 0 &&
                  "min-h-[var(--lifeline-people-top)] pb-6",
              )}
            >
              {marker.badges && marker.badges.length > 0 && (
                <div className="mb-3 flex items-center justify-start gap-2">
                  {marker.badges.map((badge) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={badge.src}
                      src={badge.src}
                      alt={badge.alt}
                      className="h-6 w-6 object-contain opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  ))}
                </div>
              )}

              {marker.companies && marker.companies.length > 0 && (
                <div className="mb-2 flex items-center justify-start gap-1.5">
                  {marker.companies.map((company) => (
                    <CompanyIcon
                      key={company.id}
                      id={company.id}
                      label={company.name}
                      className="opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                    />
                  ))}
                </div>
              )}

              <div className="min-h-[3.25rem] space-y-4">
                {visibleEvents.map((event, index) => {
                  const image = getLifelineEventImage(event)
                  const effect = getLifelineEventEffect(event)
                  const eventTime = getLifelineEventTime(event)
                  const eventTitle = getLifelineEventTitle(event)

                  return (
                    <p
                      key={getLifelineEventKey(event, index)}
                      className={cn(
                        "max-w-[18rem] text-left text-[14px] leading-[1.55] tracking-[-0.01em]",
                        effect && "cursor-pointer",
                      )}
                      data-lifeline-interactive={effect ? "" : undefined}
                      onMouseEnter={
                        image && hoverImage
                          ? () => hoverImage.show(image)
                          : undefined
                      }
                      onMouseLeave={
                        image && hoverImage ? hoverImage.hide : undefined
                      }
                      onClick={
                        effect && fireworks
                          ? () => fireworks.launch(effect)
                          : undefined
                      }
                    >
                      {eventTime && (
                        <span className="mb-1 block font-mono text-[10px] font-bold uppercase leading-none tracking-[0.04em] text-zinc-400 dark:text-zinc-500">
                          {eventTime}
                        </span>
                      )}
                      {eventTitle && (
                        <span className="mb-1 block font-semibold text-current">
                          {eventTitle}
                        </span>
                      )}
                      <LifelineEventText event={event} />
                      {image && (
                        // Glued to the last word with a no-break space so
                        // the icon can never wrap onto a line of its own.
                        <span className="whitespace-nowrap">
                          {" "}
                          {image.video ? (
                            <Film
                              className="ml-0.5 inline-block h-3 w-3 -translate-y-px text-zinc-400 transition-colors duration-300 dark:text-zinc-600"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          ) : (
                            <ImageIcon
                              className="ml-0.5 inline-block h-3 w-3 -translate-y-px text-zinc-400 transition-colors duration-300 dark:text-zinc-600"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      )}
                    </p>
                  )
                })}

                {isDateGroup && (
                  <button
                    type="button"
                    data-lifeline-interactive=""
                    aria-expanded={isExpanded}
                    onClick={() => setIsExpanded((current) => !current)}
                    className="inline-flex items-center gap-1.5 text-left font-mono text-[10px] font-bold uppercase tracking-[0.04em] text-zinc-500 transition-colors duration-300 hover:text-black dark:text-zinc-500 dark:hover:text-white"
                  >
                    <span>
                      {isExpanded
                        ? "收起事件"
                        : `查看全部 ${marker.events.length} 个事件`}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-300",
                        isExpanded && "rotate-180",
                      )}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>

            {people.length > 0 && (
              <div className="w-full">
                <LifelinePeople people={people} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
