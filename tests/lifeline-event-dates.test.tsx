import assert from "node:assert/strict"
import { test } from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import { LifelineMarkerColumn } from "@/components/lifeline/lifeline-marker"
import type { LifelineMarker } from "@/components/lifeline/types"
import { evilrabbitRailMarkers } from "@/lib/evilrabbit"

function renderMarker(marker: LifelineMarker) {
  return renderToStaticMarkup(
    <LifelineMarkerColumn marker={marker} birthYear={1986} minWidth={260} collapseMultiEventMarkers />,
  )
}

test("shows the documented Geist release month without guessing a day", () => {
  const marker = evilrabbitRailMarkers.find(({ id }) => id === "geist")
  assert.ok(marker)
  const html = renderMarker(marker)
  assert.match(html, /<time dateTime="2023">2023<\/time>/)
  assert.match(html, /<time dateTime="2023-10"[^>]*>10 月<\/time>/)
  assert.doesNotMatch(html, /dateTime="2023-10-\d{2}/)
})

test("does not invent any dates for year-only events", () => {
  const html = renderMarker({ id: "year", year: 2014, events: ["First event", "Second event"] })
  assert.equal(html.match(/<time\b/g)?.length, 1)
  assert.match(html, /2 个事件/)
})

test("groups events on the same day under a single date and keeps both participants", () => {
  const participants = [{ name: "Test participant", photo: "/portrait.png" }]
  const html = renderMarker({
    id: "year",
    year: 2026,
    events: [
      { occurredAt: "2026-10-24T14:00:00+08:00", text: "Afternoon", participants },
      { occurredAt: "2026-10-24T01:30:00+08:00", text: "Morning", participants },
      { date: "2026-10-25", text: "Next day" },
      { date: "2026-11", text: "Month only" },
      "Year only",
    ],
  })
  assert.equal(html.match(/dateTime="2026-10-24"/g)?.length, 1)
  assert.match(html, /<summary[^>]*><span><time dateTime="2026-10-24">10 月 24 日<\/time> · 2 个事件/)
  assert.match(html, /<time dateTime="2026-10-25"[^>]*>10 月 25 日<\/time>/)
  assert.match(html, /<time dateTime="2026-11"[^>]*>11 月<\/time>/)
  assert.match(html, /Morning.*Afternoon.*Next day/)
  assert.equal(html.match(/alt="Test participant"/g)?.length, 2)
})

test("keeps an explicit day marker off the year axis and labels its group once", () => {
  const html = renderMarker({ id: "day", year: 2026, date: "2026-06-18", events: ["First", "Second"] })
  assert.match(html, /<time dateTime="2026">2026<\/time>/)
  assert.equal(html.match(/dateTime="2026-06-18"/g)?.length, 1)
  assert.match(html, /dateTime="2026-06-18">6 月 18 日<\/time> · 2 个事件/)
})
