/**
 * Calendar App - jQuery Version (Optimized)
 * Fixed: Date conversion issue, API paths
 */

let calendar, selectedColor = '#3788d8', currentEventId = null;
let eventModal, detailsModal;

$(document).ready(() => {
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
    $.ajax({
        url: './functions/api.php',
        data: {
            action: 'get_events',
            start: start.toISOString().split('T')[0],
            end: end.toISOString().split('T')[0]
        },
        success: res => res.success ? success(res.data) : fail(res.message),
        error: () => fail('Error fetching events')
    });
}

/**
 * Attach event listeners
 */
function attachEventListeners() {
    $(document).on('click', '#saveEventBtn', saveEvent);
    $(document).on('click', '#editEventBtn', editEvent);
    $(document).on('click', '#deleteEventBtn', deleteEvent);
    $(document).on('click', '.btn-add-event', resetForm);

    $(document).on('click', '.color-option', function() {
        $('.color-option').removeClass('selected');
        $(this).addClass('selected');
        selectedColor = $(this).data('color');
        $('#eventColor').val(selectedColor);
    });
    $('#eventModal').on('show.bs.modal', () => detailsModal.hide());
}

/**
 * Handle event click
 */
function handleEventClick(info) {
    currentEventId = info.event.id;
    $.ajax({
        url: './functions/api.php',
        data: { action: 'get_event', id: currentEventId },
        success: res => {
            if (res.success) {
                const e = res.data;
                $('#detailsTitle').text(e.title);
                $('#detailsDescription').text(e.description || 'No description');
                $('#detailsStart').text(formatDateTime(e.start_date));
                $('#detailsEnd').text(formatDateTime(e.end_date));
                detailsModal.show();
            }
        },
        error: () => showNotification('Error loading event details', 'danger')
    });
}

/**
 * Handle date click for new event
 */
function handleDateClick(info) {
    resetForm();
    const now = new Date();
    const startDate = new Date(info.date);
    startDate.setHours(now.getHours(), now.getMinutes(), 0);
    const endDate = new Date(startDate.getTime() + 3600000); // +1 hour
    
    $('#eventStartDate').val(formatDateTimeLocal(startDate));
    $('#eventEndDate').val(formatDateTimeLocal(endDate));
    eventModal.show();
}

/**
 * Update event dates via API
 */
function updateEventDates(eventId, start, end) {
    $.ajax({
        url: './functions/api.php',
        data: { action: 'get_event', id: eventId },
        success: res => {
            if (res.success) {
                const e = res.data;
                $.ajax({
                    url: './functions/api.php?action=update_event&id=' + eventId,
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify({
                        title: e.title,
                        description: e.description,
                        start_date: formatForDB(start),
                        end_date: formatForDB(end),
                        color: e.color
                    }),
                    success: res => {
                        if (res.success) {
                            showNotification('Event updated!', 'success');
                        } else {
                            showNotification('Error: ' + res.message, 'danger');
                        }
                        calendar.refetchEvents();
                    },
                    error: () => {
                        showNotification('Error updating event', 'danger');
                        calendar.refetchEvents();
                    }
                });
            }
        }
    });
}

/**
 * Save event (create or update)
 */
function saveEvent() {
    const eventId = $('#eventId').val();
    const title = $.trim($('#eventTitle').val());
    const description = $.trim($('#eventDescription').val());
    const startDate = $('#eventStartDate').val();
    const endDate = $('#eventEndDate').val();
    const color = $('#eventColor').val();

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
    const url = './functions/api.php?action=' + action + (eventId ? '&id=' + eventId : '');

    showSaveSpinner(true);

    $.ajax({
        url: url,
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(payload),
        success: res => {
            showSaveSpinner(false);
            if (res.success) {
                showNotification(eventId ? 'Event updated!' : 'Event created!', 'success');
                eventModal.hide();
                calendar.refetchEvents();
            } else {
                showNotification('Error: ' + res.message, 'danger');
            }
        },
        error: () => {
            showSaveSpinner(false);
            showNotification('Error saving event', 'danger');
        }
    });
}

/**
 * Edit event
 */
function editEvent() {
    $.ajax({
        url: './functions/api.php',
        data: { action: 'get_event', id: currentEventId },
        success: res => {
            if (res.success) {
                const e = res.data;
                $('#eventId').val(e.id);
                $('#eventTitle').val(e.title);
                $('#eventDescription').val(e.description);
                $('#eventStartDate').val(formatDateTimeLocal(new Date(e.start_date)));
                $('#eventEndDate').val(formatDateTimeLocal(new Date(e.end_date)));
                $('#eventColor').val(e.color);
                selectedColor = e.color;
                
                $('.color-option').removeClass('selected');
                $(`.color-option[data-color="${e.color}"]`).addClass('selected');
                
                $('#modalTitle').html('<i class="fas fa-edit me-2"></i>Edit Event');
                detailsModal.hide();
                eventModal.show();
            }
        }
    });
}

/**
 * Delete event
 */
function deleteEvent() {
    if (!confirm('Delete this event?')) return;
    
    $.ajax({
        url: './functions/api.php',
        data: { action: 'delete_event', id: currentEventId },
        success: res => {
            if (res.success) {
                showNotification('Event deleted!', 'success');
                detailsModal.hide();
                calendar.refetchEvents();
            } else {
                showNotification('Error: ' + res.message, 'danger');
            }
        },
        error: () => showNotification('Error deleting event', 'danger')
    });
}

/**
 * Reset form to initial state
 */
function resetForm() {
    $('#eventForm')[0].reset();
    $('#eventId').val('');
    $('#eventColor').val('#3788d8');
    selectedColor = '#3788d8';
    
    $('.color-option').eq(0).addClass('selected').siblings().removeClass('selected');
    $('#modalTitle').html('<i class="fas fa-plus-circle me-2"></i>Add New Event');

    const now = new Date();
    const later = new Date(now.getTime() + 3600000);
    
    $('#eventStartDate').val(formatDateTimeLocal(now));
    $('#eventEndDate').val(formatDateTimeLocal(later));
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
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Format date for database (YYYY-MM-DD HH:MM:SS)
 * FIX: Properly converts datetime-local to database format
 */
function formatForDB(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Show notification alert
 */
function showNotification(message, type = 'info') {
    $('body').append(`
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `);
    setTimeout(() => $('.alert').first().remove(), 5000);
}

/**
 * Show/hide save spinner
 */
function showSaveSpinner(show) {
    $('#saveSpinner').toggleClass('d-none', !show);
    $('#saveEventBtn').prop('disabled', show);
}