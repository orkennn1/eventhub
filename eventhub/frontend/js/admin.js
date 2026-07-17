async function loadStats() {
  const container = document.getElementById('stats-row');
  try {
    const { data } = await apiRequest('/dashboard/admin-stats');
    container.innerHTML = `
      <div class="col-md-3 col-6">
        <div class="eh-stat-card"><div class="stat-value">${data.totalUsers}</div><div class="stat-label">Участники</div></div>
      </div>
      <div class="col-md-3 col-6">
        <div class="eh-stat-card"><div class="stat-value">${data.totalOrganizers}</div><div class="stat-label">Организаторы</div></div>
      </div>
      <div class="col-md-3 col-6">
        <div class="eh-stat-card"><div class="stat-value">${data.totalEvents}</div><div class="stat-label">Мероприятия</div></div>
      </div>
      <div class="col-md-3 col-6">
        <div class="eh-stat-card"><div class="stat-value">${data.pendingOrganizers}</div><div class="stat-label">Ожидают подтверждения</div></div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="col-12 eh-empty">${err.message}</div>`;
  }
}

async function loadUsers() {
  const container = document.getElementById('tab-users');
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const { data } = await apiRequest('/users?limit=100');
    container.innerHTML = `
      <div class="eh-panel">
        <table class="table align-middle mb-0">
          <thead><tr><th>Имя</th><th>Email</th><th>Роль</th><th>Статус</th><th></th></tr></thead>
          <tbody>
            ${data.users.map((u) => `
              <tr>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td><span class="eh-badge role-${u.role}">${u.role}</span></td>
                <td>${u.isActive ? '<span class="text-success">Активен</span>' : '<span class="text-danger">Заблокирован</span>'}</td>
                <td class="text-end">
                  ${u.role === 'organizer' && !u.isApprovedOrganizer ? `<button class="btn btn-sm btn-eh-primary me-1" onclick="approveOrganizer('${u._id}')">Подтвердить</button>` : ''}
                  ${u.role !== 'admin' ? `<button class="btn btn-sm btn-eh-outline" onclick="toggleBlock('${u._id}')">${u.isActive ? 'Заблокировать' : 'Разблокировать'}</button>` : ''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">${err.message}</div>`;
  }
}

window.approveOrganizer = async (id) => {
  try {
    await apiRequest(`/users/${id}/approve-organizer`, { method: 'PUT' });
    showToast('Организатор подтверждён');
    loadUsers();
  } catch (err) {
    showToast(err.message, 'error');
  }
};

window.toggleBlock = async (id) => {
  try {
    await apiRequest(`/users/${id}/block`, { method: 'PUT' });
    loadUsers();
  } catch (err) {
    showToast(err.message, 'error');
  }
};

async function loadCategories() {
  const container = document.getElementById('categories-list');
  try {
    const { data } = await apiRequest('/categories');
    container.innerHTML = data.categories.map((c) => `
      <div class="col-md-4">
        <div class="eh-panel d-flex justify-content-between align-items-center">
          <div>
            <div class="fw-semibold"><i class="bi ${c.icon}"></i> ${c.name}</div>
            <div class="text-secondary small">${c.description || ''}</div>
          </div>
          <button class="btn btn-sm btn-eh-danger" onclick="deleteCategory('${c._id}')"><i class="bi bi-trash"></i></button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">${err.message}</div>`;
  }
}

window.deleteCategory = async (id) => {
  if (!confirm('Удалить категорию?')) return;
  try {
    await apiRequest(`/categories/${id}`, { method: 'DELETE' });
    showToast('Категория удалена');
    loadCategories();
  } catch (err) {
    showToast(err.message, 'error');
  }
};

async function loadAnalytics() {
  try {
    const [byCategory, topOrganizers, popular, byMonth] = await Promise.all([
      apiRequest('/dashboard/events-by-category'),
      apiRequest('/dashboard/top-organizers'),
      apiRequest('/dashboard/popular-events'),
      apiRequest('/dashboard/registrations-by-month'),
    ]);

    document.getElementById('chart-categories').innerHTML = byCategory.data.eventsByCategory.map((c) => `
      <div class="d-flex justify-content-between border-bottom py-2">
        <span>${c.categoryName}</span><strong>${c.count}</strong>
      </div>
    `).join('') || '<p class="text-secondary">Нет данных</p>';

    document.getElementById('top-organizers').innerHTML = topOrganizers.data.topOrganizers.map((o) => `
      <div class="d-flex justify-content-between border-bottom py-2">
        <span>${o.name}</span><strong>${o.avgRating.toFixed(1)} ★</strong>
      </div>
    `).join('') || '<p class="text-secondary">Пока нет оцененных мероприятий</p>';

    document.getElementById('popular-events').innerHTML = popular.data.popularEvents.map((e) => `
      <div class="d-flex justify-content-between border-bottom py-2">
        <span>${e.title}</span><strong>${e.registrationsCount} рег.</strong>
      </div>
    `).join('') || '<p class="text-secondary">Нет данных</p>';

    document.getElementById('registrations-by-month').innerHTML = byMonth.data.registrationsByMonth.map((m) => `
      <div class="d-flex justify-content-between border-bottom py-2">
        <span>${m.month}/${m.year}</span><strong>${m.count}</strong>
      </div>
    `).join('') || '<p class="text-secondary">Нет данных</p>';
  } catch (err) {
    console.error(err);
  }
}

function setupTabs() {
  const buttons = document.querySelectorAll('[data-tab]');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.add('d-none'));
      document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('d-none');

      if (btn.dataset.tab === 'users') loadUsers();
      if (btn.dataset.tab === 'categories') loadCategories();
      if (btn.dataset.tab === 'analytics') loadAnalytics();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  requireRole('admin');
  renderNavbar('admin');
  loadStats();
  loadUsers();
  setupTabs();

  document.getElementById('category-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/categories', {
        method: 'POST',
        body: {
          name: document.getElementById('cat-name').value,
          description: document.getElementById('cat-description').value,
        },
      });
      showToast('Категория добавлена');
      document.getElementById('category-form').reset();
      loadCategories();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});
