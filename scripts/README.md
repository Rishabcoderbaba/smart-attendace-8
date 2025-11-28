# Database Setup Scripts

Execute these scripts in order to set up the complete Supabase database for Smart Attendance.

## Prerequisites
- Supabase project created
- SQL Editor access
- Admin permissions

## Execution Order

### 1. 01-database-schema.sql
Creates all tables with relationships and indexes.

**Run in**: Supabase SQL Editor

**What it does**:
- Enables vector extension for face embeddings
- Creates tables: users, classes, attendance, face_embeddings, corrections, notifications, system_settings
- Creates indexes for performance
- Sets up foreign key relationships

### 2. 02-rls-policies.sql
Implements Row-Level Security for data protection.

**What it does**:
- Students see only their own data
- Teachers see their class data
- Admins see all data
- Prevents unauthorized data access

### 3. 03-seed-data.sql
Populates sample data for testing.

**What it does**:
- Creates 3 admin users
- Creates 5 teacher users
- Creates 20 student users
- Creates sample classes
- Generates sample attendance records

## Reverting Changes

To start fresh, run cleanup in reverse order:

\`\`\`sql
-- Drop all tables (WARNING: Deletes all data)
DROP TABLE IF EXISTS corrections CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS face_embeddings CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS system_settings CASCADE;
\`\`\`

## Testing the Setup

After executing scripts, verify:

\`\`\`sql
-- Check tables exist
SELECT tablename FROM pg_tables WHERE schemaname='public';

-- Check data was seeded
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM classes;
SELECT COUNT(*) FROM attendance;

-- Test RLS policies
SELECT * FROM users LIMIT 1;
\`\`\`

## Troubleshooting

### Vector extension not available
\`\`\`sql
CREATE EXTENSION IF NOT EXISTS "vector";
\`\`\`

### Permission denied errors
- Ensure using service role key (not anon key)
- Check user has admin role in Supabase

### Foreign key constraint errors
- Execute scripts in correct order
- Don't manually delete tables between executions

---
\`\`\`

\`\`\`

Now let me move to the final task:
