function getEventIdFromUrl() {
  return new URLSearchParams(window.location.search).get('id');
}

function starsHTML(rating) {
  const full = Math.round(rating);
  let html = '';
  for (let i = 1; i <= 5; i += 1) {
    html += `<i class="bi ${i <= full ? 'bi-star-fill' : 'bi-star'}" style="color:#E8A33D"></i>`;
  }
  return html;
}

async function loadEvent() {
  const container = document.getElementById('event-container');
  const eventId = getEventIdFromUrl();

  if (!eventId) {
    container.innerHTML = `<div class="eh-empty">Мероприятие не указано.</div>`;
    return;
  }

  try {
    const { data } = await apiRequest(`/events/${eventId}`);
    const event = data.event;
    const user = Auth.getUser();

    const reviewsRes = await apiRequest(`/events/${eventId}/reviews`);
    const reviews = reviewsRes.data.reviews;

    const isFavorite = user && (Auth.getUser()?.favorites || []).includes(eventId);
    const seatsClass = event.freeSeats === 0 ? 'text-danger' : 'text-success';

    let actionBlock = '';
    if (!user) {
      actionBlock = `<a href="/login.html" class="btn btn-eh-primary w-100">Войти, чтобы зарегистрироваться</a>`;
    } else if (user.role === 'user') {
      actionBlock = `
        <button id="register-btn" class="btn btn-eh-primary w-100 mb-2">
          ${event.freeSeats === 0 ? 'Мест нет' : 'Зарегистрироваться'}
        </button>
        <button id="cancel-btn" class="btn btn-eh-outline w-100 mb-2">Отменить регистрацию</button>
        <button id="favorite-btn" class="btn btn-eh-outline w-100">
          <i class="bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}"></i>
          ${isFavorite ? 'В избранном' : 'В избранное'}
        </button>
      `;
    }

    container.innerHTML = `
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="eh-panel mb-4">
            <span class="eh-badge role-organizer mb-2">${event.category?.name || ''}</span>
            <h1 class="display-font h2">${event.title}</h1>
            <div class="d-flex flex-wrap gap-3 text-secondary mb-3">
              <span><i class="bi bi-calendar3"></i> ${formatDate(event.date)}, ${event.time}</span>
              <span><i class="bi bi-geo-alt"></i> ${event.location.city}, ${event.location.address}</span>
              <span><i class="bi bi-person"></i> Организатор: ${event.organizer?.name || '—'}</span>
            </div>
            <div class="d-flex align-items-center gap-2 mb-3">
              ${starsHTML(event.ratingAverage)}
              <span class="text-secondary small">${event.ratingAverage.toFixed(1)} (${event.ratingCount} отзывов)</span>
            </div>
            <p style="white-space: pre-line;">${event.description}</p>
            ${event.tags?.length ? `<div class="mt-3">${event.tags.map((t) => `<span class="badge bg-light text-dark border me-1">#${t}</span>`).join('')}</div>` : ''}
          </div>

          <div class="eh-panel">
            <h3 class="display-font h5 mb-3">Отзывы</h3>
            <div id="reviews-list">
              ${reviews.length === 0 ? '<p class="text-secondary">Пока нет отзывов.</p>' : reviews.map((r) => `
                <div class="border-bottom pb-3 mb-3">
                  <div class="d-flex justify-content-between">
                    <strong>${r.user?.name || 'Пользователь'}</strong>
                    <span>${starsHTML(r.rating)}</span>
                  </div>
                  <p class="mb-0 text-secondary">${r.comment || ''}</p>
                </div>
              `).join('')}
            </div>

            ${user && user.role === 'user' ? `
              <form id="review-form" class="mt-3">
                <label class="form-label">Оставить отзыв</label>
                <select class="form-select mb-2" id="review-rating">
                  <option value="5">5 — отлично</option>
                  <option value="4">4 — хорошо</option>
                  <option value="3">3 — нормально</option>
                  <option value="2">2 — плохо</option>
                  <option value="1">1 — ужасно</option>
                </select>
                <textarea class="form-control mb-2" id="review-comment" placeholder="Ваш комментарий (необязательно)"></textarea>
                <button class="btn btn-eh-primary">Отправить отзыв</button>
              </form>
            ` : ''}
          </div>
        </div>

        <div class="col-lg-4">
          <div class="eh-panel">
            <div class="ticket-price h3 display-font mb-1">${event.price > 0 ? event.price + ' ₸' : 'Бесплатно'}</div>
            <p class="${seatsClass} fw-semibold mb-3">${event.freeSeats} из ${event.maxSeats} мест свободно</p>
            ${actionBlock}
          </div>
        </div>
      </div>
    `;

    attachActionHandlers(eventId);
  } catch (err) {
    container.innerHTML = `<div class="eh-empty">Не удалось загрузить мероприятие: ${err.message}</div>`;
  }
}

function attachActionHandlers(eventId) {
  const registerBtn = document.getElementById('register-btn');
  const cancelBtn = document.getElementById('cancel-btn');
  const favoriteBtn = document.getElementById('favorite-btn');
  const reviewForm = document.getElementById('review-form');

  if (registerBtn) {
    registerBtn.addEventListener('click', async () => {
      try {
        await apiRequest(`/events/${eventId}/register`, { method: 'POST' });
        showToast('Вы зарегистрированы на мероприятие');
        loadEvent();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', async () => {
      try {
        await apiRequest(`/events/${eventId}/register`, { method: 'DELETE' });
        showToast('Регистрация отменена');
        loadEvent();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  if (favoriteBtn) {
    favoriteBtn.addEventListener('click', async () => {
      try {
        const user = Auth.getUser();
        const isFav = (user.favorites || []).includes(eventId);
        if (isFav) {
          await apiRequest(`/users/favorites/${eventId}`, { method: 'DELETE' });
          user.favorites = user.favorites.filter((id) => id !== eventId);
        } else {
          await apiRequest(`/users/favorites/${eventId}`, { method: 'POST' });
          user.favorites = [...(user.favorites || []), eventId];
        }
        Auth.setUser(user);
        loadEvent();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rating = Number(document.getElementById('review-rating').value);
      const comment = document.getElementById('review-comment').value;
      try {
        await apiRequest(`/events/${eventId}/reviews`, { method: 'POST', body: { rating, comment } });
        showToast('Отзыв добавлен');
        loadEvent();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('events');
  loadEvent();
});
