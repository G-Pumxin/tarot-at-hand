// ===== spreads.js =====
const SpreadView = {
  dropdown: null,
  btnSpread: null,
  spreadTitle: null,
  spreadContent: null,
  backBtn: null,

  init() {
    this.dropdown = document.getElementById('spread-dropdown');
    this.btnSpread = document.getElementById('btn-spread');
    this.spreadTitle = document.getElementById('spread-title');
    this.spreadContent = document.getElementById('spread-content');
    this.backBtn = document.getElementById('btn-spread-back');

    // 填充下拉菜单
    this.buildDropdown();

    // 展开法按钮点击切换视图（使用 capture phase 确保优先执行）
    this.btnSpread.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      console.log('[SpreadView] toggleDropdown called, current hidden:', this.dropdown.classList.contains('hidden'));
      this.toggleDropdown();
    }, true);

    // 点击空白关闭下拉（点击下拉内部或按钮本身不关闭）
    document.addEventListener('click', (e) => {
      if (this.dropdown.classList.contains('hidden')) return;
      if (this.btnSpread.contains(e.target)) return;
      if (this.dropdown.contains(e.target)) return;
      this.dropdown.classList.add('hidden');
    });

    // 返回按钮
    this.backBtn.addEventListener('click', () => {
      Router.switchView('single');
      this.resetSpread();
    });
  },

  toggleDropdown() {
    const isHidden = this.dropdown.classList.contains('hidden');
    if (isHidden) {
      this.dropdown.classList.remove('hidden');
    } else {
      this.dropdown.classList.add('hidden');
    }
    console.log('[SpreadView] toggleDropdown, now hidden:', this.dropdown.classList.contains('hidden'));
  },

  buildDropdown() {
    this.dropdown.innerHTML = '';
    Object.keys(TAROT_SPREADS).forEach(key => {
      const spread = TAROT_SPREADS[key];
      const btn = document.createElement('button');
      btn.className = 'dropdown-item';
      btn.textContent = `${spread.name}（${spread.count}张）`;
      btn.dataset.spread = key;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.dropdown.classList.add('hidden');
        this.render(key);
        Router.switchView('spread');
      });
      this.dropdown.appendChild(btn);
    });
  },

  render(spreadKey) {
    const spread = TAROT_SPREADS[spreadKey];
    if (!spread) return;
    AppState.currentSpread = spreadKey;

    this.spreadTitle.textContent = spread.name;
    this.spreadContent.innerHTML = '';

    // 说明
    const descEl = document.createElement('div');
    descEl.className = 'spread-desc';
    descEl.innerHTML = `<p class="spread-desc-text">${spread.desc}</p><p class="spread-usage">${spread.usage}</p>`;
    this.spreadContent.appendChild(descEl);

    // 布局说明
    if (spread.layoutNote) {
      const noteEl = document.createElement('div');
      noteEl.className = 'spread-layout-note';
      noteEl.innerHTML = `<strong>布局：</strong>${spread.layoutNote}`;
      this.spreadContent.appendChild(noteEl);
    }

    // 位置列表
    const listEl = document.createElement('div');
    listEl.className = 'spread-positions';
    spread.positions.forEach(pos => {
      const item = document.createElement('div');
      item.className = 'spread-position';
      item.innerHTML = `
        <div class="spread-pos-id">${pos.id}</div>
        <div class="spread-pos-body">
          <div class="spread-pos-name">${pos.name}</div>
          <div class="spread-pos-meaning">${pos.meaning}</div>
          <div class="spread-pos-location">${pos.position}</div>
        </div>
      `;
      listEl.appendChild(item);
    });
    this.spreadContent.appendChild(listEl);

    // 确定按钮（所有展开法）
    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'btn btn-confirm-spread';
    confirmBtn.textContent = '确定使用此展开法';
    confirmBtn.addEventListener('click', () => {
      this.confirmSpread(spreadKey);
    });
    this.spreadContent.appendChild(confirmBtn);
  },

  confirmSpread(spreadKey) {
    const spread = TAROT_SPREADS[spreadKey];
    if (!spread) return;

    // 设置当前展开法
    AppState.currentSpread = spreadKey;

    // 修改导航栏“单张”按钮文本为所选展开法名称
    const singleBtn = document.querySelector('[data-view="single"]');
    if (singleBtn) {
      singleBtn.textContent = spread.name;
    }

    // 回到抽牌页
    Router.switchView('single');

    // 洗牌（重新摆牌）
    this.resetSpread();
    document.getElementById('btn-shuffle').click();

    // 同步解牌预览浮窗的槽位数量（按牌阵布局）
    this.syncInterpSlots(spreadKey);
  },

  syncInterpSlots(spreadKey) {
    const spread = TAROT_SPREADS[spreadKey];
    if (!spread) return;

    const previewEl = document.getElementById('interpretation-preview');
    const slotsContainer = previewEl.querySelector('.interp-slots');
    slotsContainer.innerHTML = '';

    // 设置 grid 容器的行列数（用 1fr 让内容自动缩放适应预览窗口宽度）
    const maxRow = Math.max(...spread.positions.map(p => p.gridRow || 1));
    const maxCol = Math.max(...spread.positions.map(p => p.gridCol || 1));
    // 固定行高/列宽，避免 grid 塌陷
    slotsContainer.style.gridTemplateRows = `repeat(${maxRow}, 66px)`;
    slotsContainer.style.gridTemplateColumns = `repeat(${maxCol}, 44px)`;

    spread.positions.forEach(pos => {
      const slot = document.createElement('div');
      slot.className = `interp-slot interp-slot-${pos.id - 1}`;
      slot.dataset.slot = pos.id - 1;
      slot.dataset.position = pos.id - 1;
      slot.dataset.cardId = '';
      slot.style.gridRow = pos.gridRow || 1;
      slot.style.gridColumn = pos.gridCol || 1;

      // 位置标签（小字，显示位置名称）
      const label = document.createElement('div');
      label.className = 'interp-slot-label';
      label.textContent = pos.name;
      slot.appendChild(label);

      slotsContainer.appendChild(slot);
    });
    // 隐藏进入解牌按钮（洗牌后重置）
    InterpretationView.toggleEnterBtn(false);

    // 缩放预览窗口内容以适应窗口大小（不滚动）
    this.scalePreviewContent();
  },

  syncPreviewScale() {
    this.scalePreviewContent();
  },

  scalePreviewContent() {
    const previewEl = document.getElementById('interpretation-preview');
    const slotsContainer = previewEl.querySelector('.interp-slots');
    const enterBtn = previewEl.querySelector('.interp-enter');
    if (!slotsContainer) return;

    // 重置为固定高度，让 grid 内容自适应缩放
    slotsContainer.style.transform = 'none';
    slotsContainer.style.transformOrigin = 'top center';
    slotsContainer.style.height = '';
    slotsContainer.style.flex = '';

    // 等待 DOM 渲染后测量
    requestAnimationFrame(() => {
      const headerHeight = previewEl.querySelector('.interp-title')?.offsetHeight || 0;
      const enterBtnHeight = enterBtn ? enterBtn.offsetHeight || 30 : 30;
      const enterHeight = enterBtnHeight + 6;
      const paddingHeight = 24; // preview padding top+bottom
      const gapHeight = 8; // interp-preview gap
      const availableHeight = previewEl.clientHeight - headerHeight - enterHeight - paddingHeight - gapHeight - 4;
      const availableWidth = previewEl.clientWidth - 24;

      const contentWidth = slotsContainer.scrollWidth;
      const contentHeight = slotsContainer.scrollHeight;

      if (contentHeight > availableHeight || contentWidth > availableWidth) {
        const scaleH = availableHeight / contentHeight;
        const scaleW = availableWidth / contentWidth;
        const scale = Math.min(scaleH, scaleW, 1);
        slotsContainer.style.height = availableHeight + 'px';
        slotsContainer.style.flex = '0 0 auto';
        slotsContainer.style.transform = `scale(${scale})`;
        slotsContainer.style.transformOrigin = 'top center';
      } else {
        slotsContainer.style.height = contentHeight + 'px';
        slotsContainer.style.flex = '0 0 auto';
        slotsContainer.style.transform = 'none';
      }
    });
  },

  resetSpread() {
    this.spreadContent.innerHTML = '';
  }
};

window.SpreadView = SpreadView;