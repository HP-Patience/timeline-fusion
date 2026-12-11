import type { LifelineEventImage, LifelineMarker, LifelineMetPerson } from "@/components/lifeline/types"

export type FusionIconName =
  | "pen"
  | "grid"
  | "rail"
  | "motion"
  | "layers"
  | "merge"

export interface FusionTimelineEvent {
  id: string
  date?: string
  occurredAt?: string
  time?: string
  title: string
  body?: string
  tags?: string[]
  participants?: LifelineMetPerson[]
  media?: LifelineEventImage
}

export interface FusionMilestone {
  id: string
  year: number
  date?: string
  era: string
  title: string
  excerpt: string
  monthSummaries?: Partial<Record<number, string>>
  daySummaries?: Record<string, string>
  timeSummaries?: Record<string, string>
  body: string
  tags: string[]
  accent: string
  icon: FusionIconName
  events?: FusionTimelineEvent[]
}

interface FusionChapterGroup {
  date: string
  milestone: FusionMilestone
  count: number
  events: FusionTimelineEvent[]
  summary?: string
}

export interface FusionTimeGroup {
  time: string
  summary: string
  events: FusionTimelineEvent[]
  participants: LifelineMetPerson[]
  media?: LifelineEventImage
}

function chapterDate(value: string | undefined, year: string) {
  if (!value?.startsWith(`${year}-`) || !/^\d{4}-(0[1-9]|1[0-2])(?:-\d{2})?$/.test(value)) return
  if (value.length === 7) return value
  const timestamp = Date.parse(value)
  if (Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value) return value
}

export function getFusionChapterGroups(milestones: FusionMilestone[], parent: string) {
  const precision = parent.length === 0 ? 4 : parent.length === 4 ? 7 : 10
  const groups = new Map<string, FusionChapterGroup>()

  for (const milestone of milestones) {
    const year = String(milestone.year)
    const fallback = chapterDate(milestone.date, year) ?? year
    const events = milestone.events?.length ? milestone.events : [undefined]

    for (const event of events) {
      const date = chapterDate(event?.date, year) ?? chapterDate(event?.occurredAt?.split("T")[0], year) ?? fallback
      if (date.length < precision || (parent && !date.startsWith(`${parent}-`))) continue

      const key = date.slice(0, precision)
      let group = groups.get(key)
      if (!group) {
        const summary = precision === 4
          ? milestone.excerpt
          : precision === 7
            ? milestone.monthSummaries?.[Number(key.slice(5, 7))]
            : milestone.daySummaries?.[key]
        group = { date: key, milestone, count: 0, events: [], summary }
        groups.set(key, group)
      }
      group.count++
      if (!event && precision === 4 && group.milestone === milestone) continue

      const record = event ?? { id: milestone.id, title: milestone.title, body: milestone.body, tags: milestone.tags }
      if (date === key) group.events.push(record)
    }
  }


  return [...groups.values()].sort((left, right) => left.date.localeCompare(right.date))
}

export function getFusionTimeGroups(
  milestone: FusionMilestone,
  date: string,
  events: FusionTimelineEvent[],
) {
  const groups = new Map<string, FusionTimeGroup>()

  for (const event of events) {
    const time = event.time ?? event.occurredAt?.match(/T(\d{2}:\d{2})/)?.[1] ?? "时间未记录"
    let group = groups.get(time)
    if (!group) {
      group = {
        time,
        summary: milestone.timeSummaries?.[`${date}|${time}`] ?? event.body ?? event.title,
        events: [],
        participants: [],
        media: event.media,
      }
      groups.set(time, group)
    }
    group.events.push(event)
    for (const participant of event.participants ?? []) {
      if (!group.participants.some(({ name }) => name === participant.name)) {
        group.participants.push(participant)
      }
    }
  }

  return [...groups.values()].sort((left, right) => {
    const leftTime = left.time === "时间未记录" ? "99:99" : left.time
    const rightTime = right.time === "时间未记录" ? "99:99" : right.time
    return leftTime.localeCompare(rightTime)
  })
}

