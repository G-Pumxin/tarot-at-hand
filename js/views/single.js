// ===== single.js =====
const SingleView = {
  circleEl: null,
  stackEl: null,
  currentSelected: -1,
  isExtracting: false,
  isShuffling: false,
  extractThreshold: 80,

  init() {
    this.circleEl = document.getElementById('card-circle');
    this.previewEl = document.getElementById('interpretation-preview');

    this.renderCircle();
    this.bindEvents();
    this.bindShuffle();
  },

  // 获取剩余未抽取的牌
  getRemaining() {
    return AppState.deck.filter(c => !AppState.isDrawn(c.id));
  },

  // 计算圆形展开中每张牌的位置和旋转角度（径向朝外）
  renderCircle() {
    this.circleEl.innerHTML = '';
    const remaining = this.getRemaining();
    const count = remaining.length;
    const centerX = 150; // 圆圈中心 X
    const centerY = 150; // 圆圈中心 Y
    const radius = 130;  // 牌放置半径

    remaining.forEach((card, i) => {
      const el = document.createElement('div');
      el.className = 'circle-card';
      el.dataset.index = i;
      el.dataset.cardId = card.id;

      // 均匀分布在圆周上，顺时针，从顶部开始
      const angle = (i / count) * 360 - 90;
      const rad = (angle * Math.PI) / 180;
      const x = centerX + Math.cos(rad) * radius;
      const y = centerY + Math.sin(rad) * radius;

      // 卡片中心对齐圆周点
      el.style.left = `${x - 32}px`;
      el.style.top = `${y - 48}px`;
      el.style.transform = `rotate(${angle + 90}deg)`;
      el.dataset.angle = angle;
      el.dataset.cx = centerX;
      el.dataset.cy = centerY;
      el.dataset.radius = radius;

      this.circleEl.appendChild(el);
    });
  },

  // 切换选中牌
  selectIndex(index) {
    if (index === this.currentSelected) return;
    if (this.currentSelected >= 0) {
      const oldEl = this.circleEl.children[this.currentSelected];
      if (oldEl) oldEl.classList.remove('selected');
    }
    this.currentSelected = index;
    const newEl = this.circleEl.children[index];
    if (newEl) newEl.classList.add('selected');
  },

  // 统一事件入口：开始选牌
  startHandler(e) {
    if (AppState.isExtracting || AppState.spreadComplete) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    this.touchStartY = clientY;
    this.touchStartX = clientX;
    this.lastX = clientX;
    this.lastY = clientY;
    this.isDragging = true;

    // 找出点击的卡片
    const target = e.target.closest('.circle-card');
    if (target) {
      const index = parseInt(target.dataset.index);
      this.selectIndex(index);
      // 记录起始位置
      const cardEl = this.circleEl.children[index];
      cardEl.dataset.startLeft = cardEl.style.left;
      cardEl.dataset.startTop = cardEl.style.top;
    }
  },

  // 统一事件入口：移动过程（绑定到 document）
  moveHandler(e) {
    if (!this.isDragging || AppState.isExtracting) return;
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - this.lastX;
    const deltaY = clientY - this.lastY;

    this.lastX = clientX;
    this.lastY = clientY;

    // 如果有选中的卡片，向拖动方向抽出
    if (this.currentSelected >= 0) {
      const cardEl = this.circleEl.children[this.currentSelected];
      if (cardEl) {
        // 累计位移（使用 left/top，不受 rotate 影响）
        if (!cardEl.dataset.offsetX) cardEl.dataset.offsetX = '0';
        if (!cardEl.dataset.offsetY) cardEl.dataset.offsetY = '0';
        cardEl.dataset.offsetX = String(parseFloat(cardEl.dataset.offsetX) + deltaX);
        cardEl.dataset.offsetY = String(parseFloat(cardEl.dataset.offsetY) + deltaY);

        cardEl.style.left = `${parseFloat(cardEl.dataset.startLeft || cardEl.style.left) + parseFloat(cardEl.dataset.offsetX)}px`;
        cardEl.style.top = `${parseFloat(cardEl.dataset.startTop || cardEl.style.top) + parseFloat(cardEl.dataset.offsetY)}px`;
      }
    }
  },

  // 统一事件入口：结束（绑定到 document）
  endHandler(e) {
    if (!this.isDragging) return;
    this.isDragging = false;

    if (this.currentSelected >= 0) {
      const cardEl = this.circleEl.children[this.currentSelected];
      const offsetX = parseFloat(cardEl.dataset.offsetX || 0);
      const offsetY = parseFloat(cardEl.dataset.offsetY || 0);
      const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);

      // 向外拖动超过阈值，执行抽出
      if (distance >= this.extractThreshold) {
        this.extractCard(this.currentSelected);
      } else {
        // 取消选中，卡片回到原位（恢复 left/top 和旋转）
        cardEl.style.left = cardEl.dataset.startLeft || '';
        cardEl.style.top = cardEl.dataset.startTop || '';
        cardEl.style.transform = `rotate(${parseFloat(cardEl.dataset.angle || 0) + 90}deg)`;
        delete cardEl.dataset.offsetX;
        delete cardEl.dataset.offsetY;
        delete cardEl.dataset.startLeft;
        delete cardEl.dataset.startTop;
        cardEl.classList.remove('selected');
        this.currentSelected = -1;
      }
    } else {
      this.currentSelected = -1;
    }
  },

  extractCard(currentIndex) {
    AppState.isExtracting = true;
    const remaining = this.getRemaining();
    const card = remaining[currentIndex];
    if (!card) {
      AppState.isExtracting = false;
      this.currentSelected = -1;
      return;
    }

    const cardEl = this.circleEl.children[currentIndex];
    if (!cardEl) {
      AppState.isExtracting = false;
      this.currentSelected = -1;
      return;
    }

    // 播放滑出动画（向外飞出）
    cardEl.classList.add('extracted');

    setTimeout(() => {
      // 抽牌：使用卡牌 ID
      const result = AppState.drawCardById(card.id);
      if (result) {
        // 更新解牌预览浮窗对应位置
        InterpretationView.updateSlot(result.position, result);
      }

      // 移除被抽掉的牌元素，不重新均匀排列牌堆
      if (cardEl) cardEl.remove();
      this.currentSelected = -1;
      AppState.isExtracting = false;

      // 检查是否填满
      this.checkSpreadComplete();
    }, 400);
  },

  checkSpreadComplete() {
    const spread = SPREADS[AppState.currentSpread];
    if (AppState.drawnCards.length >= spread.count) {
      AppState.spreadComplete = true;
      // 显示“进入解牌”按钮
      InterpretationView.toggleEnterBtn(true);
    }
  },

  bindEvents() {
    // 触摸事件
    this.circleEl.addEventListener('touchstart', (e) => this.startHandler(e), { passive: false });
    document.addEventListener('touchmove', (e) => this.moveHandler(e), { passive: false });
    document.addEventListener('touchend', (e) => this.endHandler(e));

    // 鼠标事件
    this.circleEl.addEventListener('mousedown', (e) => this.startHandler(e));
    document.addEventListener('mousemove', (e) => this.moveHandler(e));
    document.addEventListener('mouseup', (e) => this.endHandler(e));
    document.addEventListener('mouseleave', (e) => this.endHandler(e));
  },

  bindShuffle() {
    document.getElementById('btn-shuffle').addEventListener('click', () => {
      const remaining = this.getRemaining();
      if (remaining.length === 0) return;

      // 清空解牌预览窗口中的已抽牌卡片
      const interpPreview = document.getElementById('interpretation-preview');
      const interpSlots = interpPreview.querySelectorAll('.interp-slot');
      interpSlots.forEach(slot => {
        const cardEl = slot.querySelector('.interp-slot-card');
        if (cardEl) cardEl.remove();
        slot.classList.remove('filled');
      });
      InterpretationView.toggleEnterBtn(false);

      // 第一阶段：所有牌收拢到中间（800ms）
      remaining.forEach((card, i) => {
        const cardEl = this.circleEl.children[i];
        if (cardEl) {
          cardEl.style.transition = 'left 0.8s ease-in, top 0.8s ease-in, transform 0.8s ease-in';
          cardEl.style.left = '118px';
          cardEl.style.top = '102px';
          cardEl.style.transform = 'rotate(0deg) scale(0.8)';
        }
      });

      // 第二阶段：重新洗牌并散开（800ms）
      setTimeout(() => {
        AppState.resetDeck();
        Animation.resetSpread(document.getElementById('interpretation-preview'), this.circleEl);
        this.renderCircle();
        const newRemaining = this.getRemaining();
        newRemaining.forEach((card, i) => {
          const cardEl = this.circleEl.children[i];
          if (cardEl) {
            // 先放到中心（无动画）
            cardEl.style.transition = 'none';
            cardEl.style.left = '118px';
            cardEl.style.top = '102px';
            cardEl.style.transform = 'rotate(0deg) scale(0.8)';
          }
        });

        // 强制回流
        void this.circleEl.offsetWidth;

        // 再启用过渡并移动到最终位置
        newRemaining.forEach((card, i) => {
          const cardEl = this.circleEl.children[i];
          if (cardEl) {
            cardEl.style.transition = 'left 0.8s ease-out, top 0.8s ease-out, transform 0.8s ease-out';
            const count = newRemaining.length;
            const centerX = 150;
            const centerY = 150;
            const radius = 130;
            const angle = (i / count) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const x = centerX + Math.cos(rad) * radius;
            const y = centerY + Math.sin(rad) * radius;
            cardEl.style.left = `${x - 32}px`;
            cardEl.style.top = `${y - 48}px`;
            cardEl.style.transform = `rotate(${angle + 90}deg)`;
          }
        });

        this.currentSelected = -1;

        // 清除内联过渡
        setTimeout(() => {
          newRemaining.forEach((card, i) => {
            const cardEl = this.circleEl.children[i];
            if (cardEl) cardEl.style.transition = '';
          });
        }, 800);
      }, 800);
    });
  }
};

window.SingleView = SingleView;