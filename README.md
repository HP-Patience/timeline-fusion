<p align="center">
  <img src="./assets/readme/hero.png" width="100%" alt="时间折页：一条时间线，两种阅读尺度">
</p>

<p align="center">
  <strong>面向个人经历、产品演进与项目历程的可切换时间线界面。</strong><br>
  横向长卷用来浏览全貌，竖向章节用来停留细节；顶部开关在两种视图之间切换。
</p>

<p align="center">
  <a href="https://github.com/HP-Patience/timeline-fusion"><img src="https://img.shields.io/github/stars/HP-Patience/timeline-fusion?style=flat-square&label=stars" alt="GitHub Stars"></a>
  <a href="https://github.com/HP-Patience/timeline-fusion/commits/main"><img src="https://img.shields.io/github/last-commit/HP-Patience/timeline-fusion?style=flat-square&label=last%20commit" alt="Last Commit"></a>
  <a href="https://github.com/HP-Patience/timeline-fusion/issues"><img src="https://img.shields.io/github/issues/HP-Patience/timeline-fusion?style=flat-square&label=issues" alt="Open Issues"></a>
  <a href="https://github.com/HP-Patience/timeline-fusion/blob/main/LICENSE"><img src="https://img.shields.io/github/license/HP-Patience/timeline-fusion?style=flat-square&label=license" alt="MIT License"></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.2.10-000000?style=flat-square&logo=next.js" alt="Next.js 16.2.10"></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"></a>
</p>

<p align="center">
  <img src="./assets/readme/showcase-rail.png" width="100%" alt="时间折页长卷视图：沿时间坐标横向浏览完整经历">
</p>

<p align="center">
  <img src="./assets/readme/showcase-stack.png" width="100%" alt="时间折页章节视图：黑夜模式下沿中轴阅读事件细节">
</p>

## 它解决什么

时间线常被做成只能向下滚的长列表，或只能左右拖动的大画布。它们适合不同的阅读任务，却很少被放在同一个界面里。

时间折页把两者装进同一套页面框架：

- **长卷**：沿年份横向移动，适合快速浏览整段经历。
- **章节**：左右交错展开，适合逐条阅读事件与细节。
- **同点多事件**：同一天的事件共用一个轴节点，展开后按时间阅读。
- **移动端**：自动使用更适合触屏的竖向布局。
- **主题**：提供明暗模式，时间线与页面共用同一套视觉变量。

<p align="center">
  <img src="./assets/readme/section-proof.png" width="100%" alt="长卷与章节两种视图">
</p>

## 本地运行

环境要求：

- Node.js 20.9+
- Bun 1.3+

```bash
bun install
bun run dev
```

打开 [http://localhost:3000](http://localhost:3000)。默认进入长卷视图，页面右上角可切换到章节视图。

生产构建：

```bash
bun run build
bun run start
```

<p align="center">
  <img src="./assets/readme/section-run.png" width="100%" alt="安装依赖并启动开发服务器">
</p>

## 实现方式

页面入口在 `app/page.tsx`，由 `components/fusion/timeline-fusion.tsx` 负责双视图切换。

| 视图 | 实现 | 数据 |
| --- | --- | --- |
| 长卷 | 基于 Lifeline 的横向滚动画轴与粘性年份 | `lib/evilrabbit.ts` 中的原版 Evil Rabbit 案例 |
| 章节 | 本地化的 React Vertical Timeline 组件 | `lib/fusion-timeline.ts` 中的融合里程碑 |

两套实现共享页面、导航、主题和响应式框架，但各自保留最合适的交互方式。滚轮、拖拽、键盘和触屏手势由 Lifeline 的滚动逻辑处理。

## 目录结构

```text
app/                              页面、字体、全局样式与 Next.js 配置
components/fusion/                长卷 / 章节双视图页面
components/lifeline/              Lifeline 原始组件与滚动逻辑
components/vertical-timeline/     本地化的竖向交错时间线
lib/evilrabbit.ts                 Lifeline 原版案例数据
lib/fusion-timeline.ts            章节视图的里程碑数据
assets/readme/                    README 首屏、章节标记与真实截图
LICENSES/                         上游项目许可证
```

## 验证

```bash
bun run lint
bun run typecheck
bun run build
```

本项目已在桌面与移动端通过页面加载、长卷 / 章节切换、明暗主题与横向溢出检查。

## 上游与许可

本项目融合了以下两个 MIT 开源项目：

- [evilrabbit/lifeline](https://github.com/evilrabbit/lifeline)：横向滚动画轴、粘性年份、媒体卡片与滚动交互。许可见 [LICENSE](./LICENSE)。
- [stephane-monnot/react-vertical-timeline](https://github.com/stephane-monnot/react-vertical-timeline)：竖向交错卡片与进入动画。许可见 [react-vertical-timeline.LICENSE](./LICENSES/react-vertical-timeline.LICENSE)。

上游版权归各自作者所有。融合页面、统一视觉层与章节视图的数据和组件适配是在两者基础上的新增实现。
