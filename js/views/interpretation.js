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
    // 渲染槽位（初始显示牌背，牌下方是序号）
    this.slotsContainer.innerHTML = '';
    AppState.drawnCards.forEach((drawn, i) => {
      const slotEl = document.createElement('div');
      slotEl.className = 'interp-slot-full';
      slotEl.dataset.index = i;
      slotEl.dataset.cardId = drawn.card.id;
      slotEl.dataset.position = drawn.position;
      slotEl.innerHTML = `
        <div class="interp-slot-card-full back" data-card-id="${drawn.card.id}"></div>
        <div class="interp-slot-number">${i + 1}</div>
      `;
      this.slotsContainer.appendChild(slotEl);
    });

    // 绑定点击事件：点击牌显示悬浮窗
    const slots = this.slotsContainer.querySelectorAll('.interp-slot-full');
    slots.forEach(slot => {
      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        const cardId = parseInt(slot.dataset.cardId);
        const drawn = AppState.drawnCards.find(d => d.card.id === cardId);
        if (drawn) {
          this.openPopup(drawn);
        }
      });
    });
  },

  // 打开牌面悬浮窗
  openPopup(drawn) {
    this.currentDrawnIndex = drawn.position;
    this.popupCardFace.style.backgroundImage = "url('../images/cards/back.png')";
    this.popupName.textContent = drawn.card.name;
    this.popupReversed.textContent = drawn.reversed ? '（逆位）' : '（正位）';
    this.popupMeaning.textContent = '这里是释义';
    this.popup.classList.remove('hidden');
    this.popup.classList.add('show');
  },

  // 关闭悬浮窗
  closePopup() {
    this.popup.classList.remove('show');
    this.popup.classList.add('hidden');
    this.currentDrawnIndex = -1;
  }
};

window.InterpretationView = InterpretationView;