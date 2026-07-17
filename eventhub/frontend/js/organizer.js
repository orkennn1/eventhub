let categoriesCache = [];

async function loadCategoriesIntoSelect() {
  const { data } = await apiRequest('/categories');
  categoriesCache = data.categories;
  const select = document.getElementById('ev-category');
  select.innerHTML = data.categories.map((c) => `<option value="${c._id}">${c.name}</option>`).join('');
}

function eventCardHTML(event) {
  return `
    <div class="col-md-6">
      <div class="eh-panel">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <span class="badge bg-light text-dark border mb-2">${event.status}</span>
            <h5 class="display-font h6 mb-1">${event.title}</h5>
            <div class="text-secondary small mb-2"><i class="bi bi-calendar3"></i> ${formatDate(event.date)}</div>
            <div class="text-secondary small">${event.freeSeats}/${event.maxSeats} мест свободно</div>
          </div>
        </div>
        <div class="d-flex gap-2 mt-3">
          <button class="btn btn-sm btn-eh-outline" onclick="viewParticipants('${event._id}')">Участники</button>
          <button class="btn btn-sm btn-eh-outline" onclick="editEvent('${event._id}')">Редактировать</button>
          <button class="btn btn-sm btn-eh-danger" onclick="removeEvent('${event._id}')">Удалить</button>
        </div>
      </div>
    </div>
  `;
}

async function loadMyEvents() {
  const container = document.getElementById('events-list');
  container.innerHTML = '<div class="text-center py-4 col-12"><div class="spinner-border"></div></div>';
  try {
    const { data } = await apiRequest('/events/organizer/my');
    if (data.events.length === 0) {
      container.innerHTML = '<div class="eh-empty col-12"><i class="bi bi-calendar-plus d-block mb-2"></i>У вас пока нет мероприятий.</div>';
      return;
    }
    container.innerHTML = data.events.map(eventCardHTML).join('');
    window.__myEvents = data.events;
  } catch (err) {
    container.innerHTML = `<div class="eh-empty col-12">${err.message}</div>`;
  }
}

function resetForm() {
  document.getElementById('event-form').reset();
  document.getElementById('event-id').value = '';
  document.getElementById('event-modal-title').textContent = 'Новое мероприятие';
}

window.editEvent = (id) => {
  const event = window.__myEvents.find((e) => e._id === id);
  if (!event) return;

  document.getElementById('event-id').value = event._id;
  document.getElementById('event-modal-title').textContent = 'Редактировать мероприятие';
  document.getElementById('ev-title').value = event.title;
  document.getElementById('ev-category').value = event.category._id;
  document.getElementById('ev-description').value = event.description;
  document.getElementById('ev-date').value = event.date.slice(0, 10);
  document.getElementById('ev-time').value = event.time;
  document.getElementById('ev-price').value = event.price;
  document.getElementById('ev-city').value = event.location.city;
  document.getElementById('ev-address').value = event.location.address;
  document.getElementById('ev-maxseats').value = event.maxSeats;
  document.getElementById('ev-tags').value = (event.tags || []).join(', ');

  new bootstrap.Modal(document.getElementById('event-modal')).show();
};

window.removeEvent = async (id) => {
  if (!confirm('Удалить это мероприятие безвозвратно?')) return;
  try {
    await apiRequest(`/events/${id}`, { method: 'DELETE' });
    showToast('Мероприятие удалено');
    loadMyEvents();
  } catch (err) {
    showToast(err.message, 'error');
  }
};

window.viewParticipants = async (id) => {
  const modal = new bootstrap.Modal(document.getElementById('participants-modal'));
  const list = document.getElementById('participants-list');
  list.innerHTML = '<div class="text-center"><div class="spinner-border"></div></div>';
  modal.show();

  try {
    const { data } = await apiRequest(`/events/${id}/participants`);
    if (data.registrations.length === 0) {
      list.innerHTML = '<p class="text-secondary text-center mb-0">Пока нет участников.</p>';
      return;
    }
    list.innerHTML = data.registrations.map((r) => `
      <div class="d-flex justify-content-between border-bottom py-2">
        <span>${r.user.name}</span>
        <span class="text-secondary small">${r.user.email}</span>
      </div>
    `).join('');
  } catch (err) {
    list.innerHTML = `<p class="text-danger">${err.message}</p>`;
  }
};

async function saveEvent() {
  const id = document.getElementById('event-id').value;
  const formData = new FormData();
  formData.append('title', document.getElementById('ev-title').value);
  formData.append('category', document.getElementById('ev-category').value);
  formData.append('description', document.getElementById('ev-description').value);
  formData.append('date', document.getElementById('ev-date').value);
  formData.append('time', document.getElementById('ev-time').value);
  formData.append('price', document.getElementById('ev-price').value || 0);
  formData.append('location', JSON.stringify({
    city: document.getElementById('ev-city').value,
    address: document.getElementById('ev-address').value,
  }));
  formData.append('maxSeats', document.getElementById('ev-maxseats').value);

  const tags = document.getElementById('ev-tags').value
    .split(',').map((t) => t.trim()).filter(Boolean);
  formData.append('tags', JSON.stringify(tags));

  const imageFile = document.getElementById('ev-image').files[0];
  if (imageFile) formData.append('image', imageFile);

  try {
    if (id) {
      await apiRequest(`/events/${id}`, { method: 'PUT', body: formData, isFormData: true });
      showToast('Мероприятие обновлено');
    } else {
      await apiRequest('/events', { method: 'POST', body: formData, isFormData: true });
      showToast('Мероприятие создано');
    }
    bootstrap.Modal.getInstance(document.getElementById('event-modal')).hide();
    resetForm();
    loadMyEvents();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  requireRole('organizer', 'admin');
  renderNavbar('organizer');
  loadCategoriesIntoSelect();
  loadMyEvents();

  document.getElementById('new-event-btn').addEventListener('click', resetForm);
  document.getElementById('save-event-btn').addEventListener('click', saveEvent);
});
