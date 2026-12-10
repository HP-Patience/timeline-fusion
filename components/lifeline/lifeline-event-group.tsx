import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import {
  getLifelineEventKey,
  getLifelineEventTime,
  getLifelineEventTitle,
} from "./lifeline-event"
import { LifelineEventWithParticipants } from "./lifeline-people"
import type { LifelineEvent, LifelineMarker } from "./types"

function calendarDate(value?: string) {
  if (!value || !/^\d{4}-(0[1-9]|1[0-2])(?:-\d{2})?$/.test(value)) return undefined
  if (value.length === 7) return value
  const timestamp = Date.parse(value)
  if (Number.isFinite(timestamp) && new Date(timestamp).toISOString().startsWith(value)) return value
}

function eventDate(event: LifelineEvent, fallback?: string) {
  if (typeof event === "string" || Array.isArray(event)) return fallback
  return calendarDate(event.date) ?? calendarDate(event.occurredAt?.split("T")[0]) ?? fallback
}

function eventTimestamp(event: LifelineEvent) {
  if (typeof event === "string" || Array.isArray(event) || !event.occurredAt) {
    return Number.POSITIVE_INFINITY
  }
  const timestamp = Date.parse(event.occurredAt)
  return Number.isFinite(timestamp) ? timestamp : Number.POSITIVE_INFINITY
}

function EventDate({ date, className }: { date: string; className?: string }) {
  const [, month, day] = date.split("-")
  return (
    <time dateTime={date} className={className}>
      {`${Number(month)} 月${day ? ` ${Number(day)} 日` : ""}`}
    </time>
  )
}

export function LifelineEventGroup({
  marker,
  grouped,
  renderEvent,
}: {
  marker: LifelineMarker
  grouped: boolean
  renderEvent: (event: LifelineEvent, index: number, grouped: boolean) => ReactNode
}) {
  const markerDate = calendarDate(marker.date)
  const days = new Map<string, LifelineEvent[]>()
  const undated: LifelineEvent[] = []
  for (const event of marker.events) {
    const date = eventDate(event, markerDate)
    if (date?.length !== 10) {
      undated.push(event)
      continue
    }
    const sameDay = days.get(date)
    if (sameDay) sameDay.push(event)
    else days.set(date, [event])
  }

  if (days.size === 0) {
    return (
      <EventSection events={undated} grouped={grouped} fallbackDate={markerDate} renderEvent={renderEvent} />
    )
  }

  return (
    <div className="w-full space-y-4">
      {[...days].sort(([left], [right]) => left.localeCompare(right)).map(([date, events]) => (
        <EventSection key={date} events={events} date={date} grouped={events.length > 1} renderEvent={renderEvent} />
      ))}
      {undated.length > 0 && (
        <EventSection events={undated} grouped={grouped && undated.length > 1} fallbackDate={markerDate} renderEvent={renderEvent} />
      )}
    </div>
  )
}

const dateLabelClass = "mb-1 block text-[11px] font-semibold tabular-nums text-zinc-600 dark:text-zinc-400"

function EventSection({
  events,
  date,
  fallbackDate,
  grouped,
  renderEvent,
}: {
  events: LifelineEvent[]
  date?: string
  fallbackDate?: string
  grouped: boolean
  renderEvent: (event: LifelineEvent, index: number, grouped: boolean) => ReactNode
}) {
  if (!grouped) {
    return (
      <div className="space-y-4">
        {events.map((event, index) => {
          const knownDate = date ?? eventDate(event, fallbackDate)
          const content = renderEvent(event, index, false)
          return (
            <LifelineEventWithParticipants key={getLifelineEventKey(event, index)} event={event}>
              {knownDate ? (
                <div>
                  <EventDate date={knownDate} className={dateLabelClass} />
                  {content}
                </div>
              ) : content}
            </LifelineEventWithParticipants>
          )
        })}
      </div>
    )
  }

  const orderedEvents = date ? [...events].sort((left, right) => eventTimestamp(left) - eventTimestamp(right)) : events

  return (
    <details open className="lifeline-annotation group/disclosure" data-lifeline-event-group="">
      <summary
        data-lifeline-interactive=""
        className="lifeline-annotation-trigger flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
      >
        {date ? (
          <span><EventDate date={date} />{` · ${events.length} 个事件`}</span>
        ) : `${events.length} 个事件`}
        <ChevronDown aria-hidden="true" className="lifeline-annotation-chevron size-3.5 shrink-0 group-open/disclosure:rotate-180" />
      </summary>
      <ol className="lifeline-annotation-list list-decimal space-y-3 marker:font-mono marker:text-xs marker:font-semibold marker:text-transparent">
        {orderedEvents.map((event, index) => {
          const knownDate = date ? undefined : eventDate(event, fallbackDate)
          const time = getLifelineEventTime(event)
          return (
            <li
              key={getLifelineEventKey(event, index)}
              className="relative pl-1"
            >
              <span aria-hidden="true" className="lifeline-annotation-number font-mono text-xs font-semibold">
                {index + 1}.
              </span>
              <LifelineEventWithParticipants event={event}>
                {knownDate && <EventDate date={knownDate} className={dateLabelClass} />}
                {time && (
                  <span className="mb-1 block font-mono text-[11px] font-semibold">
                    {time}
                  </span>
                )}
                <strong className="mb-1 block text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {getLifelineEventTitle(event) ?? `事件 ${index + 1}`}
                </strong>
                {renderEvent(event, index, true)}
              </LifelineEventWithParticipants>
            </li>
          )
        })}
      </ol>
    </details>
  )
}
