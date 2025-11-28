# API Documentation

## Base URL
Development: `http://localhost:3001`
Production: `https://api.yourapp.com`

## Authentication
All endpoints require Bearer token in Authorization header:
\`\`\`
Authorization: Bearer <jwt_token>
\`\`\`

## Response Format
Success (200):
\`\`\`json
{
  "id": "uuid",
  "data": "..."
}
\`\`\`

Error (400+):
\`\`\`json
{
  "error": "Error message"
}
\`\`\`

---

## Endpoints

### Users API

#### Get All Users
\`\`\`
GET /api/users
Headers: Authorization: Bearer <token>
Role: Admin only
Response: Array of user objects
\`\`\`

#### Get User
\`\`\`
GET /api/users/:id
Response: User object
\`\`\`

#### Create User
\`\`\`
POST /api/users
Body: {
  "email": "user@example.com",
  "name": "John Doe",
  "role": "student",
  "class_id": "uuid"
}
Response: Created user object
\`\`\`

#### Update User
\`\`\`
PUT /api/users/:id
Body: {
  "name": "Jane Doe",
  "role": "teacher"
}
Response: Updated user object
\`\`\`

#### Delete User
\`\`\`
DELETE /api/users/:id
Response: { "message": "User deleted successfully" }
\`\`\`

---

### Classes API

#### List Classes
\`\`\`
GET /api/classes
Response: Array of class objects with teacher info
\`\`\`

#### Get Class
\`\`\`
GET /api/classes/:id
Response: Class object with students array
\`\`\`

#### Create Class
\`\`\`
POST /api/classes
Body: {
  "class_name": "10-A",
  "subject": "Mathematics",
  "teacher_id": "uuid",
  "schedule": "Mon, Wed, Fri 9:00 AM"
}
Response: Created class object
\`\`\`

#### Update Class
\`\`\`
PUT /api/classes/:id
Body: {
  "class_name": "10-B",
  "schedule": "Tue, Thu 10:00 AM"
}
Response: Updated class object
\`\`\`

#### Delete Class
\`\`\`
DELETE /api/classes/:id
Response: { "message": "Class deleted successfully" }
\`\`\`

---

### Attendance API

#### Get Attendance Records
\`\`\`
GET /api/attendance?class_id=uuid&user_id=uuid&date_from=2024-01-01&date_to=2024-01-31
Response: Array of attendance records
\`\`\`

#### Mark Attendance
\`\`\`
POST /api/attendance
Body: {
  "user_id": "uuid",
  "class_id": "uuid",
  "attendance_date": "2024-01-15",
  "status": "present"
}
Status options: present, absent, late
Response: Created attendance record
\`\`\`

---

### Face Recognition API

#### Register Face
\`\`\`
POST /api/face/register
Body: {
  "embedding": [0.123, 0.456, ..., -0.789]
}
Embedding: 128-dimensional vector
Response: Created face_embedding record
\`\`\`

#### Verify Face
\`\`\`
POST /api/face/verify
Body: {
  "class_id": "uuid",
  "embedding": [0.123, 0.456, ..., -0.789]
}
Response: {
  "matches": [
    {
      "user_id": "uuid",
      "user": { "id": "uuid", "name": "John" },
      "similarity": 0.85,
      "isMatch": true
    }
  ],
  "threshold": 0.65
}
\`\`\`

---

### Corrections API

#### List Corrections
\`\`\`
GET /api/corrections?status=pending
Status options: pending, approved, rejected
Response: Array of correction requests
\`\`\`

#### Submit Correction
\`\`\`
POST /api/corrections
Body: {
  "attendance_id": "uuid",
  "new_status_requested": "present",
  "reason": "Was present but missed by system",
  "proof_file_url": "https://..."
}
Response: Created correction request
\`\`\`

#### Review Correction
\`\`\`
PUT /api/corrections/:id
Body: {
  "status": "approved"
}
Status: approved or rejected
If rejected, include:
"rejected_reason": "Reason for rejection"
Response: Updated correction request
\`\`\`

---

## Error Codes

- `400` Bad Request - Invalid input
- `401` Unauthorized - Missing/invalid token
- `403` Forbidden - Insufficient permissions
- `404` Not Found - Resource not found
- `500` Internal Server Error - Server error

---

## Rate Limiting

- 100 requests per minute per IP
- Face recognition: 50 per minute

---
