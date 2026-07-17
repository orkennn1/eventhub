// Единая точка обращения к REST API EventHub.
// Токен хранится в localStorage - это обычный многостраничный сайт (не Claude-артефакт),
// поэтому персистентность между перезагрузками страницы через localStorage уместна и нужна.
const API_BASE = '/api';

const Auth = {
  getToken() {
    return localStorage.getItem('eh_token');
  },
  setToken(token) {
    localStorage.setItem('eh_token', token);
  },
  clearToken() {
    localStorage.removeItem('eh_token');
    localStorage.removeItem('eh_user');
  },
  getUser() {
    const raw = localStorage.getItem('eh_user');
    return raw ? JSON.parse(raw) : null;
  },
  setUser(user) {
    localStorage.setItem('eh_user', JSON.stringify(user));
  },
  isLoggedIn() {
    return !!this.getToken();
  },
  logout() {
    this.clearToken();
    window.location.href = '/index.html';
  },
};

// Универсальная функция запроса к API.
// options.body может быть обычным объектом (JSON) или FormData (загрузка файла).
async function apiRequest(path, { method = 'GET', body, isFormData = false } = {}) {
  const headers = {};
  const token = Auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = { success: false, message: 'Некорректный ответ сервера' };
  }

  if (!res.ok) {
    const error = new Error(data.message || 'Ошибка запроса');
    error.status = res.status;
    error.errors = data.errors;
    throw error;
  }

  return data;
}

// Небольшой helper для показа тост-уведомлений (Bootstrap-независимый, чистый JS)
function showToast(message, type = 'success') {
  let container = document.querySelector('.eh-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'eh-toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'alert shadow-sm mb-2';
  toast.style.cssText = `
    min-width: 260px;
    border: none;
    border-radius: 10px;
    background: ${type === 'success' ? '#1F9D6B' : '#D64545'};
    color: #fff;
    font-weight: 500;
    animation: eh-fade-in 0.2s ease;
  `;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function requireAuth() {
  if (!Auth.isLoggedIn()) {
    window.location.href = '/login.html';
  }
}

function requireRole(...roles) {
  const user = Auth.getUser();
  if (!user || !roles.includes(user.role)) {
    window.location.href = '/index.html';
  }
}
