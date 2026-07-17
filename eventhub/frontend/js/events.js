// Логика главной страницы: загрузка категорий, фильтрация, рендер карточек-билетов.
let currentPage = 1;

function ticketCardHTML(event) {
  const user = Auth.getUser();
  const isFavorite = user && user.favorites && user.favorites.includes(event._id);
  const seatsClass = event.freeSeats <= event.maxSeats * 0.15 ? 'low' : '';
  const imageBlock = event.image
    ? `<img src="${event.image}" alt="${event.title}">`
    : `<i class="bi bi-calendar-event" style="font-size:2.2rem;"></i>`;

  return `
    <div class="col-md-6 col-lg-4">
      <a href="/event-details.html?id=${event._id}" class="text-decoration-none text-reset">
        <div class="eh-ticket">
          <div class="ticket-image">
            ${imageBlock}
            <span class="ticket-category">${event.category?.name || 'Событие'}</span>
          </div>
          <div class="ticket-perforation"></div>
          <div class="ticket-body">
            <div class="ticket-title">${event.title}</div>
            <div class="ticket-meta"><i class="bi bi-calendar3"></i> ${formatDate(event.date)} в ${event.time}</div>
            <div class="ticket-meta"><i class="bi bi-geo-alt"></i> ${event.location?.city || ''}</div>
            <div class="ticket-footer">
              <span class="ticket-price">${event.price > 0 ? event.price + ' ₸' : 'Бесплатно'}</span>
              <span class="ticket-seats ${seatsClass}">${event.freeSeats} мест свободно</span>
            </div>
          </div>
        </div>
      </a>
    </div>
  `;
}

async function loadCategories() {
  try {
    const { data } = await apiRequest('/categories');
    const select = document.getElementById('f-category');
    data.categories.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat._id;
      opt.textContent = cat.name;
      select.appendChild(opt);
    });
  } catch (err) {
    console.error(err);
  }
}

async function loadEvents(page = 1) {
  const grid = document.getElementById('events-grid');
  grid.innerHTML = `<div class="col-12 text-center py-5"><div class="spinner-border" role="status"></div></div>`;

  const search = document.getElementById('f-search').value.trim();
  const category = document.getElementById('f-category').value;
  const city = document.getElementById('f-city').value.trim();
  const sort = document.getElementById('f-sort').value;

  const params = new URLSearchParams({ page, limit: 9, sort });
  if (search) params.set('search', search);
  if (category) params.set('category', category);
  if (city) params.set('city', city);

  try {
    const { data, meta } = await apiRequest(`/events?${params.toString()}`);

    if (data.events.length === 0) {
      grid.innerHTML = `
        <div class="col-12 eh-empty">
          <i class="bi bi-calendar-x d-block mb-2"></i>
          Мероприятия не найдены. Попробуйте изменить параметры поиска.
        </div>`;
      document.getElementById('pagination').innerHTML = '';
      return;
    }

    grid.innerHTML = data.events.map(ticketCardHTML).join('');
    renderPagination(meta);
  } catch (err) {
    grid.innerHTML = `<div class="col-12 eh-empty">Не удалось загрузить мероприятия: ${err.message}</div>`;
  }
}

function renderPagination(meta) {
  const pagination = document.getElementById('pagination');
  pagination.innerHTML = '';
  if (!meta || meta.pages <= 1) return;

  for (let i = 1; i <= meta.pages; i += 1) {
    const li = document.createElement('li');
    li.className = `page-item ${i === meta.page ? 'active' : ''}`;
    li.innerHTML = `<button class="page-link">${i}</button>`;
    li.addEventListener('click', () => {
      currentPage = i;
      loadEvents(i);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    pagination.appendChild(li);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('events');
  loadCategories();
  loadEvents();

  document.getElementById('filter-form').addEventListener('submit', (e) => {
    e.preventDefault();
    currentPage = 1;
    loadEvents(1);
  });

  document.getElementById('f-sort').addEventListener('change', () => loadEvents(currentPage));
});
