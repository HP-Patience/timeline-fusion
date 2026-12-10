import Image from "next/image"
import type { ReactNode } from "react"
import type { LifelineEvent, LifelineMarker } from "./types"

export interface AggregatedLifelinePerson {
  name: string
  mentor: boolean
  met: boolean
  photo?: string
}

export function aggregateLifelinePeople(
  marker: LifelineMarker,
): AggregatedLifelinePerson[] {
  const map = new Map<string, AggregatedLifelinePerson>()

  const add = (
    name: string,
    type: "mentor" | "met",
    photo?: string,
  ) => {
    const person = map.get(name) ?? { name, mentor: false, met: false }
    person[type] = true
    person.photo = person.photo ?? photo
    map.set(name, person)
  }

  marker.mentors?.forEach((person) =>
    add(person.name, "mentor", person.photo),
  )
  marker.met?.forEach((person) => add(person.name, "met", person.photo))

  return [...map.values()]
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
}

export function LifelineEventWithParticipants({
  event,
  children,
}: {
  event: LifelineEvent
  children: ReactNode
}) {
  const participants =
    typeof event === "string" || Array.isArray(event) ? undefined : event.participants
  if (!participants?.length) return children

  return (
    <div className="flex items-start justify-between gap-2.5">
      <div className="min-w-0">{children}</div>
      <ul aria-label="事件参与者" className="flex max-w-[40%] shrink-0 flex-wrap justify-end gap-1">
        {participants.map(({ name, photo }) => (
          <li key={name} title={name} className="shrink-0">
            {photo ? (
              <Image src={photo} alt={name} width={24} height={24} className="size-6 rounded-full object-cover" />
            ) : (
              <span aria-label={name} role="img" className="grid size-6 place-items-center rounded-full bg-zinc-200 text-[10px] font-semibold text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100">
                {getInitials(name)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

interface LifelinePeopleProps {
  people: AggregatedLifelinePerson[]
  allowWrap?: boolean
}

export function LifelinePeople({
  people,
  allowWrap = false,
}: LifelinePeopleProps) {
  if (people.length === 0) return null

  return (
    <div className="w-full space-y-3">
      {people.map((person) => (
        <div key={person.name} className="flex w-full items-center gap-2.5">
          <div className="flex w-3 shrink-0 items-center justify-center gap-0.5">
            {person.mentor && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-blue-500"
                aria-hidden="true"
              />
            )}
            {person.met && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-pink-500"
                aria-hidden="true"
              />
            )}
          </div>
          {person.photo ? (
            <Image
              src={person.photo}
              alt={person.name}
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[10px] font-medium text-white transition-colors duration-300 dark:bg-white dark:text-black">
              {getInitials(person.name)}
            </span>
          )}
          <p
            className={
              allowWrap
                ? "text-left text-[13px] leading-snug text-zinc-500 transition-colors duration-300"
                : "whitespace-nowrap text-left text-[13px] text-zinc-500 transition-colors duration-300 group-hover:text-zinc-700 dark:group-hover:text-zinc-400"
            }
          >
            {person.name}
          </p>
        </div>
      ))}
    </div>
  )
}
