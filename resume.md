# 任明鑫 · 高级前端工程师

> 8 年前端经验 · React / Vue 双栈 · BPM 工作流引擎 · 工程化 · AI Agent 工程化
> 邮箱：916586942@qq.com · GitHub：https://github.com/renmingxin · Gitee：https://gitee.com/renmingxin

## 个人优势

- 8 年前端开发经验，跨游戏、民航、OA 三个行业；带过 3–4 人团队，主导技术架构、选型评审与研发效能体系建设。
- 熟悉企业级 BPM 工作流引擎前端架构，具备审批动作抽象能力，以事件总线 + 公共 Hook 统一收口提交前校验、敏感词、回调，实现审批动作的统一调度与执行。
- 熟悉 Module Federation / qiankun 微前端拆分与沙箱隔离、公共依赖共享取舍，能结合大型中后台做模块边界与渐进式迁移设计。
- 熟悉 AI Agent 工程化：LangChain.js / LangGraph.js 有状态编排、流式对话、Function Calling、多轮记忆、RAG 与 MCP 工具接入；熟练使用 Codex / Claude Code / Cursor 并沉淀提示词规范与 AI 产出 Code Review 清单。

## 能力概述

- **语言基础**：HTML5 / CSS3 / TypeScript；原型链、闭包、事件循环、函数式编程与常用设计模式。
- **前端框架**：React 19（Hooks、Concurrent、Suspense、Redux / Recoil、React Router），Vue 3（Composition API、Pinia）；理解 Fiber 调度与响应式依赖收集；复杂表单与大数据量列表渲染优化。
- **后端 BFF**：NestJS 模块化、依赖注入，数据聚合、多端接口适配、鉴权控制与 WebSocket 实时数据处理。
- **构建工程化**：Vite / Webpack / Rollup 原理与性能优化，产物体积压缩与构建提速，按需加载、分包策略与体积分析；关注 Rolldown / Turbopack 演进。
- **质量体系**：pnpm Monorepo 组件库体系，ESLint / Prettier / Husky / Commitlint / lint-staged 规范与 CI 卡点。

## 工作经历

### 2022.07 – 至今 · 致远互联（OA）· 高级前端工程师

主导 V8 平台 BPM 工作流引擎设计态与运行态前端架构，支撑流程设计、审批流转、三方表单融合的全链路交付；作为前端技术接口人拉通业务、产品、测试与实施团队。从零沉淀审批动作协议、元数据驱动查询、万级虚拟列表与轻量状态管理等基础设施。

### 2020.08 – 2022.06 · 西南凯亚（民用航空）· 高级前端工程师

从零搭建机场业务组件库与 CLI 脚手架，统一五条业务线的工程底座、主题体系与编码规范；主导 SaaS 多租户基础框架平台、经营数据可视化大屏与川航辅营跨端系统。

### 2018.02 – 2020.08 · 天上友嘉（游戏）· 前端工程师

主导游戏 BI 数据分析平台与集群运维监控平台前端架构；以窗口缓存、配置化图表与构建体积治理将产物体积缩减 70%。

## 项目经历

### V8 平台 BPM 工作流引擎（致远互联）

React 生态，覆盖设计态与运行态，支撑流程设计、表单配置、审批流转与第三方表单融合。

1. 自研 0 依赖轻量状态管理替代遗留 Context：发布-订阅 + useSyncExternalStore 实现 Selector 级精准订阅，无关组件重渲染降为 0；复杂表单输入延迟 200ms+ → 16ms 内，团队 2 周完成迁移，上线至今 0 事故。
2. 「UI 坐标定位引擎」：递归解析校验错误 JSON，拼装「模块 / 模板 / 节点 / 属性」四层 Path Key 与错误中心 Map，点击错误即逐级定位并高亮 DOM，实施排错从十几分钟缩短到秒级。
3. 主导 20+ 类审批动作协议化：`{ permission, handler, view }` 动作模型 + 命令分发器 + EventBus，组合式 Hook 统一收口校验、敏感词与回调；新增动作成本由「改 N 处」收敛为「1 个目录 + 1 个 case」。
4. 元数据驱动表单数据查询引擎：五选项卡（显示 / 查询 / 排序 / 过滤 / 穿透）+ TreeTransfer / SortTable；树分支 Path 穷举解决 TreeSelect 父子不联动；JSON Schema 驱动运行态表格，支持 5 万条/批异步导出（Redis Key 轮询 + iframe 下载）；模板接入从数人天降为数分钟配置。
5. 三方表单融合：iframe + URL 透传流程上下文，10+ 标准 postMessage 协议；按 permissionList 动态渲染审批按钮并进行仿真预演；自研 Chrome 调试插件；对接由定制开发转为配置接入，实施周期周级 → 天级。
6. 分页切片 + 虚拟列表双层渲染：ID 数组算总量、50 条/页增量拉详情、动态可视区 + DOM 复用；万人级候选弹窗从近 10s 卡死压至 800ms 内，10 万人（顺丰）场景滚动流畅。

