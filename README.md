# renmx.github.io

任明鑫（Mingxin Ren / renmx）的个人简历主页 —— 零依赖纯静态站点，中英双语，部署在 GitHub Pages。

> 内容依据 `任明鑫的简历.pdf` 整理：8 年前端（游戏 → 民航 → OA），React / Vue 双栈，现任致远互联高级前端工程师，主导 V8 平台 BPM 工作流引擎前端架构。
> 版式参考 [wd7ang.github.io](https://wd7ang.github.io/)（[WowPage](https://github.com/WD7ang/WowPage)）的学术主页气质：浅色天光背景、深蓝标题、分组卡片与时间线；未使用 Jekyll，全部用原生 HTML / CSS / JS 重写。

## 文件结构

```
.
├── index.html            # 全部页面内容（单页）
├── resume.md             # 整理后的纯文本简历（Markdown，便于二次编辑）
├── assets/
│   ├── css/style.css     # 全部样式：配色变量、布局、响应式、打印
│   ├── js/
│   │   ├── main.js       # 中英切换 / 滚动出现 / 导航高亮 / 移动菜单 / 微信二维码弹窗
│   │   └── orbit/
│   │       ├── scene.bundle.js      # 互动星空 + 像素浮岛动态背景（单文件打包版）
│   │       └── LICENSE-WowPage.txt  # 原作者 MIT 许可证
│   └── img/
│       ├── avatar.svg    # 16×16 像素头像（可替换成自己的照片）
│       ├── wechat-qr.jpg # 微信二维码弹窗原图
│       ├── favicon.svg   # 站点图标
│       └── logos/        # 经历区公司与学校标识（本地化，离线可用）
│           ├── seeyon-mark.svg  # 致远互联（官网 SVG 裁出图形标）
│           ├── kaiya-mark.png   # 西南凯亚 / 中国航信标识（官方透明 PNG 裁切）
│           ├── youjia.png       # 天上友嘉官方标识
│           └── swust.svg        # 西南科技大学校徽（统一为主题蓝）
└── README.md
```

## 动态背景（互动星空）

背景参考并移植自 [wd7ang.github.io](https://wd7ang.github.io/) 的互动星空场景（WowPage，MIT License）：Canvas 实时绘制星空、行星、星系、像素浮岛（小人跳舞、帆船、动物、小飞机）以及周期访客飞船与对话框。

- 原始实现是 10 个 ES Module（`assets/js/orbit/*.js`），已打包为单个经典脚本 `scene.bundle.js`，因此 `file://` 双击打开也能运行。
- 页面顶部 `.profile-orbit` 即场景容器；`nav-tools` 里的圆形按钮为 **暂停 / 播放** 与 **全屏欣赏**（全屏模式下可拖动地球旋转，支持方向键）。
- 内容区（中间阅读栏）通过 CSS `mask-image` 淡化到约 14%，两侧留白处完整显示。
- 默认始终自动播放（即使系统开启「减少动态效果」也不会静音/暂停，暂停按钮仍可手动停）；`requestAnimationFrame` 被节流或挂起时（后台标签、内嵌预览、省电模式）有 100ms 定时兜底驱动。
- 想换回纯色背景：删掉 `index.html` 顶部的 `.profile-orbit` 整块和底部的 `scene.bundle.js` 引用，再移除 `style.css` 中 `interactive sky scene` 那一段即可。

## 页面栏目

| 栏目 | 锚点 | 内容 |
|---|---|---|
| 关于 | `#about` | 头衔、简介、社交链接、详细个人介绍（中英双份） |
| 动态 | `#news` | 近期更新与三段任职时间线 |
| 经历 | `#experience` | 致远互联 / 西南凯亚 / 天上友嘉 + 西南科技大学，左侧公司 logo 时间轴（桌面 72px、移动端 48px 图标 + 竖向导轨） |
| 项目 | `#projects` | 工作流引擎（核心大卡）、工程化与组件库、可视化与行业系统、个人项目与教学 |
| 技能 | `#toolbox` | 8 张能力卡：语言基础、框架、构建工程化、架构与微前端、BFF、可视化与跨端、AI Agent、AI 编程 |
| 成果 | `#results` | 8 个量化结果（延迟、弹窗响应、首屏、体积、交付周期、组件数等） |
| 联系 | `#contact` | 邮箱、GitHub、Gitee、微信 |

> 简历中的手机号与年龄/性别未放到公开页面，仅保留邮箱与 GitHub / Gitee / 微信。

## 微信二维码弹窗

- 关于区社交链接里的「微信」和底部联系卡的「微信」按钮会打开原生 `<dialog>` 弹窗，展示 `assets/img/wechat-qr.jpg`（微信昵称：一切都好）。
- 支持点击遮罩、右上角关闭按钮或按 `Esc` 关闭；中英文标题同步切换。
- 图片路径直接写在 `<dialog id="wechat-dialog">` 里，换二维码只需覆盖 `assets/img/wechat-qr.jpg` 这张图；没有 JS 时链接会直接打开二维码图片作为降级。
- GitHub 链接统一为 `https://github.com/Mingx5en`（Hero、联系卡、页脚及文档内均已同步）。

## 排版参考（经历 / 移动端）

经历区参考 [wd7ang.github.io](https://wd7ang.github.io/) 的 time-line 与 publications 版式做了适配：

- 左侧统一 72px 圆角 logo 磁贴 + 渐变竖向导轨，卡片顶部圆点连线；卡片背景 `rgba(255,255,255,.86)`、14px 圆角。
- 项目分组标题采用「标题 + 计数 + 右侧延伸细线 + 备注」的 publications 分类标题排法（`.group-head::after`）。
- 移动端（`≤680px` 断点）参照原站压缩：logo 缩到 48px、卡片内边距 14–16px、时间挪到卡片底部、分组备注换行、项目卡片与成果卡收紧并取消多余横向空隙；390px 实测无横向溢出。
- 新增公司：复制 `#experience` 的 `article.xp` 整块，替换 `.xp__mark img` 的 `src` 与文案即可；logo 素材都在 `assets/img/logos/`。

## 本地预览

直接双击 `index.html`，或在仓库根目录起一个静态服务器：

```bash
python -m http.server 8080
# 打开 http://localhost:8080/
```

## 怎么改内容

| 想改的东西 | 改哪里 |
|---|---|
| 姓名、头衔、简介、社交链接 | `index.html` 里 `#about` 的 `.hero` 区域 |
| 详细个人介绍（中 / 英各一份） | `.bio-card` 里的 `[data-lang="zh"]` / `[data-lang="en"]` |
| 动态（News） | `#news` 的 `.news-list` |
| 经历 / 教育背景 | `#experience` 的 `.xp` 块（复制整块即可加一条） |
| 项目卡片（按分组） | `#projects` 的 `.group` → `.card`；条目用 `<ul class="points">`，重点数字用 `<em>` |
| 技能 / 代表成果 / 联系 | `#toolbox` / `#results` / `#contact` |
| 配色、间距、圆角 | `assets/css/style.css` 顶部 `:root` 变量 |
| 头像 | 替换 `assets/img/avatar.svg`（或改成 `avatar.jpg` 并同步 `index.html` 的 `src`） |

### 双语规则

- 短标签：`<span class="i18n" data-en="English text">中文文本</span>`，JS 负责替换 `textContent`（此元素内不能嵌套其它标签）。
- 含链接 / 加粗等富文本的段落：写两份，用 `data-lang="zh"` 和 `data-lang="en"` 包起来，CSS 根据 `<html lang>` 切换显示。
- 语言选择存进 `localStorage`（键 `rmx-lang`）；URL 加 `?lang=en` 可直接以英文打开。

## 部署

页面上的 GitHub 链接已统一指向 `github.com/Mingx5en`；本地 `origin` 目前仍记录为 `github.com/renmingxin/renmx.github.io`（若账号改名，GitHub 会自动重定向；需要的话可自行执行 `git remote set-url origin https://github.com/Mingx5en/renmx.github.io.git`）。推送 `main` 分支后，在仓库 **Settings → Pages → Build and deployment** 选择 **Deploy from a branch**，分支选 `main`、目录 `/ (root)` 即可。

站点内所有资源、锚点均使用相对路径，部署在用户根站或项目子路径下都能直接工作。
