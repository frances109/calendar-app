<?php
/**
 * API Handler for AJAX requests
 * Location: backend/api.php
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';
require_once 'Event.php';

$event = new Event($pdo);
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

try {
    switch ($action) {
        case 'get_events':
            handleGetEvents($event);
            break;

        case 'get_event':
            handleGetEvent($event);
            break;

        case 'create_event':
            handleCreateEvent($event);
            break;

        case 'update_event':
            handleUpdateEvent($event);
            break;

        case 'delete_event':
            handleDeleteEvent($event);
            break;

        default:
            sendResponse(false, 'Invalid action');
    }
} catch (Exception $e) {
    sendResponse(false, 'Error: ' . $e->getMessage());
}

/**
 * Get all events or events by date range
 */
function handleGetEvents($event) {
    $start = isset($_GET['start']) ? $_GET['start'] : null;
    $end = isset($_GET['end']) ? $_GET['end'] : null;

    $events = ($start && $end) ? $event->getByDateRange($start, $end) : $event->getAll();

    $formatted = array_map(function($e) {
        return Event::formatForCalendar($e);
    }, $events);

    sendResponse(true, 'Events retrieved successfully', $formatted);
}

/**
 * Get single event
 */
function handleGetEvent($event) {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;

    if (!$id) sendResponse(false, 'Event ID is required');

    $eventData = $event->getById($id);

    if (!$eventData) sendResponse(false, 'Event not found');

    sendResponse(true, 'Event retrieved successfully', $eventData);
}

/**
 * Create new event
 */
function handleCreateEvent($event) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendResponse(false, 'Invalid request method');
    }

    $data = json_decode(file_get_contents('php://input'), true);

    // Validation
    if (empty($data['title'])) {
        sendResponse(false, 'Event title is required');
    }
    if (empty($data['start_date']) || empty($data['end_date'])) {
        sendResponse(false, 'Event dates are required');
    }

    // Ensure end_date is after start_date
    if (strtotime($data['end_date']) <= strtotime($data['start_date'])) {
        sendResponse(false, 'End date must be after start date');
    }

    $id = $event->create([
        'title' => $data['title'],
        'description' => $data['description'] ?? '',
        'start_date' => $data['start_date'],
        'end_date' => $data['end_date'],
        'color' => $data['color'] ?? '#3788d8'
    ]);

    sendResponse(true, 'Event created successfully', ['id' => $id]);
}

/**
 * Update event
 */
function handleUpdateEvent($event) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendResponse(false, 'Invalid request method');
    }

    $data = json_decode(file_get_contents('php://input'), true);

    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;

    if (!$id) {
        sendResponse(false, 'Event ID is required');
    }

    // Validation
    if (empty($data['title'])) {
        sendResponse(false, 'Event title is required');
    }
    if (empty($data['start_date']) || empty($data['end_date'])) {
        sendResponse(false, 'Event dates are required');
    }

    if (strtotime($data['end_date']) <= strtotime($data['start_date'])) {
        sendResponse(false, 'End date must be after start date');
    }

    $success = $event->update($id, [
        'title' => $data['title'],
        'description' => $data['description'] ?? '',
        'start_date' => $data['start_date'],
        'end_date' => $data['end_date'],
        'color' => $data['color'] ?? '#3788d8'
    ]);

    if (!$success) sendResponse(false, 'Event not found or update failed');

    sendResponse(true, 'Event updated successfully');
}

/**
 * Delete event
 */
function handleDeleteEvent($event) {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;

    if (!$id) sendResponse(false, 'Event ID is required');

    $success = $event->delete($id);

    if (!$success) sendResponse(false, 'Event not found or deletion failed');

    sendResponse(true, 'Event deleted successfully');
}