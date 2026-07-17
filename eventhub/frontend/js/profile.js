function roleBadgeClass(role) {
  return { admin: 'role-admin', organizer: 'role-organizer', user: 'role-user' }[role] || 'role-user';
}
function roleLabel(role) {
  return { admin: 'Администратор', organizer: 'Организатор', user: 'Участник' }[role] || role;
}

async function loadProfile() {
  const user = Auth.getUser();
  document.getElementById('profile-name').textContent = user.name;
  document.getElementById('profile-email').textContent = user.email;
  const roleBadge = document.getElementById('profile-role');
  roleBadge.textContent = roleLabel(user.role);
  roleBadge.classList.add(roleBadgeClass(user.role));
  document.getElementById('edit-name').value = user.name;
  document.getElementById('edit-email').value = user.email;
}

async function loadRegistrations() {
  const container = document.getElementById('tab-registrations');
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const { data } = await apiRequest('/users/registrations');
    if (data.registrations.length === 0) {
      container.innerHTML = '<div class="eh-empty"><i class="bi bi-calendar-x d-block mb-2"></i>Вы пока не зарегистрированы ни на одно мероприятие.</div>';
      return;
    }
    container.innerHTML = data.registrations.map((r) => `
      <div class="eh-panel mb-3 d-flex justify-content-between align-items-center">
        <div>
          <a href="/event-details.html?id=${r.event._id}" class="fw-semibold text-reset">${r.event.title}</a>
          <div class="text-secondary small"><i class="bi bi-calendar3"></i> ${formatDate(r.event.date)}</div>
        </div>
        <span class="badge bg-light text-dark border">${r.status}</span>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">${err.message}</div>`;
  }
}

async function loadFavorites() {
  const container = document.getElementById('tab-favorites');
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const { data } = await apiRequest('/users/favorites');
    if (data.favorites.length === 0) {
      container.innerHTML = '<div class="eh-empty"><i class="bi bi-heart d-block mb-2"></i>Список избранного пуст.</div>';
      return;
    }
    container.innerHTML = `<div class="row g-3">${data.favorites.map((event) => `
      <div class="col-md-6">
        <a href="/event-details.html?id=${event._id}" class="text-decoration-none text-reset">
          <div class="eh-panel">
            <div class="fw-semibold mb-1">${event.title}</div>
            <div class="text-secondary small"><i class="bi bi-calendar3"></i> ${formatDate(event.date)}</div>
          </div>
        </a>
      </div>
    `).join('')}</div>`;
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">${err.message}</div>`;
  }
}

async function loadNotifications() {
  const container = document.getElementById('tab-notifications');
  container.innerHTML = '<div class="text-center py-4"><div class="spinner-border"></div></div>';
  try {
    const { data } = await apiRequest('/notifications');
    if (data.notifications.length === 0) {
      container.innerHTML = '<div class="eh-empty"><i class="bi bi-bell d-block mb-2"></i>Уведомлений пока нет.</div>';
      return;
    }
    container.innerHTML = `
      <div class="d-flex justify-content-end mb-2">
        <button class="btn btn-sm btn-eh-outline" id="mark-all-read">Отметить всё прочитанным</button>
      </div>
      ${data.notifications.map((n) => `
        <div class="eh-panel mb-2 d-flex justify-content-between align-items-center ${n.isRead ? 'opacity-50' : ''}">
          <div>
            <div>${n.message}</div>
            <div class="text-secondary small">${new Date(n.createdAt).toLocaleString('ru-RU')}</div>
          </div>
        </div>
      `).join('')}
    `;
    document.getElementById('mark-all-read')?.addEventListener('click', async () => {
      await apiRequest('/notifications/read-all', { method: 'PUT' });
      loadNotifications();
    });
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">${err.message}</div>`;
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

      if (btn.dataset.tab === 'registrations') loadRegistrations();
      if (btn.dataset.tab === 'favorites') loadFavorites();
      if (btn.dataset.tab === 'notifications') loadNotifications();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  renderNavbar('profile');
  loadProfile();
  loadRegistrations();
  setupTabs();

  document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const { data } = await apiRequest('/users/profile', {
        method: 'PUT',
        body: {
          name: document.getElementById('edit-name').value,
          email: document.getElementById('edit-email').value,
        },
      });
      Auth.setUser(data.user);
      showToast('Профиль обновлён');
      loadProfile();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
});
