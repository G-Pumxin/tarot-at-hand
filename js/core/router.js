// ===== router.js =====
const Router = {
  views: ['single', 'three', 'celtic', 'gallery', 'interpretation'],

  init() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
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