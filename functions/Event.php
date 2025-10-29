<?php
/**
 * Event Model Class
 */

class Event {
    private $pdo;
    private $table = 'events';

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    /**
     * Get all events
     */
    public function getAll() {
        $query = "SELECT * FROM {$this->table} ORDER BY start_date ASC";
        $stmt = $this->pdo->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    /**
     * Get events within date range (for calendar view)
     */
    public function getByDateRange($start, $end) {
        $query = "SELECT * FROM {$this->table} 
                  WHERE start_date >= :start AND end_date <= :end 
                  ORDER BY start_date ASC";
        $stmt = $this->pdo->prepare($query);
        $stmt->execute([
            ':start' => $start,
            ':end' => $end
        ]);
        return $stmt->fetchAll();
    }

    /**
     * Get single event by ID
     */
    public function getById($id) {
        $query = "SELECT * FROM {$this->table} WHERE id = :id";
        $stmt = $this->pdo->prepare($query);
        $stmt->execute([':id' => $id]);
        return $stmt->fetch();
    }

    /**
     * Create new event
     */
    public function create($data) {
        $query = "INSERT INTO {$this->table} 
                  (title, description, start_date, end_date, color) 
                  VALUES (:title, :description, :start_date, :end_date, :color)";
        $stmt = $this->pdo->prepare($query);
        
        $stmt->execute([
            ':title' => sanitize($data['title']),
            ':description' => sanitize($data['description']),
            ':start_date' => $data['start_date'],
            ':end_date' => $data['end_date'],
            ':color' => $data['color']
        ]);

        return $this->pdo->lastInsertId();
    }

    /**
     * Update event
     */
    public function update($id, $data) {
        $query = "UPDATE {$this->table} 
                  SET title = :title, 
                      description = :description, 
                      start_date = :start_date, 
                      end_date = :end_date, 
                      color = :color 
                  WHERE id = :id";
        $stmt = $this->pdo->prepare($query);
        
        $stmt->execute([
            ':id' => $id,
            ':title' => sanitize($data['title']),
            ':description' => sanitize($data['description']),
            ':start_date' => $data['start_date'],
            ':end_date' => $data['end_date'],
            ':color' => $data['color']
        ]);

        return $stmt->rowCount() > 0;
    }

    /**
     * Delete event
     */
    public function delete($id) {
        $query = "DELETE FROM {$this->table} WHERE id = :id";
        $stmt = $this->pdo->prepare($query);
        $stmt->execute([':id' => $id]);
        return $stmt->rowCount() > 0;
    }

    /**
     * Format event for FullCalendar
     */
    public static function formatForCalendar($event) {
        return [
            'id' => $event['id'],
            'title' => $event['title'],
            'start' => $event['start_date'],
            'end' => $event['end_date'],
            'backgroundColor' => $event['color'],
            'borderColor' => $event['color'],
            'description' => $event['description']
        ];
    }
}