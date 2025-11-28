# Smart Attendance Web App - Complete Setup Guide

## System Architecture

### Frontend (React + Vite)
- **Role-based dashboards**: Admin, Teacher, Student
- **Face recognition**: Browser-based using face-api.js
- **Real-time attendance**: Live camera feed and instant marking

### Backend (Node.js + Express)
- **REST API**: Attendance, users, classes, face recognition
- **Authentication**: JWT with Supabase
- **Role-based access control**: Admin, Teacher, Student permissions

### Database (Supabase PostgreSQL)
- **Tables**: Users, Classes, Attendance, Face Embeddings, Corrections
- **Storage**: Profile photos, proof documents
- **Security**: Row-Level Security (RLS) policies

---

## Prerequisites

- Node.js 18+ 
- npm or pnpm
- Supabase account (free tier available)
- Git

---

## Installation Steps

### 1. Frontend Setup

\`\`\`bash
# Clone repository
git clone <repo-url>
cd smart-attendance

# Install dependencies
pnpm install

# Create .env.local file
cat > .env.local << EOF
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EOF

# Run development server
pnpm dev
\`\`\`

Visit `http://localhost:3000`

### 2. Backend Setup

\`\`\`bash
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
PORT=3001
EOF

# Start server
npm run dev
\`\`\`

Backend runs on `http://localhost:3001`

### 3. Supabase Configuration

#### Enable Vector Extension
\`\`\`sql
CREATE EXTENSION IF NOT EXISTS "vector";
\`\`\`

#### Run Database Scripts
1. Execute `scripts/01-database-schema.sql`
2. Execute `scripts/02-rls-policies.sql`
3. Execute `scripts/03-seed-data.sql`

#### Create Storage Buckets
1. Go to Supabase Dashboard → Storage
2. Create buckets:
   - `profile-photos` (Public)
   - `proof-documents` (Private)
   - `face-images` (Private)

#### Configure RLS Policies
Apply Row-Level Security policies for data protection:
- Users can only see their own data
- Teachers see their class data
- Admins see all data

---

## Environment Variables

### Frontend (.env.local)
\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
\`\`\`

### Backend (.env)
\`\`\`
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
PORT=3001
\`\`\`

---

## Database Schema

### Users Table
\`\`\`sql
- id (UUID)
- email (VARCHAR)
- name (VARCHAR)
- role (admin/teacher/student)
- class_id (UUID FK)
- profile_photo_url (VARCHAR)
- face_registered (BOOLEAN)
\`\`\`

### Classes Table
\`\`\`sql
- id (UUID)
- class_name (VARCHAR)
- teacher_id (UUID FK)
- subject (VARCHAR)
- schedule (TEXT)
\`\`\`

### Attendance Table
\`\`\`sql
- id (UUID)
- user_id (UUID FK)
- class_id (UUID FK)
- attendance_date (DATE)
- status (present/absent/late)
- marked_by (teacher/admin/auto)
\`\`\`

### Face Embeddings Table
\`\`\`sql
- id (UUID)
- user_id (UUID FK UNIQUE)
- embedding (VECTOR(128))
- created_at (TIMESTAMP)
\`\`\`

---

## API Endpoints

### Users
- `GET /api/users` - List all users (admin)
- `GET /api/users/:id` - Get user details
- `POST /api/users` - Create user (admin)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin)

### Classes
- `GET /api/classes` - List classes
- `GET /api/classes/:id` - Get class details
- `POST /api/classes` - Create class
- `PUT /api/classes/:id` - Update class
- `DELETE /api/classes/:id` - Delete class

### Attendance
- `GET /api/attendance` - Get attendance records
- `POST /api/attendance` - Mark attendance

### Face Recognition
- `POST /api/face/register` - Register face embedding
- `POST /api/face/verify` - Verify face for attendance

### Corrections
- `GET /api/corrections` - Get correction requests
- `POST /api/corrections` - Submit correction
- `PUT /api/corrections/:id` - Approve/Reject correction

---

## Face Recognition Setup

### Models Setup
1. Download face-api.js models
2. Place in `public/models/` directory
3. Models include:
   - tiny_face_detector_model
   - face_landmark_68_model
   - face_recognition_model

### Embedding Extraction
- Each face generates 128-dimensional vector
- Stored in `face_embeddings` table
- Used for face matching during attendance

### Similarity Threshold
Default threshold: 0.65
- Adjust in `app/teacher/face-recognition/page.tsx`
- Higher = stricter matching
- Lower = more lenient matching

---

## Deployment

### Vercel (Frontend)
\`\`\`bash
npm run build
vercel deploy
\`\`\`

Set environment variables in Vercel dashboard.

### Render.com (Backend)
\`\`\`bash
cd backend
vercel deploy --prod
\`\`\`

Or use Render service directly.

### Database
- Supabase is fully managed
- No additional deployment needed
- Backups automatic

---

## Testing

### Admin Panel
- Create users (student/teacher)
- Manage classes
- View analytics
- Approve corrections

### Teacher Panel
- Mark attendance manually
- Use face recognition
- View class reports
- Manage students

### Student Panel
- Register face
- Mark attendance
- View attendance history
- Request corrections

---

## Troubleshooting

### Face Recognition Not Working
- Ensure camera permissions granted
- Check model files in public/models/
- Verify lighting conditions

### API Connection Issues
- Check backend is running on port 3001
- Verify environment variables
- Check CORS settings

### Database Connection
- Verify Supabase credentials
- Check RLS policies
- Ensure vector extension enabled

---

## Security Best Practices

1. **Authentication**
   - Use Supabase Auth
   - JWT tokens with 1-hour expiry
   - Refresh token rotation

2. **Data Protection**
   - Row-Level Security (RLS) enabled
   - Encrypted storage for face embeddings
   - HTTPS only in production

3. **API Security**
   - Token verification middleware
   - Rate limiting
   - Input validation
   - CORS restrictions

---

## Support & Resources

- Supabase Docs: https://supabase.com/docs
- Next.js Docs: https://nextjs.org/docs
- Face-api.js: https://github.com/vladmandic/face-api

---
