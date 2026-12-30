# 随手塔罗 (TarotAtHand)

静态塔罗牌抽牌网页，纯 HTML/CSS/JS，无后端。部署于 GitHub Pages。

## 项目概述

用户手动从牌圈中选牌抽取（非随机），支持 7 种展开法、解牌页、图鉴页面、洗牌重置。牌义数据含正/逆位释义（78 张牌）。所有牌面图片已就位。

## 文件结构

```
网页/
├── index.html                    # 主页面，包含抽牌/展开法/解牌/图鉴四个视图
├── css/
│   ├── base.css                  # CSS 变量与基础样式
│   ├── layout.css                # 布局、导航栏、解牌页、悬浮窗等样式
│   └── cards.css                 # 圆形牌圈、牌卡片、牌背图片样式
├── js/
│   ├── app.js                    # 入口：DOMContentLoaded 初始化所有模块
│   ├── core/
│   │   ├── state.js              # 状态管理（AppState）：deck、drawnCards、spreadComplete 等
│   │   ├── router.js             # 视图路由（Router.switchView）
│   │   └── animation.js          # 动画工具（Animation.enterSlot、extractOut 等）
│   ├── data/
│   │   ├── cards.js              # 78 张牌数据（TAROT_CARDS，含正/逆位含义）
│   │   ├── meanings.js           # 牌义详解（78 条，由 .md 生成，供悬浮窗读取）
│   │   └── spreads.js            # 展开法数据（7 种牌阵，含 gridRow/gridCol 布局）
│   ├── views/
│   │   ├── single.js             # 单张抽牌视图（核心交互：320° 圆环牌圈、选牌、拖出抽牌）
│   │   ├── spreads.js            # 展开法视图（下拉选择 7 种牌阵 + 预览槽位 + 洗牌）
│   │   ├── interpretation.js     # 解牌页视图（牌背展示、点击牌翻牌 + 释义悬浮窗）
│   │   └── gallery.js            # 图鉴页视图（78 张牌网格 + 详情悬浮窗）
├── images/
│   └── cards/
│       ├── 000-牌背.png           # 牌背图片
│       ├── 00-愚者.png ... 21-世界.png   # 大阿尔卡那（22 张）
│       └── 权杖-01-Ace.png ... 星币-14-King.png  # 小阿尔卡那（56 张）
└── 图鉴/                          # 78 张牌详解 .md 文件（源数据）
```

## 核心交互设计

### 抽牌页 (view-single)
- **牌圈**：78 张牌按 320° 圆环排列（缺口在底部），z-index 按排列顺序递增，最后一张在最表面
- **选牌**：点击任意一张牌，该牌放大并微向外突出（高亮）
- **抽牌**：选中后向任意方向拖动，拖动距离 ≥ 80px 视为抽出；< 80px 释放后回弹原位
- **抽出后**：牌飞向预览浮窗对应槽位（显示牌背），牌圈中该位置留空（不重排）
- **洗牌**：所有牌收拢到中间（800ms）→ 状态重置 → 重新随机散开（800ms）；解牌预览窗口也会被清空

### 展开法 (view-spread)
- 导航「展开法 ▾」下拉 7 种展开法：单张牌、时间之流、关系之镜、抉择路口、四元素、五张十字、马蹄形
- 点击展开法 → 切换到解牌预览页 → 按展开法洗牌 + 同步预览槽位布局
- 所有牌阵的牌均竖置（凯尔特十字已移除）

### 解牌预览浮窗 (interpretation-preview)
- 位于抽牌页下方，正常文档流（不遮挡洗牌按钮）
- 抽牌后，牌进入对应槽位（显示牌背，牌下方是序号）
- 所有空格填满后，出现“进入解牌”按钮，点击立即切换到解牌页
- 每张牌下方显示展开法位置名称（小字）

### 解牌页 (view-interpretation)
- 牌槽按展开法 grid 布局排列，牌上方显示位置小字
- 点击牌背 → 平滑翻牌动画 → 显示牌面图片
- 点击已翻面的牌 → 弹出全屏遮罩悬浮窗，显示：
  - 牌面大图
  - 牌名 + 正/逆位标注
  - 元素、关键词、正位/逆位释义
- 点击 × 按钮或空白处关闭悬浮窗
- 左上角“← 返回抽牌”按钮回到抽牌页

### 图鉴页 (view-gallery)
- 78 张牌按序排列（大阿尔卡那加 `id+1.` 编号，小阿尔卡那正确命名）
- 点击任意牌 → 弹出悬浮窗显示牌面大图 + 元素 + 关键词 + 正位/逆位释义

## 已实现功能

