# CRUD Calendar Application - Setup Guide

A fully functional calendar application built with Vanilla PHP, MySQL, Bootstrap 5, and FullCalendar.js.

## Features

✅ **Create Events** - Add new events via modal with date, time, and color selection
✅ **Read Events** - Display events dynamically from database
✅ **Update Events** - Edit events with drag-and-drop support
✅ **Delete Events** - Remove events with confirmation
✅ **AJAX Operations** - No page reload required
✅ **Color Coding** - 8 color options for events
✅ **Responsive Design** - Works on desktop, tablet, and mobile
✅ **Security** - SQL injection prevention with prepared statements
✅ **Input Validation** - Server-side and client-side validation

## File Structure

```
calendar-app/
├── index.php           # Main calendar page
├── config.php          # Database configuration
├── Event.php           # Event model class
├── api.php             # API handler for AJAX
├── calendar.js         # JavaScript functionality
└── database.sql        # Database schema
```

## Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Web Server (Apache, Nginx, etc.)
- Modern Web Browser

## Installation Steps

### 1. Database Setup

1. Open your MySQL client (phpMyAdmin, MySQL CLI, etc.)
2. Execute the SQL from `database.sql`:

```sql
CREATE DATABASE IF NOT EXISTS calendar_app;
USE calendar_app;

CREATE TABLE events (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description LONGTEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    color VARCHAR(7) DEFAULT '#3788d8',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_start_date ON events(start_date);
CREATE INDEX idx_end_date ON events(end_date);
```

### 2. File Setup

1. Create a folder for your application (e.g., `calendar-app`)
2. Place all PHP files in this directory:
   - `index.php`
   - `config.php`
   - `Event.php`
   - `api.php`
   - `calendar.js`

### 3. Configure Database Connection

Edit `config.php` and update your database credentials:

```php
define('DB_HOST', 'localhost');      // Your database host
define('DB_USER', 'root');           // Your database user
define('DB_PASS', '');               // Your database password
define('DB_NAME', 'calendar_app');   // Your database name
```

### 4. Start Your Web Server

**Using PHP Built-in Server:**
```bash
cd calendar-app
php -S localhost:8000
```

Then visit: `http://localhost:8000`

**Using Apache/Nginx:**
Configure your virtual host to point to the calendar-app directory and access via your domain.

## Usage

### Adding Events

1. Click the **+ Add Event** button or click on a calendar date
2. Fill in the event details:
   - Title (required)
   - Description (optional)
   - Start Date & Time
   - End Date & Time
   - Color (8 options available)
3. Click **Save Event**

### Viewing Events

- Events appear on the calendar with their assigned colors
- Click any event to view full details in a popup
- Switch between Month, Week, Day, and List views

### Editing Events

**Method 1: Click and Drag**
- Click and drag events to move them to different dates
- Drag the bottom edge to change the duration

**Method 2: Edit Modal**
1. Click an event to view details
2. Click the **Edit** button
3. Modify the event information
4. Click **Save Event**

### Deleting Events

1. Click an event to view details
2. Click the **Delete** button
3. Confirm the deletion

## API Endpoints

All API calls use `api.php` with the following actions:

### Get Events
```
GET api.php?action=get_events&start=2024-01-01&end=2024-01-31
```
Returns all events within the date range in FullCalendar format.

### Get Single Event
```
GET api.php?action=get_event&id=1
```
Returns event data by ID.

### Create Event
```
POST api.php?action=create_event
Body: {
    "title": "Event Name",
    "description": "Event Description",
    "start_date": "2024-01-15 10:00:00",
    "end_date": "2024-01-15 11:00:00",
    "color": "#3788d8"
}
```

### Update Event
```
POST api.php?action=update_event&id=1
Body: {
    "title": "Updated Title",
    "description": "Updated Description",
    "start_date": "2024-01-15 10:00:00",
    "end_date": "2024-01-15 11:00:00",
    "color": "#3788d8"
}
```

### Delete Event
```
GET api.php?action=delete_event&id=1
```

## Security Features

- **SQL Injection Prevention**: Uses prepared statements with parameterized queries
- **Input Sanitization**: All user inputs are sanitized using `sanitize()` function
- **XSS Protection**: Data is escaped with `htmlspecialchars()`
- **CORS Headers**: Cross-origin requests are handled safely
- **Validation**: Server-side validation for all inputs
- **Error Handling**: Try-catch blocks prevent information leakage

## Customization

### Change Color Options

Edit the color picker in `index.php` (around line 230):

```html
<div class="color-option selected" style="background-color: #YOUR_COLOR;" data-color="#YOUR_COLOR"></div>
```

### Modify Calendar Views

In `calendar.js`, update the `headerToolbar` object:

```javascript
headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
}
```

Available views: `dayGridMonth`, `timeGridWeek`, `timeGridDay`, `listMonth`, `listWeek`, etc.

### Change Calendar Language

Install FullCalendar localization and update `calendar.js`:

```javascript
locale: 'es', // Spanish, 'fr' for French, etc.
```

### Styling

All custom styles are in `index.php` within the `<style>` tag. Modify CSS variables and classes to match your brand.

## Troubleshooting

### Issue: "Database connection failed"
- Check database credentials in `config.php`
- Ensure MySQL server is running
- Verify database `calendar_app` exists

### Issue: Events not appearing
- Check browser console for AJAX errors (F12)
- Verify `api.php` is in the same directory
- Check that database has events (use phpMyAdmin)
- Ensure PHP date format matches MySQL format

### Issue: CORS errors
- Ensure `api.php` has proper headers configured
- Check that AJAX requests match your domain

### Issue: Drag-and-drop not working
- Ensure `editable: true` is set in calendar configuration
- Check that events have valid date formats

## Performance Optimization

### Database Indexes
The database schema includes indexes on `start_date` and `end_date` for faster queries when filtering events by date range.

### Caching
Consider adding browser caching headers in `config.php`:

```php
header('Cache-Control: public, max-age=3600');
```

### Lazy Loading
Events are only loaded when the calendar view changes, reducing initial load time.

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

This project is free to use and modify. Attribution is appreciated but not required.

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review browser console for errors
3. Verify all files are in correct locations
4. Check database connection and permissions