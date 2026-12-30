// ===== spreads.js =====
// 塔罗展开法（牌阵）定义
// 每个 position 新增 gridRow / gridCol，描述牌在 CSS Grid 中的行列位置
// 供解牌页和预览窗口渲染时按真实牌阵布局排列

const TAROT_SPREADS = {
  single: {
    name: "单张牌", count: 1,
    desc: "今天过得怎样？没有特别的事，想要一句提醒。",
    usage: "适合日常指引、简单问题、快速提问。",
    positions: [
      { id: 1, name: "今天的提醒", meaning: "这张牌陪你过今天。它说的是心情和步调，不是会发生什么事。", position: "中央正上方，单独居中", gridRow: 1, gridCol: 1 }
    ],
    layoutNote: "单张牌居中显示。"
  },

  flow: {
    name: "时间之流", count: 3,
    desc: "一件事怎么走到这里？适合看事情的发展脉络。",
    usage: "适合事务回顾、来龙去脉分析。",
    positions: [
      { id: 1, name: "过去", meaning: "事情从哪里开始，或哪个旧经验还在影响你。", position: "左侧", gridRow: 1, gridCol: 1 },
      { id: 2, name: "现在", meaning: "你站在哪裡，手上最要紧的是什么。", position: "中央居中", gridRow: 1, gridCol: 2 },
      { id: 3, name: "接下来", meaning: "照现在的走法，可能会走到哪裡。你一改变，它也会改变。", position: "右侧", gridRow: 1, gridCol: 3 }
    ],
    layoutNote: "三张牌左右排列，过去→现在→接下来，表示时间流逝方向。"
  },

  mirror: {
    name: "关系之镜", count: 3,
    desc: "我和他之间。感情、朋友、家人、同事都能用。",
    usage: "适合人际关系、感情状况分析。",
    positions: [
      { id: 1, name: "你", meaning: "你带著什么心情站在这段关系里。", position: "左侧，代表求问者", gridRow: 1, gridCol: 1 },
      { id: 2, name: "对方", meaning: "他给你的感觉，或他最近的状态。这是你看到的那一面。", position: "右侧，代表对方", gridRow: 1, gridCol: 3 },
      { id: 3, name: "你们之间", meaning: "两个人相处时的气氛，和现在最需要照顾的地方。", position: "中央下方，代表关系本身", gridRow: 2, gridCol: 2 }
    ],
    layoutNote: "三张牌呈三角形排列：左你、右对方、下你们之间。"
  },

  crossroad: {
    name: "抉择路口", count: 3,
    desc: "两个选项选哪个？工作、搬家、要不要答应都能用。",
    usage: "适合二选一决策场景。",
    positions: [
      { id: 1, name: "选 A", meaning: "走这条路，会遇到什么样的日子。", position: "左侧，代表选项 A", gridRow: 1, gridCol: 1 },
      { id: 2, name: "选 B", meaning: "走另一条路，会遇到什么样的日子。", position: "右侧，代表选项 B", gridRow: 1, gridCol: 3 },
      { id: 3, name: "提醒", meaning: "做决定之前，先看清楚的一件事。", position: "中央下方，代表整体建议", gridRow: 2, gridCol: 2 }
    ],
    layoutNote: "三张牌呈三角形排列：左选A、右选B、下提醒建议。"
  },

  elements: {
    name: "四元素", count: 4,
    desc: "最近哪裡失衡？说不出哪裡不对，想检查一下自己。",
    usage: "适合全面自我检视、生活平衡分析。",
    positions: [
      { id: 1, name: "火：想做的事", meaning: "你的力氣和衝勁花在哪裡。", position: "上方，代表行动与事业", gridRow: 1, gridCol: 2 },
      { id: 2, name: "水：心情", meaning: "你心里的感受，和你对身边的人的感觉。", position: "右侧，代表情感", gridRow: 2, gridCol: 3 },
      { id: 3, name: "風：想法", meaning: "腦袋裡一直轉的事，還有你怎麼跟人說話。", position: "左侧，代表思想与沟通", gridRow: 2, gridCol: 1 },
      { id: 4, name: "土：生活", meaning: "錢、身體、工作和每天的作息。", position: "下方，代表物质与现实", gridRow: 3, gridCol: 2 }
    ],
    layoutNote: "四张牌呈十字形排列：上火、右水、左风、下土。"
  },

  cross5: {
    name: "五张十字", count: 5,
    desc: "一件事为什么会这样？三张不够看，十张又太多。",
    usage: "适合中等复杂度的单一事件分析。",
    positions: [
      { id: 1, name: "现在", meaning: "你眼前的情况。", position: "中央居中", gridRow: 2, gridCol: 2 },
      { id: 2, name: "过去", meaning: "正在过去、慢慢不重要的事。", position: "左侧", gridRow: 2, gridCol: 1 },
      { id: 3, name: "接下来", meaning: "很快会走到面前的事。", position: "右侧", gridRow: 2, gridCol: 3 },
      { id: 4, name: "根源", meaning: "事情底下的原因，常常是你没说出口的那个。", position: "上方", gridRow: 1, gridCol: 2 },
      { id: 5, name: "可以期待的", meaning: "顺著走，能走到最好的样子。", position: "下方", gridRow: 3, gridCol: 2 }
    ],
    layoutNote: "五张牌呈十字形：中心现在，左过去，右接下来，下方根源与期待。"
  },

  horseshoe: {
    name: "马蹄形", count: 7,
    desc: "计划有阻碍，该怎么办？想要建议，不只是看状况。",
    usage: "适合遇到障碍时的决策与建议。",
    positions: [
      { id: 1, name: "过去", meaning: "已经发生、还有影响的事。", position: "最左侧，起点", gridRow: 2, gridCol: 1 },
      { id: 2, name: "现在", meaning: "目前的状况。", position: "左偏中", gridRow: 2, gridCol: 2 },
      { id: 3, name: "没注意到的", meaning: "藏在旁边、你还没看到的影响。", position: "左侧近中央", gridRow: 1, gridCol: 2 },
      { id: 4, name: "阻碍", meaning: "最难跨过的那一关。", position: "中央居中，最高点", gridRow: 1, gridCol: 3 },
      { id: 5, name: "身边的人", meaning: "别人的态度，和环境给你的力量或压力。", position: "右侧近中央", gridRow: 1, gridCol: 4 },
      { id: 6, name: "建议", meaning: "这时候适合怎么做。", position: "右偏中", gridRow: 2, gridCol: 4 },
      { id: 7, name: "走向", meaning: "照着建议走，可能会到哪里。", position: "最右侧，终点", gridRow: 2, gridCol: 5 }
    ],
    layoutNote: "七张牌呈马蹄形（倒U型）排列：从左到右依次排开，中央最高为阻碍，两端为起点与终点。"
  }
};

window.TAROT_SPREADS = TAROT_SPREADS;