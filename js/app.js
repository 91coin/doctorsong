/**
 * 宋医生知识库 - 主应用
 */

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
  loadFromStorage();
  setupNavigation();
  renderDashboard();
  console.log('✅ 宋医生知识库已启动');
});

// 设置导航
function setupNavigation() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const section = this.dataset.section;
      showSection(section);
      
      // 更新导航状态
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
    });
  });
}

// 显示页面
function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
  
  // 渲染对应内容
  switch(sectionId) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'prescriptions':
      renderList('prescription');
      break;
    case 'cases':
      renderList('case');
      break;
    case 'articles':
      renderList('article');
      break;
  }
}

// 渲染首页
function renderDashboard() {
  const stats = getStats();
  document.getElementById('stat-prescriptions').textContent = stats.prescriptions;
  document.getElementById('stat-cases').textContent = stats.cases;
  document.getElementById('stat-articles').textContent = stats.articles;
  document.getElementById('stat-lessons').textContent = stats.lessons;
  
  // 渲染最近添加
  const recent = getRecent(4);
  const recentContainer = document.getElementById('recent-items');
  recentContainer.innerHTML = recent.map(item => `
    <div class="item-card">
      <div class="item-title">${item.title}</div>
      <div class="item-meta">
        <span>${getTypeName(item.type)}</span>
        <span>${item.date}</span>
      </div>
      <div class="item-tags">
        ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
      </div>
    </div>
  `).join('');
}

// 渲染列表
function renderList(type) {
  const items = getList(type);
  const container = document.getElementById(`${type}s-list`);
  
  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">暂无数据，点击"添加"按钮添加内容</div>';
    return;
  }
  
  container.innerHTML = items.map(item => `
    <div class="item-card">
      <div class="item-title">${item.title}</div>
      <div class="item-meta">
        <span>${item.category || '未分类'}</span>
        <span>${item.date}</span>
      </div>
      <div class="item-tags">
        ${item.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
      </div>
      <div class="item-content">${item.content.substring(0, 100)}...</div>
    </div>
  `).join('');
}

// 显示添加弹窗
function showAddModal(type) {
  const modal = document.getElementById('add-modal');
  const title = document.getElementById('modal-title');
  const body = document.getElementById('modal-body');
  
  const typeNames = {
    prescription: '药方',
    case: '病历',
    article: '文章',
    lesson: '课件'
  };
  
  title.textContent = `添加${typeNames[type]}`;
  
  body.innerHTML = `
    <form id="add-form" onsubmit="handleAdd(event, '${type}')">
      <div class="form-group">
        <label class="form-label">标题 *</label>
        <input type="text" name="title" class="form-input" required>
      </div>
      <div class="form-group">
        <label class="form-label">分类</label>
        <select name="category" class="form-select">
          <option value="">选择分类</option>
          <option value="内科">内科</option>
          <option value="外科">外科</option>
          <option value="妇科">妇科</option>
          <option value="儿科">儿科</option>
          <option value="针灸">针灸</option>
          <option value="推拿">推拿</option>
          <option value="中药">中药</option>
          <option value="方剂">方剂</option>
          <option value="学术">学术</option>
          <option value="教学">教学</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">标签（用逗号分隔）</label>
        <input type="text" name="tags" class="form-input" placeholder="如：感冒，风寒，医案">
      </div>
      <div class="form-group">
        <label class="form-label">内容 *</label>
        <textarea name="content" class="form-textarea" rows="8" required></textarea>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn-primary">💾 保存</button>
        <button type="button" class="btn btn-outline" onclick="closeModal()">取消</button>
      </div>
    </form>
  `;
  
  modal.classList.add('active');
}

// 关闭弹窗
function closeModal() {
  document.getElementById('add-modal').classList.remove('active');
}

// 处理添加
function handleAdd(event, type) {
  event.preventDefault();
  
  const form = event.target;
  const formData = new FormData(form);
  
  const item = {
    title: formData.get('title'),
    category: formData.get('category'),
    tags: formData.get('tags').split(',').map(t => t.trim()).filter(t => t),
    content: formData.get('content')
  };
  
  addItem(type, item);
  closeModal();
  showSection(type + 's');
  showToast('✅ 添加成功', 'success');
}

// 获取类型名称
function getTypeName(type) {
  const names = {
    prescription: '💊 药方',
    case: '📋 病历',
    article: '📖 文章',
    lesson: '📝 课件'
  };
  return names[type] || type;
}

// 提示框
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 25px;
    background: ${type === 'success' ? '#27ae60' : '#3498db'};
    color: white;
    border-radius: 8px;
    z-index: 2000;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// 添加 CSS 动画
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
  .empty-state {
    text-align: center;
    padding: 60px 20px;
    color: #999;
    font-size: 16px;
  }
`;
document.head.appendChild(style);
