/**
 * Calendar App - Vanilla JavaScript Version (Optimized)
 * Fixed: Date conversion issue, API paths
 */

let calendar, selectedColor = '#3788d8', currentEventId = null;
let eventModal, detailsModal;

document.addEventListener('DOMContentLoaded', () => {
    initializeModals();
    initializeCalendar();
    attachEventListeners();
});

/**
 * Initialize Bootstrap modals
 */
function initializeModals() {
    eventModal = new bootstrap.Modal(document.getElementById('eventModal'));
    detailsModal = new bootstrap.Modal(document.getElementById('eventDetailsModal'));
}

/**
 * Initialize FullCalendar
 */
function initializeCalendar() {
    calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
        },
        height: 'auto',
        events: (info, success, fail) => fetchEvents(info.start, info.end, success, fail),
        eventClick: handleEventClick,
        dateClick: handleDateClick,
        editable: true,
        eventDrop: info => updateEventDates(info.event.id, info.event.start, info.event.end),
        eventResize: info => updateEventDates(info.event.id, info.event.start, info.event.end)
    });
    calendar.render();
}

/**
 * Fetch events from API
 */
function fetchEvents(start, end, success, fail) {
    fetch(`./functions/api.php?action=get_events&start=${start.toISOString().split('T')[0]}&end=${end.toISOString().split('T')[0]}`)
        .then(r => r.json())
        .then(d => d.success ? success(d.data) : fail(d.message))
        .catch(() => fail('Error fetching events'));
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
    document.getElementById('saveEventBtn').addEventListener('click', saveEvent);
    document.getElementById('editEventBtn').addEventListener('click', editEvent);
    document.getElementById('deleteEventBtn').addEventListener('click', deleteEvent);

    document.querySelectorAll('.color-option').forEach(opt => {
        opt.addEventListener('click', function() {
            document.querySelectorAll('.color-option').forEach(el => el.classList.remove('selected'));
            this.classList.add('selected');
            selectedColor = this.dataset.color;
            document.getElementById('eventColor').value = selectedColor;
        });
    });

    document.getElementById('eventModal').addEventListener('show.bs.modal', () => detailsModal.hide());
}

/**
 * Handle event click
 */
function handleEventClick(info) {
    currentEventId = info.event.id;
    fetch(`./functions/api.php?action=get_event&id=${currentEventId}`)
        .then(r => r.json())
        .then(res => {
            if (res.success) {
                const e = res.data;
                document.getElementById('detailsTitle').textContent = e.title;
                document.getElementById('detailsDescription').textContent = e.description || 'No description';
                document.getElementById('detailsStart').textContent = formatDateTime(e.start_date);
                document.getElementById('detailsEnd').textContent = formatDateTime(e.end_date);
                detailsModal.show();
            }
        })
        .catch(() => showNotification('Error loading event details', 'danger'));
}

/**
 * Handle date click for new event
 */
function handleDateClick(info) {
    resetForm();
    const now = new Date();
    const startDate = new Date(info.date);
    startDate.setHours(now.getHours(), now.getMinutes(), 0);
    const endDate = new Date(startDate.getTime() + 3600000);
    
    document.getElementById('eventStartDate').value = formatDateTimeLocal(startDate);
    document.getElementById('eventEndDate').value = formatDateTimeLocal(endDate);
    eventModal.show();
}

/**
 * Update event dates via API
 */
