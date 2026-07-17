// Рендерит навбар в зависимости от того, авторизован ли пользователь и какая у него роль.
// Вызывается на каждой странице из контейнера <div id="navbar-root"></div>
function renderNavbar(activePage = '') {
  const root = document.getElementById('navbar-root');
  if (!root) return;

  const user = Auth.getUser();
  const isLoggedIn = Auth.isLoggedIn();

  let rightSection = '';

  if (!isLoggedIn) {
    rightSection = `
      <a class="nav-link" href="/login.html">Войти</a>
      <a class="btn-eh-accent btn ms-2" href="/register.html">Регистрация</a>
    `;
  } else {
    let dashboardLink = '';
    if (user.role === 'organizer') {
      dashboardLink = `<a class="nav-link ${activePage === 'organizer' ? 'active' : ''}" href="/organizer.html">Мои мероприятия</a>`;
    }
    if (user.role === 'admin') {
      dashboardLink = `<a class="nav-link ${activePage === 'admin' ? 'active' : ''}" href="/admin.html">Админ-панель</a>`;
    }

    rightSection = `
      ${dashboardLink}
      <a class="nav-link ${activePage === 'profile' ? 'active' : ''}" href="/profile.html">
        ${user.name.split(' ')[0]}
      </a>
      <button class="btn-eh-outline btn ms-2" id="logout-btn">Выйти</button>
    `;
  }

  root.innerHTML = `
    <nav class="eh-navbar">
      <div class="container d-flex align-items-center justify-content-between">
        <a class="brand" href="/index.html">Event<span>Hub</span></a>
        <div class="d-flex align-items-center gap-3">
          <a class="nav-link ${activePage === 'events' ? 'active' : ''}" href="/index.html">Мероприятия</a>
          ${rightSection}
        </div>
      </div>
    </nav>
  `;

  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => Auth.logout());
}