export const fusionMilestones: FusionMilestone[] = [
  {
    id: "paper-line",
    year: 2016,
    era: "纸面",
    title: "第一根线",
    excerpt: "散落的片段第一次按时间排开，方向感由此出现。",
    body: "从一张没有比例尺的草图开始，日期不是刻度，而是记忆重新排序的借口。线很细，却让前后关系第一次变得清楚。",
    tags: ["草图", "顺序", "记忆"],
    accent: "#e34a2f",
    icon: "pen",
  },
  {
    id: "grid-rhythm",
    year: 2018,
    era: "结构",
    title: "网格开始呼吸",
    excerpt: "规则被放上页面，留白成为时间的一部分。",
    body: "卡片、年份和节点获得各自的边界。真正的秩序不是把内容塞进格子，而是让每一段停顿都有位置。",
    tags: ["网格", "留白", "秩序"],
    accent: "#b94b68",
    icon: "grid",
  },
  {
    id: "horizontal-turn",
    year: 2020,
    era: "转折",
    title: "时间被横向拉开",
    excerpt: "一条线的展开方式改变，浏览节奏也随之改变。",
    body: "竖向阅读强调深度，横向移动强调距离。滚轮不再只是向下翻页，而像拖动一条藏在窗口后面的胶片。",
    tags: ["横向", "长卷", "节奏"],
    accent: "#167a68",
    icon: "rail",
  },
  {
    id: "scroll-narrative",
    year: 2022,
    era: "动效",
    title: "滚动成为叙事",
    excerpt: "位置的改变开始承担意义，而不只是移动画面。",
    body: "当轴线随着滚动逐段被画出，内容不再瞬间抵达。观众看见的是一段路，而不是一组静态结果。",
    tags: ["滚动", "进度", "视线"],
    accent: "#bd7a18",
    icon: "motion",
  },
  {
    id: "card-tactility",
    year: 2024,
    era: "触感",
    title: "卡片有了触感",
    excerpt: "这一年从收集版式参考开始，做了卡片原型和手机端试读，定下章节布局，也整理了设计手记。",
    monthSummaries: {
      3: "从纸质档案借鉴版式，确定日期和正文在卡片里的摆放方向。",
      6: "原型做出来后，用明暗主题和手机窄屏检验卡片的阅读效果。",
      9: "根据试读结果定下桌面和手机上的章节卡片布局。",
    },
    daySummaries: {
      "2024-06-05": "完成第一版卡片原型，确认卡片宽度和段落留白。",
      "2024-06-21": "在手机宽度下试读卡片，检查换行和正文间距。",
      "2024-09-12": "根据试读结果确定章节卡片的最终布局。",
    },
    timeSummaries: {
      "2024-06-05|10:00": "做出第一版卡片原型，确认基础宽度和段落节奏。",
      "2024-06-21|15:30": "在手机宽度下完成一轮阅读测试，调整标题与正文间距。",
      "2024-09-12|11:00": "结束布局对照，确定章节卡片的最终排版。",
    },
    body: "信息被压进卡片，质感被放到表面。每一次悬停都像指尖掠过纸边，界面开始拥有重量和温度。",
    tags: ["卡片", "层次", "交互"],
    accent: "#6b56a5",
    icon: "layers",
    events: [
      {
        id: "card-notes",
        title: "整理卡片设计手记",
        body: "把散落在草稿里的卡片尺寸、标题层级和内容留白整理成一份手记。",
      },
      {
        id: "card-reference-board",
        date: "2024-03",
        title: "建立版式参考板",
        body: "收集书页、展签和档案卡片的版式，比较日期与正文的摆放方式。",
      },
      {
        id: "card-theme-study",
        date: "2024-06",
        title: "对照明暗主题",
        body: "把同一组卡片分别放进浅色和深色背景，检查正文与次要信息的对比度。",
      },
      {
        id: "card-first-prototype",
        date: "2024-06-05",
        time: "10:00",
        title: "完成第一版卡片原型",
        body: "用三条长短不同的记录确认卡片宽度和段落留白。",
      },
      {
        id: "card-mobile-review",
        date: "2024-06-21",
        time: "15:30",
        title: "试读手机端排版",
        body: "在窄屏上逐张检查标题换行、时间标签和正文之间的间距。",
      },
      {
        id: "card-layout-review",
        date: "2024-09-12",
        time: "11:00",
        title: "定稿章节卡片布局",
        body: "桌面端保留左右交错的阅读节奏，手机端采用单列，给长标题留出换行空间。",
      },
    ],
  },
  {
    id: "fusion",
    year: 2026,
    date: "2026-06-18",
    era: "汇合",
    title: "两条时间线汇合",
    excerpt: "这一年把横向长卷和竖向章节合到一起，让同一个日期可以记录多件事。",
    monthSummaries: {
      6: "完成长卷归档和章节接入，并用同一天的三条记录检验事件分组。",
    },
    daySummaries: {
      "2026-06-18": "同一天完成长卷归档、章节接入，并确认同点多事件的展示方式。",
    },
    timeSummaries: {
      "2026-06-18|09:30": "把完整经历整理进可拖动的横向长卷。",
      "2026-06-18|14:00": "把长卷数据接入章节视图，并保留事件顺序。",
      "2026-06-18|时间未记录": "补上同日多事件的展示案例。",
    },
    body: "这不是两个演示页并排摆放。同一批里程碑拥有了两种阅读尺度：一种适合远望，一种适合停留，切换时内容保持不变。",
    tags: ["融合", "双视图", "同一数据"],
    accent: "#d8462b",
    icon: "merge",
    events: [
      {
        id: "rail-archive",
        occurredAt: "2026-06-18T09:30:00+08:00",
        time: "09:30",
        title: "横向长卷归档",
        body: "完整经历被压缩成一条可拖动的坐标轴。",
        participants: [{ name: "林一（示例）" }],
        media: { src: "/images/chapters/rail.webp", video: "/images/chapters/rail.mp4", alt: "长卷滚动演示" },
      },
      {
        id: "stack-chapter",
        occurredAt: "2026-06-18T14:00:00+08:00",
        time: "14:00",
        title: "竖向章节接入",
        body: "同一天的事件沿中轴展开，并保留各自的顺序。",
        participants: [{ name: "林一（示例）" }],
        media: { src: "/images/chapters/stack.webp", alt: "时间折页章节视图截图" },
      },
      {
        id: "same-day-record",
        time: "时间未记录",
        title: "首个同点多事件案例",
        body: "一个日期节点承载多个事件，而不是生成重复节点。",
      },
    ],
  },
]

export const fusionLifeline = {
  name: "时间折页",
  birthYear: fusionMilestones[0].year,
  markers: fusionMilestones.map<LifelineMarker>((milestone) => ({
    id: milestone.id,
    year: milestone.year,
    date: milestone.date,
    label: milestone.date?.replaceAll("-", ".") ?? String(milestone.year),
    events:
      milestone.events?.map((event) => ({
        id: event.id,
        occurredAt: event.occurredAt,
        time: event.time,
        title: event.title,
        text: event.body ?? event.title,
      })) ?? [`${milestone.title} — ${milestone.excerpt}`],
  })),
}

export const fusionRange = {
  from: fusionMilestones[0].year,
  to: fusionMilestones[fusionMilestones.length - 1].year,
  count: fusionMilestones.length,
}
