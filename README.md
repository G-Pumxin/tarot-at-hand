# 随手塔罗 (TarotAtHand)

静态塔罗牌抽牌网页，纯 HTML/CSS/JS，无后端。部署于 GitHub Pages。

## 项目概述

用户手动从牌圈中选牌抽取（非随机），支持单张抽牌、解牌页预览、洗牌重置。牌义数据正/逆位均已定义（部分为占位符，待完善）。

## 文件结构

```
网页/
├── index.html                    # 主页面，包含单张/三张牌/凯尔特十字/图鉴四个视图
├── README.md                     # 本文件（面向 AI 的接手指南）
├── css/
│   ├── base.css                  # CSS 变量与基础样式（--bg-primary/#0a0a1a 等）
│   ├── layout.css                # 布局、导航栏、解牌页、悬浮窗等样式
│   └── cards.css                 # 圆形牌圈、牌卡片、牌背图片样式
├── js/
│   ├── app.js                    # 入口：DOMContentLoaded 初始化所有模块
│   ├── core/
│   │   ├── state.js              # 状态管理（AppState）：deck、drawnCards、spreadComplete 等
│   │   ├── router.js             # 视图路由（Router.switchView）
│   │   └── animation.js          # 动画工具（Animation.enterSlot、extractOut 等）
│   ├── data/
│   │   └── cards.js              # 牌数据（TAROT_CARDS 78张，SPREADS 牌阵配置）
│   ├── views/
│   │   ├── single.js             # 单张抽牌视图（核心交互：圆形牌圈、选牌、拖出抽牌）
│   │   └── interpretation.js     # 解牌页视图（牌背展示、点击牌弹出悬浮窗）
└── images/
    └── cards/
        └── back.png              # 牌背图片（已压缩，约379KB）
```

## 核心交互设计

### 单张抽牌视图 (view-single)
- **牌圈**：78张牌均匀分布在圆周上，顺时针从顶部开始，径向朝外（像花瓣）
- **选牌**：点击任意一张牌，该牌放大并微向外突出（高亮）
- **抽牌**：选中后向任意方向拖动，拖动距离 ≥ 80px 视为抽出；< 80px 释放后回弹原位
- **抽出后**：牌飞向预览浮窗对应槽位（显示牌背），牌圈中该位置留空（不重排）
- **洗牌**：所有牌收拢到中间（800ms）→ 状态重置 → 重新随机散开（800ms）；解牌预览窗口也会被清空

### 解牌预览浮窗 (interpretation-preview)
- 位于抽牌页下方，正常文档流（不遮挡洗牌按钮）
- 抽牌后，牌进入对应槽位（显示牌背，牌下方是序号 1,2,3...）
- 所有空格填满后，出现“进入解牌”按钮，点击立即切换到解牌页

### 解牌页 (view-interpretation)
- 牌槽不显示“几号位”，只在牌下方显示华丽序号（Georgia 字体，金色）
- 点击前不显示牌名，仅显示牌背
- 点击任意一张牌 → 弹出全屏遮罩悬浮窗，显示：
  - 牌面（暂时显示牌背，待添置牌面图片后替换）
  - 牌名 + 正/逆位标注
  - 释义（占位符：“这里是释义”）
- 点击 × 按钮或空白处关闭悬浮窗
- 左上角“← 返回抽牌”按钮回到抽牌页

## 已实现功能

1. 圆形牌圈（78张牌，径向朝外，径向旋转）
2. 点选抽牌 + 向外拖动抽出（阈值 80px）
3. 抽牌后牌堆保持空缺，不重新均匀排列
4. 解牌预览浮窗（抽牌后牌进入对应槽位，显示牌背）
5. 填满后“进入解牌”按钮，立即切换到解牌页
6. 解牌页：牌下方序号，点击牌弹出悬浮窗（牌名、正/逆位、释义占位符）
7. 悬浮窗点击空白处关闭
8. 洗牌动画（收拢中间 + 随机散开），同时清空解牌预览窗口
9. 页面标题“随手塔罗”，导航栏 Logo 已更新
10. back.png 已压缩至约379KB（原7MB）

## 关键代码位置

| 功能 | 文件 | 行号/位置 |
|------|------|-----------|
| 触摸/鼠标事件（开始/移动/结束） | `js/views/single.js` | `startHandler` / `moveHandler` / `endHandler` |
| 抽牌逻辑 | `js/views/single.js` | `extractCard` |
| 洗牌逻辑 | `js/views/single.js` | `bindShuffle` |
| 状态管理 | `js/core/state.js` | `AppState.drawCardById`, `AppState.resetDeck` |
| 路由切换 | `js/core/router.js` | `Router.switchView` |
| 动画工具 | `js/core/animation.js` | `Animation.enterSlot`, `Animation.extractOut` |
| 牌数据 | `js/data/cards.js` | `TAROT_CARDS` (78张), `SPREADS` (single/three/celtic) |
| 解牌页渲染 | `js/views/interpretation.js` | `renderInterpretation`, `openPopup` |

## SPREADS 牌阵配置（cards.js 第46行）

```javascript
const SPREADS = {
  single: { name: "单张", positions: ["当前状况"], count: 1 },
  three: { name: "三张牌", positions: ["过去", "现在", "未来"], count: 3 },
  celtic: { name: "凯尔特十字", positions: ["现状","阻碍","基础","过去","可能","未来","自我","环境","希望恐惧","结果"], count: 10 }
};
```

当前单张抽牌视图只使用 `single` 牌阵（1个槽位）。三张牌和凯尔特十字视图目前是预留占位符，尚未实现。

## 牌背图片

- 路径：`images/cards/back.png`
- 尺寸：已压缩（约 379KB）
- 比例：竖长（牌的长宽比约 2:3）

## 牌义数据（待完善）

`js/data/cards.js` 中的 `TAROT_CARDS` 包含 78 张牌数据：
- 大阿尔卡那：id 0-21（22张）
- 小阿尔卡那：权杖/圣杯/宝剑/星币，各14张（56张）

每张牌字段：`id`, `name`, `nameEn`, `suit`, `upright`（正位含义）, `reversed`（逆位含义）

**注意**：当前部分牌义含义可能为乱码或占位符，需要替换成正常的中文含义文本。

## 部署

GitHub Pages 静态部署，无域名、无服务器。
- 推送到 GitHub 仓库 → Settings → Pages → Source 选择分支 → 访问 `https://<用户名>.github.io/<仓库名>/`

## 待完成事项

1. 三张牌视图、凯尔特十字视图（扩展牌阵）
2. 图鉴页面（浏览全部78张牌）
3. 牌义数据完善（cards.js 中正/逆位详细含义）
4. 牌面图片生成与添置（1024×1536，赛璐珞日系轻小说风格，高饱和）
5. 牌面翻转动画（点击牌槽显示正面，而非仅悬浮窗）
6. 图片进一步压缩优化

## 技术栈

- HTML5 / CSS3 / 原生 JavaScript（无框架，无构建工具）
- 响应式设计（移动端优先，375px+ 适配）
- 触摸 + 鼠标双端适配
- 纯前端，无后端，无数据库

---

**接手提示**：所有交互逻辑集中在 `js/views/single.js` 和 `js/views/interpretation.js`。修改牌阵配置在 `js/data/cards.js` 的 `SPREADS`。样式变量在 `css/base.css` 的 `:root`。