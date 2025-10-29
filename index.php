<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CRUD Calendar Application</title>
    
    <!-- Bootstrap 5 CSS -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css">
    
    <!-- FullCalendar CSS -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/fullcalendar/6.1.10/index.global.min.css">
    
    <!-- Font Awesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
    
    <!-- Custom CSS -->
    <link rel="stylesheet" href="/public/css/style.css">
</head>
<body>
    <div class="container-wrapper">
        <!-- Header -->
        <div class="header">
            <h1><i class="fas fa-calendar-alt"></i> Calendar</h1>
            <div class="header-actions">
                <button type="button" class="btn btn-add-event" data-bs-toggle="modal" data-bs-target="#eventModal">
                    <i class="fas fa-plus me-2"></i> Add Event
                </button>
            </div>
        </div>

        <!-- Calendar -->
        <div class="calendar-wrapper">
            <div id="calendar"></div>
        </div>
    </div>

    <!-- Event Modal -->
    <div class="modal fade" id="eventModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modalTitle"><i class="fas fa-plus-circle me-2"></i>Add New Event</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="eventForm">
                        <input type="hidden" id="eventId" value="">

                        <div class="mb-4">
                            <label for="eventTitle" class="form-label"><i class="fas fa-heading me-2"></i>Event Title</label>
                            <input type="text" class="form-control" id="eventTitle" placeholder="Enter event title" required>
                        </div>

                        <div class="mb-4">
                            <label for="eventDescription" class="form-label"><i class="fas fa-pen-fancy me-2"></i>Description</label>
                            <textarea class="form-control" id="eventDescription" rows="3" placeholder="Enter event description (optional)"></textarea>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-4">
                                <label for="eventStartDate" class="form-label"><i class="fas fa-calendar-check me-2"></i>Start Date & Time</label>
                                <input type="datetime-local" class="form-control" id="eventStartDate" required>
                            </div>
                            <div class="col-md-6 mb-4">
                                <label for="eventEndDate" class="form-label"><i class="fas fa-calendar-times me-2"></i>End Date & Time</label>
                                <input type="datetime-local" class="form-control" id="eventEndDate" required>
                            </div>
                        </div>

                        <div class="mb-4">
                            <label class="form-label"><i class="fas fa-palette me-2"></i>Event Color</label>
                            <div class="color-picker-group">
                                <div class="color-option selected" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);" data-color="#3788d8"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%);" data-color="#ef5350"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);" data-color="#66bb6a"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #ffa500 0%, #ffb347 100%);" data-color="#ffa726"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #ab47bc 0%, #e040fb 100%);" data-color="#ab47bc"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #00bcd4 0%, #29b6f6 100%);" data-color="#29b6f6"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #ec407a 0%, #f50057 100%);" data-color="#ec407a"></div>
                                <div class="color-option" style="background: linear-gradient(135deg, #8d6e63 0%, #6d4c41 100%);" data-color="#8d6e63"></div>
                            </div>
                            <input type="hidden" id="eventColor" value="#3788d8">
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-2"></i>Cancel
                    </button>
                    <button type="button" class="btn btn-primary" id="saveEventBtn">
                        <span class="spinner-border d-none" id="saveSpinner" role="status" aria-hidden="true"></span>
                        <i class="fas fa-save me-2"></i><span id="saveButtonText">Save Event</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Event Details Modal -->
    <div class="modal fade" id="eventDetailsModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title"><i class="fas fa-info-circle me-2"></i>Event Details</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <div class="event-popup-details">
                        <p><strong><i class="fas fa-heading me-2"></i>Title:</strong><br><span id="detailsTitle"></span></p>
                        <p><strong><i class="fas fa-pen-fancy me-2"></i>Description:</strong><br><span id="detailsDescription"></span></p>
                        <p><strong><i class="fas fa-calendar-check me-2"></i>Start:</strong><br><span id="detailsStart"></span></p>
                        <p><strong><i class="fas fa-calendar-times me-2"></i>End:</strong><br><span id="detailsEnd"></span></p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                        <i class="fas fa-times me-2"></i>Close
                    </button>
                    <button type="button" class="btn btn-warning" id="editEventBtn">
                        <i class="fas fa-edit me-2"></i>Edit
                    </button>
                    <button type="button" class="btn btn-danger" id="deleteEventBtn">
                        <i class="fas fa-trash-alt me-2"></i>Delete
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- jQuery -->
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>

    <!-- Bootstrap 5 JS -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/js/bootstrap.bundle.min.js"></script>

    <!-- FullCalendar JS -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/fullcalendar/6.1.10/index.global.min.js"></script>

    <!-- Calendar JS (jQuery version) -->
    <script src="/public/js/calendar.js"></script>
</body>
</html>