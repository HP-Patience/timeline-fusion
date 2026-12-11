import assert from "node:assert/strict"
import { test } from "node:test"
import * as timeline from "@/lib/fusion-timeline"
import type { FusionMilestone } from "@/lib/fusion-timeline"

const sample = timeline.fusionMilestones[0]
const entries: FusionMilestone[] = [
  {
    ...sample,
    year: 2026,
    events: [
      { id: "later", date: "2026-11-09", title: "Later" },
      { id: "month-only", date: "2026-06", title: "Month only" },
      { id: "year-only", title: "Year only" },
      { id: "invalid-day", date: "2026-02-30", title: "Invalid day" },
      { id: "july-only", date: "2026-07", title: "July only" },
    ],
  },
  {
    ...sample,
    id: "june",
    year: 2026,
    date: "2026-06-18",
    events: [
      { id: "no-time", title: "Day known, time unknown" },
      { id: "morning", occurredAt: "2026-06-18T01:30:00+08:00", title: "Morning" },
    ],
  },
]

test("only shows known calendar buckets and keeps events at their recorded precision", () => {
  const groups = timeline.getFusionChapterGroups
  assert.equal(typeof groups, "function", "chapter date grouping is available")
  assert.deepEqual(groups(entries, "").map(({ date, events }) => [date, events.map(({ id }) => id)]), [
    ["2026", ["year-only", "invalid-day"]],
  ])
  assert.deepEqual(groups(entries, "2026").map(({ date, events }) => [date, events.map(({ id }) => id)]), [
    ["2026-06", ["month-only"]], ["2026-07", ["july-only"]], ["2026-11", []],
  ])
  assert.deepEqual(groups(entries, "2026-06").map(({ date, events }) => [date, events.map(({ id }) => id)]), [
    ["2026-06-18", ["no-time", "morning"]],
  ])
  assert.deepEqual(groups(entries, "2026-07"), [])
  assert.deepEqual(groups(timeline.fusionMilestones, "2016"), [])
})

test("the existing chapter example supplies three events for one day", () => {
  const groups = timeline.getFusionChapterGroups
  assert.equal(typeof groups, "function", "chapter date grouping is available")
  assert.deepEqual(groups(timeline.fusionMilestones, "2026-06").map(({ date, count }) => [date, count]), [
    ["2026-06-18", 3],
  ])
})

test("the 2024 example shows year, month and day precision without filling calendar gaps", () => {
  const groups = timeline.getFusionChapterGroups
  const milestones = timeline.fusionMilestones
  assert.deepEqual(groups(milestones, "").find(({ date }) => date === "2024")?.events.map(({ id }) => id), [
    "card-notes",
  ])
  assert.deepEqual(groups(milestones, "2024").map(({ date, events }) => [date, events.map(({ id }) => id)]), [
    ["2024-03", ["card-reference-board"]],
    ["2024-06", ["card-theme-study"]],
    ["2024-09", []],
  ])
  assert.deepEqual(groups(milestones, "2024-03"), [])
  assert.deepEqual(groups(milestones, "2024-06").map(({ date }) => date), ["2024-06-05", "2024-06-21"])
  assert.deepEqual(groups(milestones, "2024-09").map(({ date }) => date), ["2024-09-12"])
})

test("each level exposes exactly one summary for its visible time unit", () => {
  const groups = timeline.getFusionChapterGroups
  const milestones = timeline.fusionMilestones

  assert.deepEqual(groups(milestones, "2024").map(({ date, summary }) => [date, summary]), [
    ["2024-03", "从纸质档案借鉴版式，确定日期和正文在卡片里的摆放方向。"],
    ["2024-06", "原型做出来后，用明暗主题和手机窄屏检验卡片的阅读效果。"],
    ["2024-09", "根据试读结果定下桌面和手机上的章节卡片布局。"],
  ])
  assert.deepEqual(groups(milestones, "2024-06").map(({ date, summary }) => [date, summary]), [
    ["2024-06-05", "完成第一版卡片原型，确认卡片宽度和段落留白。"],
    ["2024-06-21", "在手机宽度下试读卡片，检查换行和正文间距。"],
  ])

  const day = groups(milestones, "2026-06")[0]
  assert.equal(day.summary, "同一天完成长卷归档、章节接入，并确认同点多事件的展示方式。")
  assert.deepEqual(timeline.getFusionTimeGroups(day.milestone, day.date, day.events).map(({ time, summary }) => [time, summary]), [
    ["09:30", "把完整经历整理进可拖动的横向长卷。"],
    ["14:00", "把长卷数据接入章节视图，并保留事件顺序。"],
    ["时间未记录", "补上同日多事件的展示案例。"],
  ])
})

test("events sharing one time are collapsed into a single time summary", () => {
  const marker = timeline.fusionMilestones.find(({ id }) => id === "fusion")!
  const events = [
    { id: "one", time: "09:30", title: "Archive", body: "One" },
    { id: "two", time: "09:30", title: "Check", body: "Two" },
  ]
  const groups = timeline.getFusionTimeGroups(
    { ...marker, timeSummaries: { "2026-06-18|09:30": "Both happened at the same time." } },
    "2026-06-18",
    events,
  )
  assert.deepEqual(groups.map(({ time, summary, events: grouped }) => [time, summary, grouped.map(({ id }) => id)]), [
    ["09:30", "Both happened at the same time.", ["one", "two"]],
  ])
})
