import type { LifelineMarker } from "@/components/lifeline/types"

export type FusionIconName =
  | "pen"
  | "grid"
  | "rail"
  | "motion"
  | "layers"
  | "merge"

export interface FusionTimelineEvent {
  id: string
  occurredAt?: string
  time?: string
  title: string
  body?: string
  tags?: string[]
}

export interface FusionMilestone {
  id: string
  year: number
  date?: string
  era: string
  title: string
  excerpt: string
  body: string
  tags: string[]
  accent: string
  icon: FusionIconName
  events?: FusionTimelineEvent[]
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
    excerpt: "层次、阴影与悬停反馈让档案更像可以被拿起的物件。",
    body: "信息被压进卡片，质感被放到表面。每一次悬停都像指尖掠过纸边，界面开始拥有重量和温度。",
    tags: ["卡片", "层次", "交互"],
    accent: "#6b56a5",
    icon: "layers",
  },
  {
    id: "fusion",
    year: 2026,
    date: "2026-06-18",
    era: "汇合",
    title: "两条时间线汇合",
    excerpt: "横向的旅程与竖向的章节，共用同一组时间坐标。",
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
      },
      {
        id: "stack-chapter",
        occurredAt: "2026-06-18T14:00:00+08:00",
        time: "14:00",
        title: "竖向章节接入",
        body: "同一天的事件沿中轴展开，并保留各自的顺序。",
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
