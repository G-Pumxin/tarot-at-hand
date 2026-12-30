// ===== router.js =====
const Router = {
  views: ['single', 'gallery', 'interpretation', 'spread'],

  init() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      // 跳过下拉菜单触发按钮（它有自己的事件处理）
      if (tab.id === 'btn-spread') return;
      tab.addEventListener('click', () => {
        this.switchView(tab.dataset.view);
      });
    });
    this.switchView('single');
  },

  switchView(viewName) {
    if (!this.views.includes(viewName)) return;
    AppState.currentView = viewName;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    const viewEl = document.getElementById(`view-${viewName}`);
    if (viewEl) viewEl.classList.add('active');
    const tabEl = document.querySelector(`[data-view="${viewName}"]`);
    if (tabEl) tabEl.classList.add('active');
  }
};

window.Router = Router;