1. 320° 圆环牌圈（78 张牌，缺口在底部，按顺序堆叠，最后一张在最表面）
2. 点选抽牌 + 向外拖动抽出（阈值 80px）
3. 抽牌后牌堆保持空缺，不重新均匀排列
4. 7 种展开法（下拉选择 + 洗牌 + 预览槽位同步）
5. 解牌预览浮窗（抽牌后牌进入对应槽位，显示牌背 + 位置名称）
6. 填满后“进入解牌”按钮，立即切换到解牌页
7. 解牌页：grid 布局 + 位置小字 + 翻牌动画（点击牌背 → 显示牌面）
8. 悬浮窗：牌面大图 + 牌名 + 正/逆位 + 释义（元素/关键词/正逆位）
9. 图鉴页：78 张牌网格 + 详情悬浮窗
10. 洗牌动画（收拢中间 + 随机散开），同时清空解牌预览窗口
11. 牌背图片：`images/cards/000-牌背.png`
12. 牌面图片：78 张牌面图，统一命名格式（`00-愚者.png`、`权杖-01-Ace.png` 等）
13. 释义悬浮窗大图显示实际牌面（非牌背）

## 关键代码位置

| 功能 | 文件 | 位置 |
|------|------|------|
| 触摸/鼠标事件（开始/移动/结束） | `js/views/single.js` | `startHandler` / `moveHandler` / `endHandler` |
| 抽牌逻辑 | `js/views/single.js` | `extractCard` |
| 洗牌逻辑 | `js/views/single.js` | `bindShuffle` |
| 状态管理 | `js/core/state.js` | `AppState.drawCardById`, `AppState.resetDeck` |
| 路由切换 | `js/core/router.js` | `Router.switchView` |
| 动画工具 | `js/core/animation.js` | `Animation.enterSlot`, `Animation.extractOut` |
| 牌数据 | `js/data/cards.js` | `TAROT_CARDS` (78 张) |
| 牌义详解 | `js/data/meanings.js` | `TAROT_MEANINGS` (78 条) |
| 展开法数据 | `js/data/spreads.js` | `TAROT_SPREADS` (7 种) |
| 解牌页渲染 | `js/views/interpretation.js` | `renderInterpretation`, `openPopup` |
| 图鉴页渲染 | `js/views/gallery.js` | `renderCards`, `openPopup` |

## 展开法配置（spreads.js）

```javascript
const TAROT_SPREADS = {
  single: { name: "单张牌", count: 1, ... },
  flow: { name: "时间之流", count: 3, ... },
  mirror: { name: "关系之镜", count: 3, ... },
  crossroad: { name: "抉择路口", count: 4, ... },
  elements: { name: "四元素", count: 4, ... },
  fivecross: { name: "五张十字", count: 5, ... },
  horseshoe: { name: "马蹄形", count: 7, ... }
};
```

每个 position 含 `gridRow`/`gridCol`，用于 CSS Grid 布局。

## 牌背图片

- 路径：`images/cards/000-牌背.png`
- 尺寸：已压缩（约 379KB）
- 比例：竖长（牌的长宽比约 2:3）

## 牌面图片

- 78 张牌面图，存放在 `images/cards/` 目录
- 大阿尔卡那：`00-愚者.png` ~ `21-世界.png`
- 小阿尔卡那：`{suit}-{rank}.png`（如 `权杖-01-Ace.png`、`圣杯-13-Queen.png`）
- 比例：竖长（牌的长宽比约 2:3）

## 牌义数据

`js/data/cards.js` 中的 `TAROT_CARDS` 包含 78 张牌数据：
- 大阿尔卡那：id 0-21（22 张）
- 小阿尔卡那：权杖/圣杯/宝剑/星币，各 14 张（56 张）

每张牌字段：`id`, `name`, `nameEn`, `suit`, `upright`（正位含义）, `reversed`（逆位含义）

`js/data/meanings.js` 由 `.md` 文件生成，包含 78 条详解（元素、关键词、正位、逆位），供悬浮窗读取。

## 部署

GitHub Pages 静态部署，无域名、无服务器。
- 推送到 GitHub 仓库 → Settings → Pages → Source 选择分支 → 访问 `https://<用户名>.github.io/<仓库名>/`

## 待完成事项

1. 牌义数据完善（cards.js 中正/逆位详细含义仍为占位符）
2. 图片进一步压缩优化
3. 响应式布局微调（移动端）

## 技术栈

- HTML5 / CSS3 / 原生 JavaScript（无框架，无构建工具）
- 响应式设计（移动端优先，375px+ 适配）
- 触摸 + 鼠标双端适配
- 纯前端，无后端，无数据库

---

**接手提示**：所有交互逻辑集中在 `js/views/single.js`、`js/views/interpretation.js`、`js/views/spreads.js`、`js/views/gallery.js`。展开法配置在 `js/data/spreads.js` 的 `TAROT_SPREADS`。样式变量在 `css/base.css` 的 `:root`。