// ===== interpretation.js =====
const InterpretationView = {
  previewEl: null,
  enterBtn: null,
  backBtn: null,
  slotsContainer: null,
  textContainer: null,
  popup: null,
  popupClose: null,
  popupCardFace: null,
  popupName: null,
  popupReversed: null,
  popupMeaning: null,
  currentDrawnIndex: -1,

  init() {
    this.previewEl = document.getElementById('interpretation-preview');
    this.enterBtn = document.getElementById('btn-enter-interp');
    this.backBtn = document.getElementById('btn-back-to-draw');
    this.slotsContainer = document.getElementById('interp-slots-full');
    this.textContainer = document.getElementById('interp-text');

    // 悬浮窗元素
    this.popup = document.getElementById('card-detail-popup');
    this.popupClose = document.getElementById('popup-close');
    this.popupCardFace = document.getElementById('popup-card-face');
    this.popupName = document.getElementById('popup-name');
    this.popupReversed = document.getElementById('popup-reversed');
    this.popupMeaning = document.getElementById('popup-meaning');

    this.bindEvents();
  },

  bindEvents() {
    // 点击标题切换预览浮窗展开/收起
    const titleEl = this.previewEl.querySelector('.interp-title');
    if (titleEl) {
      titleEl.style.cursor = 'pointer';
      titleEl.addEventListener('click', () => {
        this.previewEl.classList.toggle('expanded');
      });
    }

    // 进入解牌按钮：直接立即切换到解牌页
    this.enterBtn.addEventListener('click', () => {
      this.renderInterpretation();
      Router.switchView('interpretation');
    });

    // 返回抽牌按钮
    this.backBtn.addEventListener('click', () => {
      this.closePopup();
      Router.switchView('single');
    });

    // 悬浮窗关闭按钮
    this.popupClose.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closePopup();
    });

    // 点击空白处关闭悬浮窗
    this.popup.addEventListener('click', (e) => {
      if (e.target === this.popup) this.closePopup();
    });
  },

  // 更新预览浮窗中某个槽位的卡片
  updateSlot(position, cardData) {
    const slot = this.previewEl.querySelector(`.interp-slot[data-slot="${position}"]`);
    if (!slot) return;

    // 隐藏位置标签（牌进入后不再显示）
    const label = slot.querySelector('.interp-slot-label');
    if (label) label.style.display = 'none';

    // 移除旧卡片
    const oldCard = slot.querySelector('.interp-slot-card');
    if (oldCard) oldCard.remove();

    // 添加新卡片（背面）
    const cardEl = document.createElement('div');
    cardEl.className = 'interp-slot-card back';
    cardEl.dataset.cardId = cardData.card.id;
    cardEl.dataset.position = position;
    slot.appendChild(cardEl);
    slot.classList.add('filled');

    // 牌进入后重新缩放预览窗口内容
    if (window.SpreadView && typeof window.SpreadView.scalePreviewContent === 'function') {
      setTimeout(() => window.SpreadView.scalePreviewContent(), 100);
    }
  },

  // 显示/隐藏“进入解牌”按钮
  toggleEnterBtn(show) {
    if (show) {
      this.enterBtn.style.display = 'block';
    } else {
      this.enterBtn.style.display = 'none';
    }
  },

  // 渲染解牌页内容
  renderInterpretation() {
    const spread = TAROT_SPREADS[AppState.currentSpread];
    const maxRow = spread ? Math.max(...spread.positions.map(p => p.gridRow || 1)) : 1;
    const maxCol = spread ? Math.max(...spread.positions.map(p => p.gridCol || 1)) : AppState.drawnCards.length;

    // 设置 grid 容器的行列数
    this.slotsContainer.style.display = 'grid';
    this.slotsContainer.style.gridTemplateRows = `repeat(${maxRow}, 1fr)`;
    this.slotsContainer.style.gridTemplateColumns = `repeat(${maxCol}, 1fr)`;
    this.slotsContainer.style.gap = '16px';
    this.slotsContainer.style.justifyContent = 'center';

    // 渲染槽位（初始显示牌背，牌下方是序号）
    this.slotsContainer.innerHTML = '';
    AppState.drawnCards.forEach((drawn, i) => {
      const pos = spread ? spread.positions[i] : null;
      const slotEl = document.createElement('div');
      slotEl.className = 'interp-slot-full';
      slotEl.dataset.index = i;
      slotEl.dataset.cardId = drawn.card.id;
      slotEl.dataset.position = drawn.position;
      if (pos) {
        slotEl.style.gridRow = pos.gridRow || 1;
        slotEl.style.gridColumn = pos.gridCol || 1;
      }
      slotEl.innerHTML = `
        <div class="interp-card-inner">
          <div class="interp-card-face interp-card-back"></div>
          <div class="interp-card-face interp-card-front"></div>
        </div>
        <div class="interp-slot-number">${i + 1}</div>
        <div class="interp-slot-label-full">${pos ? pos.name : ''}</div>
      `;
      this.slotsContainer.appendChild(slotEl);
    });

    // 绑定点击事件：背面朝上的牌先翻面，正面朝上的牌才弹出详情
    const slots = this.slotsContainer.querySelectorAll('.interp-slot-full');
    slots.forEach(slot => {
      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        const cardId = parseInt(slot.dataset.cardId);
        const drawn = AppState.drawnCards.find(d => d.card.id === cardId);
        if (!drawn) return;

        const cardInner = slot.querySelector('.interp-card-inner');
        if (!cardInner) return;

        // 如果当前是牌背未翻转，执行翻牌动画
        if (!slot.dataset.flipped) {
          // 先设置正面图片，再翻牌，确保图片已加载
          const cardFront = cardInner.querySelector('.interp-card-front');
          const suitMap = { wands: '权杖', cups: '圣杯', swords: '宝剑', pentacles: '星币' };
          const suitDir = suitMap[drawn.card.suit] || '';
          let faceFile = '';
          if (drawn.card.suit === 'major') {
            faceFile = `${String(drawn.card.id).padStart(2, '0')}-${drawn.card.name}`;
          } else {
            const rankEn = drawn.card.nameEn.split(' of ')[0];
            const rankMap = {
              Ace: '01-Ace', Two: '02-Two', Three: '03-Three', Four: '04-Four',
              Five: '05-Five', Six: '06-Six', Seven: '07-Seven', Eight: '08-Eight',
              Nine: '09-Nine', Ten: '10-Ten', Page: '11-Page', Knight: '12-Knight',
              Queen: '13-Queen', King: '14-King'
            };
            faceFile = `${suitDir}-${rankMap[rankEn]}`;
          }
          cardFront.style.backgroundImage = `url("images/cards/${faceFile}.png")`;
          // 强制回流，确保图片开始加载
          void cardFront.offsetWidth;
          // 启动翻牌动画
          cardInner.classList.add('flipped');
          slot.dataset.flipped = 'true';
          return;
        }

        // 已翻面，弹出详情悬浮窗
        this.openPopup(drawn);
      });
    });
  },

  // 找到对应 .md 文件的基础名（如 00-愚者 / 权杖-01-Ace）
  getCardMdKey(card) {
    const suitMap = { wands: '权杖', cups: '圣杯', swords: '宝剑', pentacles: '星币' };
    if (card.suit === 'major') {
      return `${String(card.id).padStart(2, '0')}-${card.name}`;
    }
    const rankEn = card.nameEn.split(' of ')[0];
    const rankMap = {
      Ace: '01-Ace', Two: '02-Two', Three: '03-Three', Four: '04-Four',
      Five: '05-Five', Six: '06-Six', Seven: '07-Seven', Eight: '08-Eight',
      Nine: '09-Nine', Ten: '10-Ten', Page: '11-Page', Knight: '12-Knight',
      Queen: '13-Queen', King: '14-King'
    };
    return `${suitMap[card.suit]}-${rankMap[rankEn]}`;
  },

  // 从内置的 meanings.js 读取详细释义（与 .md 内容一致）
  loadCardMeaning(card, isReversed) {
    const key = this.getCardMdKey(card);
    const entry = window.TAROT_MEANINGS && window.TAROT_MEANINGS[key];
    if (!entry) return null;
    return isReversed ? entry.reversed || null : entry.upright || null;
  },

  // 生成牌面图片路径（相对于 HTML 文档）
  getFaceImagePath(card) {
    if (card.suit === 'major') {
      return `images/cards/${String(card.id).padStart(2, '0')}-${card.name}.png`;
    }
    const suitMap = { wands: '权杖', cups: '圣杯', swords: '宝剑', pentacles: '星币' };
    const suitDir = suitMap[card.suit];
    const rankEn = card.nameEn.split(' of ')[0];
    const rankMap = {
      Ace: '01-Ace', Two: '02-Two', Three: '03-Three', Four: '04-Four',
      Five: '05-Five', Six: '06-Six', Seven: '07-Seven', Eight: '08-Eight',
      Nine: '09-Nine', Ten: '10-Ten', Page: '11-Page', Knight: '12-Knight',
      Queen: '13-Queen', King: '14-King'
    };
    return `images/cards/${suitDir}-${rankMap[rankEn]}.png`;
  },

  // 打开牌面悬浮窗
  openPopup(drawn) {
    this.currentDrawnIndex = drawn.position;
    this.popupCardFace.style.backgroundImage = `url("${this.getFaceImagePath(drawn.card)}")`;
    this.popupName.textContent = drawn.card.name;
    this.popupReversed.textContent = drawn.reversed ? '（逆位）' : '（正位）';
    this.popupMeaning.innerHTML = '加载释义中…';
    this.popup.classList.remove('hidden');
    this.popup.classList.add('show');

    const key = this.getCardMdKey(drawn.card);
    const entry = window.TAROT_MEANINGS && window.TAROT_MEANINGS[key];
    let html = '';
    if (entry) {
      if (entry.element) html += `<div class="popup-field"><span class="popup-label">元素</span><span class="popup-value">${entry.element}</span></div>`;
      if (entry.keywords) html += `<div class="popup-field"><span class="popup-label">关键词</span><span class="popup-value">${entry.keywords}</span></div>`;
      const meaning = drawn.reversed ? entry.reversed : entry.upright;
      if (meaning) html += `<div class="popup-section"><div class="popup-section-title">${drawn.reversed ? '逆位' : '正位'}</div><div class="popup-section-body">${meaning}</div></div>`;
    }
    if (!html) {
      const meaning = drawn.reversed ? drawn.card.reversed : drawn.card.upright;
      html = meaning || '这里是释义';
    }
    this.popupMeaning.innerHTML = html;
  },

  // 关闭悬浮窗
  closePopup() {
    this.popup.classList.remove('show');
    this.popup.classList.add('hidden');
    this.currentDrawnIndex = -1;
  }
};

window.InterpretationView = InterpretationView;