# renmx.github.io

任明鑫（Mingxin Ren / renmx）的个人主页 —— 零依赖纯静态站点，中英双语，部署在 GitHub Pages。

> 版式参考了 [wd7ang.github.io](https://wd7ang.github.io/)（[WowPage](https://github.com/WD7ang/WowPage)）的学术主页气质：浅色天光背景、深蓝标题、分组卡片与时间线；未使用 Jekyll，全部用原生 HTML / CSS / JS 重写。

## 文件结构

```
.
├── index.html            # 全部页面内容（单页）
├── assets/
│   ├── css/style.css     # 全部样式：配色变量、布局、响应式、打印
│   ├── js/main.js        # 中英切换 / 星空背景 / 滚动出现 / 导航高亮 / 移动菜单
│   └── img/
│       ├── avatar.svg    # 16×16 像素头像（可替换成自己的照片）
│       └── favicon.svg   # 站点图标
└── README.md
```

## 本地预览

直接双击 `index.html`，或在仓库根目录起一个静态服务器：

```bash
python -m http.server 8080
# 打开 http://localhost:8080/
```

## 怎么改内容

| 想改的东西 | 改哪里 |
|---|---|
| 姓名、简介、社交链接、报价语 | `index.html` 里 `#about` 的 `.hero` 区域 |
| 详细个人介绍（中 / 英各一份） | `.bio-card` 里的 `[data-lang="zh"]` / `[data-lang="en"]` |
| 动态（News） | `#news` 的 `.news-list` |
| 经历（Experience） | `#experience` 的 `.xp` 块（复制整块即可加一条） |
| 项目卡片（按分组） | `#projects` 的 `.group` → `.card` |
| 工具箱 / 写作 / 联系 | `#toolbox` / `#writing` / `#contact` |
| 配色、间距、圆角 | `assets/css/style.css` 顶部 `:root` 变量 |
| 头像 | 替换 `assets/img/avatar.svg`（或改成 `avatar.jpg` 并同步 `index.html` 的 `src`） |

### 双语规则

- 短标签：`<span class="i18n" data-en="English text">中文文本</span>`，JS 负责替换 `textContent`。
- 含链接 / 加粗等富文本的段落：写两份，用 `data-lang="zh"` 和 `data-lang="en"` 包起来，CSS 根据 `<html lang>` 切换显示。
- 语言选择存进 `localStorage`（键 `rmx-lang`），刷新后保持。

## 部署

仓库已关联 `origin`（`github.com/renmingxin/renmx.github.io`）。推送 `main` 分支后，在仓库 **Settings → Pages → Build and deployment** 选择 **Deploy from a branch**，分支选 `main`、目录 `/ (root)` 即可。

站点内所有资源、锚点均使用相对路径，部署在用户根站或项目子路径下都能直接工作。