### MD 组件库（西南凯亚）

Monorepo 组件库：Yarn Workspace + Lerna 管理 components / hooks / icons / theme，dumi 文档站，Verdaccio 私有 Registry；沉淀 40+ 组件，5+ 系统从复制粘贴转为 npm 安装。Design Token 双轨（Less 变量 + CSS Variables）支持多主题与暗色模式；TS 覆盖率 100%；组件缺陷率下降约 40%；ProTable 支持虚拟滚动、列配置、服务端分页与行内编辑。

### 宜宾阿拉丁前端脚手架（西南凯亚）

Commander（create / add / upgrade）+ Inquirer 多轮问询 + Ora / Chalk；「底座 + Preset」架构解耦内核与业务模板；编译期 5 套主题；内置 ESLint / Prettier / Husky / Commitlint / lint-staged 与 CI 模板。新项目搭建 1 人天 → 5 分钟；规范类 Review 意见下降 70%；交付周期缩短约 30%。

### 宜宾机场基础框架服务平台（西南凯亚）

SaaS 多租户：租户 → 系统 → 角色 → 菜单 / 按钮四层 RBAC；qiankun 拆分主子应用，子系统接入 2 周 → 3 天；tenantId 注入 + 接口级数据权限 + 列级脱敏 + Token 无感续期 + 单点登出 + XSS / CSRF 防护，通过越权渗透测试；Schema 动态表单 / 表格 + CRUD 模板使新模块开发量减少约 50%。

### 机场经营数据可视化大屏（西南凯亚）

ECharts + 自研 JSON 图表 DSL，20+ 图表物料、双主题看板复用内核；1920×1080 基准 transform: scale + rem 兜底适配 2K / 4K / 拼接屏；WebSocket 增量推送 + setOption 差异合并 + 数据窗口裁剪 + 实例池，30+ 图表稳定 60fps；单块看板 3 天 → 半天。

### 四川航空旅服辅营系统（西南凯亚）

Taro 跨端一套代码产出微信小程序 + H5，功能一致率 95%+，交付周期减半；「规则配置 + 计算器插件」计费引擎支持多维定价、调价不发版；微信支付 + 退款回调，订单状态机 + 回调幂等 + 日终对账。

### BI 数据分析平台（天上友嘉）

Vue 2 + Vuex + ECharts；自研「查询窗口栈」缓存（keep-alive + 快照 + LRU），10+ 分析窗口切换不丢条件，重复查询请求下降 60%；JSON Schema 驱动 20+ 图表，新报表 2 天 → 2 小时；分页聚合 + Web Worker 支撑 10 万行明细，交叉报表首屏 8s → 1.5s；Webpack 分包、懒加载、按需引入、externals、gzip / brotli 使体积 -70%、构建耗时 -50%、首屏 6s → 1.8s。

### 集群管理系统（天上友嘉）

WebSocket 长连接秒级监控节点、进程、内存与函数耗时；心跳保活 + 指数退避重连 + 断线消息补发；单例连接复用 + 请求-响应 ID 映射类 RPC + 批量合并节流，百级节点 60fps；故障定位从登录服务器逐个排查缩短至平台秒级。

## 教育背景

- 西南科技大学 · 信息管理与信息系统 · 本科

## 个人项目

- **微前端三件套**：Module Federation（Vite + React 18 + TS，5 阶段 git tag）、qiankun 对照实践、无 Docker 的 Verdaccio 6 私有 npm 仓库。
- **ai-login**：NestJS + React 渐进式教学项目，分阶段 git tag + docs/stage-NN.md。https://gitee.com/renmingxin/study_ai_login_system
- **回声小镇 Echo Town**：Cocos Creator 3.8.8，2D 像素风独立游戏；走近 NPC，单键触发对话、场景切换与音乐；不做种地。
- **mac 的成名之路**：HTML5 Canvas 像素风叙事 demo，双击 index.html 在 file:// 下即可运行。
- **个人主页**：https://github.com/renmingxin/renmx.github.io
