// ===== cards.js =====
// 塔罗牌数据（简化版，78张）
const TAROT_CARDS = [
  // 大阿尔卡那
  { id: 0, name: "愚者", nameEn: "The Fool", suit: "major", upright: "新的开始、冒险、天真", reversed: "鲁莽、冒险过度、缺乏计划" },
  { id: 1, name: "魔术师", nameEn: "The Magician", suit: "major", upright: "意志力、技能、资源", reversed: "操纵、欺骗、未开发的潜力" },
  { id: 2, name: "女祭司", nameEn: "The High Priestess", suit: "major", upright: "直觉、潜意识、神秘", reversed: "隐藏的动机、肤浅、困惑" },
  { id: 3, name: "皇后", nameEn: "The Empress", suit: "major", upright: "丰饶、母性、创造力", reversed: "依赖、空虚、过度保护" },
  { id: 4, name: "皇帝", nameEn: "The Emperor", suit: "major", upright: "权威、结构、控制", reversed: "暴政、僵化、缺乏纪律" },
  { id: 5, name: "教皇", nameEn: "The Hierophant", suit: "major", upright: "传统、信仰、教育", reversed: "反叛、非传统、教条" },
  { id: 6, name: "恋人", nameEn: "The Lovers", suit: "major", upright: "爱情、和谐、选择", reversed: "不和谐、失衡、错误选择" },
  { id: 7, name: "战车", nameEn: "The Chariot", suit: "major", upright: "胜利、意志、决心", reversed: "失控、侵略、失败" },
  { id: 8, name: "力量", nameEn: "Strength", suit: "major", upright: "勇气、耐心、内在力量", reversed: "自我怀疑、软弱、缺乏自信" },
  { id: 9, name: "隐者", nameEn: "The Hermit", suit: "major", upright: "内省、孤独、指引", reversed: "孤立、迷失、退缩" },
  { id: 10, name: "命运之轮", nameEn: "Wheel of Fortune", suit: "major", upright: "变化、循环、命运", reversed: "厄运、抗拒变化、失控" },
  { id: 11, name: "正义", nameEn: "Justice", suit: "major", upright: "公平、真相、因果", reversed: "不公、偏见、逃避责任" },
  { id: 12, name: "倒吊人", nameEn: "The Hanged Man", suit: "major", upright: "牺牲、等待、新视角", reversed: "拖延、抗拒、无意义的牺牲" },
  { id: 13, name: "死神", nameEn: "Death", suit: "major", upright: "结束、转变、重生", reversed: "抗拒变化、停滞、恐惧" },
  { id: 14, name: "节制", nameEn: "Temperance", suit: "major", upright: "平衡、节制、和谐", reversed: "失衡、过度、冲突" },
  { id: 15, name: "恶魔", nameEn: "The Devil", suit: "major", upright: "诱惑、束缚、物质主义", reversed: "解脱、觉醒、自由" },
  { id: 16, name: "塔", nameEn: "The Tower", suit: "major", upright: "突变、灾难、启示", reversed: "避免灾难、恐惧变化、延迟" },
  { id: 17, name: "星星", nameEn: "The Star", suit: "major", upright: "希望、灵感、宁静", reversed: "绝望、缺乏信心、幻灭" },
  { id: 18, name: "月亮", nameEn: "The Moon", suit: "major", upright: "幻觉、恐惧、潜意识", reversed: "释放恐惧、真相大白" },
  { id: 19, name: "太阳", nameEn: "The Sun", suit: "major", upright: "快乐、成功、活力", reversed: "过度乐观、延迟、悲伤" },
  { id: 20, name: "审判", nameEn: "Judgement", suit: "major", upright: "觉醒、重生、inner calling", reversed: "自我怀疑、拒绝改变" },
  { id: 21, name: "世界", nameEn: "The World", suit: "major", upright: "完成、成就、旅行", reversed: "未完成、缺乏 closure" },
  // 小阿尔卡那（每套14张：Ace, Two~Ten, Page, Knight, Queen, King）
  ...Array.from({length: 56}, (_, i) => {
    const suits = ["wands", "cups", "swords", "pentacles"];
    const suitNames = { wands: "权杖", cups: "圣杯", swords: "宝剑", pentacles: "星币" };
    const suit = suits[Math.floor(i / 14)];
    const rankIndex = i % 14;
    const ranks = ["Ace","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Page","Knight","Queen","King"];
    const rankCn = { Ace: "王牌", Two: "二", Three: "三", Four: "四", Five: "五", Six: "六", Seven: "七", Eight: "八", Nine: "九", Ten: "十", Page: "侍从", Knight: "骑士", Queen: "王后", King: "国王" };
    return {
      id: 22 + i,
      name: `${suitNames[suit]}${rankCn[ranks[rankIndex]]}`,
      nameEn: `${ranks[rankIndex]} of ${suit.charAt(0).toUpperCase() + suit.slice(1)}`,
      suit: suit,
      upright: `${suitNames[suit]}元素的正面能量`,
      reversed: `${suitNames[suit]}元素的负面能量`
    };
  })
];

// 牌阵定义已迁移至 js/data/spreads.js

// 图片路径生成
function getCardImage(card) {
  const num = String(card.id).padStart(2, '0');
  const suitMap = { major: "大阿尔卡那", wands: "权杖", cups: "圣杯", swords: "宝剑", pentacles: "星币" };
  return `images/cards/${num}-${card.name}.png`;
}

function getBackImage() {
  return "images/cards/back.png";
}