function updateEventDates(eventId, start, end) {
    fetch(`./functions/api.php?action=get_event&id=${eventId}`)
        .then(r => r.json())
        .then(res => {
            if (res.success) {
                const e = res.data;
                return fetch(`./functions/api.php?action=update_event&id=${eventId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        title: e.title,
                        description: e.description,
                        start_date: formatForDB(start),
                        end_date: formatForDB(end),
                        color: e.color
                    })
                });
            }
        })
        .then(r => r.json())
        .then(res => {
            if (res.success) {
                showNotification('Event updated!', 'success');
            } else {
                showNotification('Error: ' + res.message, 'danger');
            }
            calendar.refetchEvents();
        })
        .catch(() => {
            showNotification('Error updating event', 'danger');
            calendar.refetchEvents();
        });
}

/**
 * Save event (create or update)
 */
function saveEvent() {
    const eventId = document.getElementById('eventId').value;
    const title = document.getElementById('eventTitle').value.trim();
    const description = document.getElementById('eventDescription').value.trim();
    const startDate = document.getElementById('eventStartDate').value;
    const endDate = document.getElementById('eventEndDate').value;
    const color = document.getElementById('eventColor').value;

    if (!title) {
        showNotification('Event title is required', 'warning');
        return;
    }
    if (!startDate || !endDate) {
        showNotification('Start and end dates are required', 'warning');
        return;
    }
    if (new Date(endDate) <= new Date(startDate)) {
        showNotification('End date must be after start date', 'warning');
        return;
    }

    const payload = {
        title: title,
        description: description,
        start_date: formatForDB(new Date(startDate)),
        end_date: formatForDB(new Date(endDate)),
        color: color
    };

    const action = eventId ? 'update_event' : 'create_event';
    const url = `./functions/api.php?action=${action}${eventId ? '&id=' + eventId : ''}`;

    showSaveSpinner(true);

    fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(r => r.json())
    .then(res => {
        showSaveSpinner(false);
        if (res.success) {
            showNotification(eventId ? 'Event updated!' : 'Event created!', 'success');
            eventModal.hide();
            calendar.refetchEvents();
        } else {
            showNotification('Error: ' + res.message, 'danger');
        }
    })
    .catch(() => {
        showSaveSpinner(false);
        showNotification('Error saving event', 'danger');
    });
}

/**
 * Edit event
 */
function editEvent() {
    fetch(`./functions/api.php?action=get_event&id=${currentEventId}`)
        .then(r => r.json())
        .then(res => {
            if (res.success) {
                const e = res.data;
                document.getElementById('eventId').value = e.id;
                document.getElementById('eventTitle').value = e.title;
                document.getElementById('eventDescription').value = e.description;
                document.getElementById('eventStartDate').value = formatDateTimeLocal(new Date(e.start_date));
                document.getElementById('eventEndDate').value = formatDateTimeLocal(new Date(e.end_date));
                document.getElementById('eventColor').value = e.color;
                selectedColor = e.color;
                
                document.querySelectorAll('.color-option').forEach(el => {
                    el.classList.toggle('selected', el.dataset.color === e.color);
                });
                
                document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit me-2"></i>Edit Event';
                detailsModal.hide();
                eventModal.show();
            }
        });
}

/**
 * Delete event
 */
function deleteEvent() {
    if (!confirm('Delete this event?')) return;
    
    fetch(`./functions/api.php?action=delete_event&id=${currentEventId}`)
        .then(r => r.json())
        .then(res => {
            if (res.success) {
                showNotification('Event deleted!', 'success');
                detailsModal.hide();
                calendar.refetchEvents();
            } else {
                showNotification('Error: ' + res.message, 'danger');
            }
        })
        .catch(() => showNotification('Error deleting event', 'danger'));
}

/**
 * Reset form to initial state
 */
function resetForm() {
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('eventColor').value = '#3788d8';
    selectedColor = '#3788d8';
    
    const colorOptions = document.querySelectorAll('.color-option');
    colorOptions.forEach((el, i) => el.classList.toggle('selected', i === 0));
    
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus-circle me-2"></i>Add New Event';

    const now = new Date();
    const later = new Date(now.getTime() + 3600000);
    
    document.getElementById('eventStartDate').value = formatDateTimeLocal(now);
    document.getElementById('eventEndDate').value = formatDateTimeLocal(later);
}

/**
 * Format date/time for display
 */
function formatDateTime(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
}

/**
 * Format date for datetime-local input (with T)
 */
function formatDateTimeLocal(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d}T${h}:${min}`;
}

/**
 * Format date for database (YYYY-MM-DD HH:MM:SS)
 * FIX: Properly converts datetime-local to database format
 */
function formatForDB(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}:${s}`;
}

/**
 * Show notification alert
 */
function showNotification(message, type = 'info') {
    const div = document.createElement('div');
    div.className = `alert alert-${type} alert-dismissible fade show`;
    div.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 5000);
}

/**
 * Show/hide save spinner
 */
function showSaveSpinner(show) {
    const spinner = document.getElementById('saveSpinner');
    const btn = document.getElementById('saveEventBtn');
    show ? spinner.classList.remove('d-none') : spinner.classList.add('d-none');
    btn.disabled = show;
}