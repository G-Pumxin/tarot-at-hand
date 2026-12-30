// ===== gallery.js =====
const GalleryView = {
  container: null,
  popup: null,
  popupClose: null,
  popupCardFace: null,
  popupName: null,
  popupReversed: null,
  popupMeaning: null,

  init() {
    this.container = document.getElementById('gallery-cards');

    // 复用全局悬浮窗元素（与解牌页共用）
    this.popup = document.getElementById('card-detail-popup');
    this.popupClose = document.getElementById('popup-close');
    this.popupCardFace = document.getElementById('popup-card-face');
    this.popupName = document.getElementById('popup-name');
    this.popupReversed = document.getElementById('popup-reversed');
    this.popupMeaning = document.getElementById('popup-meaning');

    this.renderCards();
    this.bindPopupEvents();
  },

  renderCards() {
    this.container.innerHTML = '';
    TAROT_CARDS.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'gallery-card';
      cardEl.dataset.cardId = card.id;

      // 牌名：大阿尔卡那加序号，小阿尔卡那直接显示（如“权杖王牌”、“圣杯骑士”）
      const nameEl = document.createElement('div');
      nameEl.className = 'gallery-card-name';
      if (card.suit === 'major') {
        nameEl.textContent = `${card.id + 1}. ${card.name}`;
      } else {
        nameEl.textContent = card.name;
      }

      // 牌面占位（暂无牌面图片，显示牌背）
      const faceEl = document.createElement('div');
      faceEl.className = 'gallery-card-face';
      const facePath = this.getFaceImagePath(card);
      faceEl.style.backgroundImage = `url("${facePath}")`;

      cardEl.appendChild(faceEl);
      cardEl.appendChild(nameEl);
      this.container.appendChild(cardEl);
    });

    // 事件委托：统一在容器上监听点击，避免每个卡片单独绑定
    this.container.addEventListener('click', (e) => {
      const cardEl = e.target.closest('.gallery-card');
      if (!cardEl) return;
      const cardId = parseInt(cardEl.dataset.cardId);
      const card = TAROT_CARDS.find(c => c.id === cardId);
      if (card) this.openPopup(card);
    });
  },

  bindPopupEvents() {
    this.popupClose.addEventListener('click', (e) => {
      e.stopPropagation();
      this.closePopup();
    });
    this.popup.addEventListener('click', (e) => {
      if (e.target === this.popup) this.closePopup();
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

  // 从内置的 meanings.js 读取详细释义（与 .md 内容一致，避免 fetch 阻塞）
  loadCardMeaning(card, isReversed) {
    const key = this.getCardMdKey(card);
    const entry = window.TAROT_MEANINGS && window.TAROT_MEANINGS[key];
    if (!entry) return null;
    return isReversed ? entry.reversed || null : entry.upright || null;
  },

  // 读取完整释义（元素、关键词、正位、逆位），返回 HTML
  loadFullMeaning(card) {
    const key = this.getCardMdKey(card);
    const entry = window.TAROT_MEANINGS && window.TAROT_MEANINGS[key];
    if (!entry) return null;
    let html = '';
    if (entry.element) html += `<div class="popup-field"><span class="popup-label">元素</span><span class="popup-value">${entry.element}</span></div>`;
    if (entry.keywords) html += `<div class="popup-field"><span class="popup-label">关键词</span><span class="popup-value">${entry.keywords}</span></div>`;
    if (entry.upright) html += `<div class="popup-section"><div class="popup-section-title">正位</div><div class="popup-section-body">${entry.upright}</div></div>`;
    if (entry.reversed) html += `<div class="popup-section"><div class="popup-section-title">逆位</div><div class="popup-section-body">${entry.reversed}</div></div>`;
    return html || null;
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

  openPopup(card) {
    this.popupCardFace.style.backgroundImage = `url("${this.getFaceImagePath(card)}")`;
    this.popupName.textContent = card.name;
    this.popupMeaning.innerHTML = '加载释义中…';
    this.popup.classList.remove('hidden');
    this.popup.classList.add('show');

    const meaning = this.loadFullMeaning(card);
    this.popupMeaning.innerHTML = meaning || card.upright || '这里是释义';
  },

  closePopup() {
    this.popup.classList.remove('show');
    this.popup.classList.add('hidden');
  }
};

window.GalleryView = GalleryView;
