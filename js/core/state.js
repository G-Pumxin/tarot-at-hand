// ===== state.js =====
const AppState = {
  currentView: 'single',
  currentSpread: 'single',
  deck: [],           // 当前牌堆（洗牌后的顺序）
  drawnCards: [],     // 已抽取的牌 [{card, position, reversed}]
  selectedCardIndex: -1,  // 当前选中的牌在牌堆中的索引
  isExtracting: false,     // 是否正在抽取
  isShuffling: false,      // 是否正在洗牌
  spreadComplete: false,   // 牌阵是否填满

  init() {
    this.resetDeck();
  },

  resetDeck() {
    this.deck = [...TAROT_CARDS];
    this.shuffleDeck();
    this.drawnCards = [];
    this.selectedCardIndex = -1;
    this.isExtracting = false;
    this.spreadComplete = false;
  },

  shuffleDeck() {
    // Fisher-Yates shuffle
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
    }
  },

  getRemainingCount() {
    return this.deck.length - this.drawnCards.length;
  },

  drawCardById(cardId) {
    const card = this.deck.find(c => c.id === cardId);
    if (!card) return null;
    if (this.drawnCards.find(d => d.card.id === cardId)) return null; // 已抽过
    const reversed = Math.random() < 0.5;
    const position = this.drawnCards.length;
    this.drawnCards.push({ card, position, reversed });
    return { card, position, reversed };
  },

  isDrawn(cardId) {
    return this.drawnCards.some(d => d.card.id === cardId);
  }
};

window.AppState = AppState;