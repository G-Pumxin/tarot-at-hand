// ===== animation.js =====
const Animation = {
  // 从牌堆中选中一张牌
  selectCard(deckEl, cardEl) {
    cardEl.classList.add('selected');
  },

  deselectCard(cardEl) {
    cardEl.classList.remove('selected');
  },

  // 抽出动画：牌跟随手指（deltaX 为相对于起始位置的累计位移，只向右）
  extractFollow(cardEl, deltaX) {
    const clamped = Math.max(0, Math.min(deltaX * 0.6, 60));
    cardEl.style.transform = `translateX(${12 + clamped}px)`;
  },

  // 超过阈值，播放滑出动画
  extractOut(cardEl, callback) {
    cardEl.classList.remove('selected');
    cardEl.classList.add('extracted');
    setTimeout(() => {
      cardEl.classList.remove('extracted');
      cardEl.style.transform = '';
      if (callback) callback();
    }, 300);
  },

  // 牌从下方进入预览图槽位
  enterSlot(slotEl, cardData) {
    const cardEl = document.createElement('div');
    cardEl.className = 'slot-card back';
    cardEl.dataset.cardId = cardData.card.id;
    slotEl.innerHTML = '';
    slotEl.appendChild(cardEl);
    slotEl.classList.add('filled');
  },

  // 全屏展开
  expandSpread(previewEl, deckEl) {
    previewEl.classList.add('fullscreen');
    deckEl.classList.add('slid-out');
  },

  // 重置
  resetSpread(previewEl, deckEl) {
    previewEl.classList.remove('fullscreen');
    deckEl.classList.remove('slid-out');
  }
};

window.Animation = Animation;