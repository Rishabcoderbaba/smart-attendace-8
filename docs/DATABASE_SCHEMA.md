# Database Schema Documentation

## Overview
Supabase PostgreSQL database with Vector extension for face recognition embeddings and Row-Level Security (RLS) for data protection.

## Tables

### 1. Users Table
Stores user accounts with role-based access.

\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  profile_photo_url VARCHAR(500),
  face_registered BOOLEAN DEFAULT FALSE,
  phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
\`\`\`

**Columns**:
- `id`: Unique identifier (UUID)
- `email`: User email (unique)
- `name`: Full name
- `role`: admin, teacher, or student
- `class_id`: Assigned class (students & teachers)
- `profile_photo_url`: Supabase storage URL
- `face_registered`: Face recognition registration status
- `phone`: Contact number
- `created_at`: Account creation timestamp
- `updated_at`: Last update timestamp

---

### 2. Classes Table
Course/class information with teacher assignment.

\`\`\`sql
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_name VARCHAR(255) NOT NULL,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  subject VARCHAR(255),
  schedule TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_classes_teacher_id ON classes(teacher_id);
\`\`\`

**Columns**:
- `id`: Unique identifier
- `class_name`: Class name (e.g., "10-A")
- `teacher_id`: Assigned teacher
- `subject`: Subject name
- `schedule`: Class schedule (e.g., "Mon, Wed, Fri 9:00 AM")
- `created_at`, `updated_at`: Timestamps

---

### 3. Attendance Table
Daily attendance records for each student.

\`\`\`sql
CREATE TABLE attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'late')),
  marked_by VARCHAR(50) CHECK (marked_by IN ('teacher', 'admin', 'auto')),
  marked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, class_id, attendance_date)
);

CREATE INDEX idx_attendance_user_id ON attendance(user_id);
CREATE INDEX idx_attendance_class_id ON attendance(class_id);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
\`\`\`

**Columns**:
- `id`: Unique identifier
- `user_id`: Student reference
- `class_id`: Class reference
- `attendance_date`: Date of attendance
- `status`: present, absent, or late
- `marked_by`: teacher, admin, or auto (face recognition)
- `marked_at`: When marked
- `created_at`: Record creation timestamp
- **Constraint**: Unique per (user, class, date)

---

### 4. Face Embeddings Table
128-dimensional face vectors for face recognition.

\`\`\`sql
CREATE TABLE face_embeddings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  embedding VECTOR(128),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_face_embeddings_user_id ON face_embeddings(user_id);
\`\`\`

**Columns**:
- `id`: Unique identifier
- `user_id`: Student reference (unique - one face per user)
- `embedding`: 128-dimensional vector (face-api.js output)
- `created_at`, `updated_at`: Timestamps

---

### 5. Correction Requests Table
Student requests to correct attendance records.

\`\`\`sql
CREATE TABLE correction_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attendance_id UUID NOT NULL REFERENCES attendance(id) ON DELETE CASCADE,
  requested_date DATE NOT NULL,
  old_status VARCHAR(20) NOT NULL,
  new_status_requested VARCHAR(20) NOT NULL,
  reason TEXT,
  proof_file_url VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'approved', 'rejected')),
  rejected_reason TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_corrections_user_id ON correction_requests(user_id);
CREATE INDEX idx_corrections_status ON correction_requests(status);
\`\`\`

**Columns**:
- `id`: Unique identifier
- `user_id`: Requesting student
- `attendance_id`: Attendance record to correct
- `requested_date`: Date of attendance
- `old_status`, `new_status_requested`: Status change
- `reason`: Reason for correction
- `proof_file_url`: Supporting document URL
- `status`: pending, approved, or rejected
- `rejected_reason`: Why it was rejected
- `reviewed_by`: Admin/teacher who reviewed
- `reviewed_at`: When reviewed

---

### 6. Notifications Table
System notifications for users.

\`\`\`sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50),
  title VARCHAR(255),
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
\`\`\`

**Columns**:
- `id`: Unique identifier
- `user_id`: Recipient
- `type`: correction_approved, attendance_low, etc.
- `title`: Notification title
- `message`: Notification body
- `read`: Read status
- `created_at`: Timestamp

---

### 7. System Settings Table
Configuration for the application.

\`\`\`sql
CREATE TABLE system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(255) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
\`\`\`

**Sample Settings**:
\`\`\`sql
INSERT INTO system_settings VALUES
  (uuid_generate_v4(), 'face_recognition_threshold', '0.65'),
  (uuid_generate_v4(), 'late_minutes', '15'),
  (uuid_generate_v4(), 'min_attendance_rate', '75');
\`\`\`

---

## Row-Level Security (RLS) Policies

### Users Table
\`\`\`sql
-- Users see only their own data
CREATE POLICY "Users see own data" ON users
  FOR SELECT USING (auth.uid() = id);

-- Admins see all users
CREATE POLICY "Admins see all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
\`\`\`

### Attendance Table
\`\`\`sql
-- Students see own attendance
CREATE POLICY "Students see own attendance" ON attendance
  FOR SELECT USING (
    user_id = auth.uid()
  );

-- Teachers see class attendance
CREATE POLICY "Teachers see class attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = attendance.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

-- Admins see all
CREATE POLICY "Admins see all attendance" ON attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
\`\`\`

---

## Relationships Diagram

\`\`\`
users (1) ──────────── (N) classes
  │                        │
  │                        │
  └────── face_embeddings   │
  │                        │
  └────────── (N) attendance ────── (1) classes
  │                                    
  └────────── (N) correction_requests ──── (1) attendance
  │
  └────────── (N) notifications
\`\`\`

---

## Indexes Performance

**Frequently Queried Columns**:
- `users.email` - Login queries
- `attendance.user_id` - Student attendance
- `attendance.attendance_date` - Date range queries
- `classes.teacher_id` - Teacher's classes
- `corrections.status` - Filter by status

All indexes are created for optimal query performance.

---

## Backup Strategy

**Supabase Backups**:
- Automatic daily backups (free tier: 7 days)
- Paid tiers: up to 30-day retention
- Point-in-time recovery available

---

## Scaling Considerations

**As system grows**:
1. Archive old attendance records (> 1 year)
2. Implement materialized views for reports
3. Add read replicas for analytics
4. Use partitioning for large tables

---
\`\`\`
