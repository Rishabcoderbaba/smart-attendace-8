# Backend Architecture - Node.js + Express

## Overview
The backend is built with Node.js and Express, providing RESTful APIs for the Smart Attendance system with role-based access control, JWT authentication, and integration with Supabase.

## Project Structure

\`\`\`
backend/
├── server.ts              # Main Express app & middleware
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
└── .env                   # Environment variables
\`\`\`

## Key Features

### 1. Authentication & Authorization
- JWT token verification middleware
- Supabase Auth integration
- Role-based access control (RBAC)
- Permission checking per endpoint

### 2. API Routes
- Users management (CRUD)
- Classes management (CRUD)
- Attendance marking & retrieval
- Face recognition (register & verify)
- Correction requests (submit & review)

### 3. Data Validation
- Input type checking
- Embedding format validation
- Date/time validation
- Required field verification

### 4. Error Handling
- Centralized error responses
- HTTP status codes
- Descriptive error messages
- Logging support

---

## Middleware Stack

### CORS
\`\`\`typescript
app.use(cors())
\`\`\`
Allows requests from frontend domain in production

### JSON Parser
\`\`\`typescript
app.use(express.json({ limit: "50mb" }))
\`\`\`
Handles large image/embedding payloads

### Authentication
\`\`\`typescript
const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.substring(7)
  const { data, error } = await supabase.auth.getUser(token)
  if (error) return res.status(401).json({ error: "Invalid token" })
  req.user = data.user
  next()
}
\`\`\`

---

## Database Operations

### Supabase Client Setup
\`\`\`typescript
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)
\`\`\`

### Query Examples

#### Get all users
\`\`\`typescript
const { data, error } = await supabase
  .from("users")
  .select("*")
  .order("created_at", { ascending: false })
\`\`\`

#### Create with relationships
\`\`\`typescript
const { data, error } = await supabase
  .from("classes")
  .select("*, teacher:users(name, email)")
  .eq("id", classId)
\`\`\`

#### Upsert for idempotency
\`\`\`typescript
const { data, error } = await supabase
  .from("attendance")
  .upsert(
    { user_id, class_id, attendance_date, status },
    { onConflict: "user_id,class_id,attendance_date" }
  )
\`\`\`

---

## API Response Patterns

### Success Response
\`\`\`json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "student",
  "created_at": "2024-01-15T10:30:00Z"
}
\`\`\`

### Error Response
\`\`\`json
{
  "error": "User not found"
}
\`\`\`

### Array Response
\`\`\`json
[
  { "id": "1", "name": "Class 10-A" },
  { "id": "2", "name": "Class 10-B" }
]
\`\`\`

---

## Face Recognition Algorithm

### Embedding Comparison
\`\`\`typescript
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0, normA = 0, normB = 0
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}
\`\`\`

### Matching Logic
1. Extract 128-dimensional embedding from face-api.js
2. Retrieve all embeddings for class students
3. Calculate cosine similarity with each
4. Return matches above threshold (default 0.6)

---

## Performance Optimization

### Database Indexing
\`\`\`sql
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_attendance_user_id ON attendance(user_id);
CREATE INDEX idx_face_embeddings_user_id ON face_embeddings(user_id);
\`\`\`

### Query Optimization
- Use `.select()` for specific columns
- Implement pagination with `.range()`
- Cache frequently accessed data
- Use connection pooling

---

## Security Measures

### Input Validation
\`\`\`typescript
if (!embedding || !Array.isArray(embedding) || embedding.length !== 128) {
  return res.status(400).json({ error: "Invalid embedding format" })
}
\`\`\`

### Role Checking
\`\`\`typescript
const { data: userData } = await supabase
  .from("users").select("role").eq("id", userId).single()

if (userData?.role !== "admin") {
  return res.status(403).json({ error: "Only admins can perform this action" })
}
\`\`\`

### Safe Operations
- Never expose sensitive data
- Hash passwords (Supabase handles)
- Use environment variables for secrets
- Enable HTTPS in production

---

## Error Handling Pattern

\`\`\`typescript
try {
  // Operation
  const { data, error } = await supabase.from("users").select()
  if (error) throw error
  res.json(data)
} catch (error: any) {
  console.error("Error:", error.message)
  res.status(500).json({ error: error.message })
}
\`\`\`

---

## Testing Endpoints

### Using curl
\`\`\`bash
# Get all users (requires token)
curl -H "Authorization: Bearer TOKEN" http://localhost:3001/api/users

# Create user
curl -X POST -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"John","email":"john@test.com","role":"student"}' \
  http://localhost:3001/api/users
\`\`\`

### Using Postman
1. Import API collection
2. Set Bearer token in Authorization tab
3. Test each endpoint
4. Verify response codes

---

## Deployment Considerations

### Environment Setup
\`\`\`bash
# Production .env
SUPABASE_URL=https://prod.supabase.co
SUPABASE_SERVICE_ROLE_KEY=prod_key
PORT=3000
NODE_ENV=production
\`\`\`

### Start Script
\`\`\`json
{
  "scripts": {
    "dev": "ts-node server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  }
}
\`\`\`

---

## Monitoring & Logging

### Add Logging
\`\`\`typescript
app.use((req, res, next) => {
  console.log(\`\${req.method} \${req.path}\`)
  next()
})
\`\`\`

### Track Errors
\`\`\`typescript
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})
\`\`\`

---

## Dependencies

\`\`\`json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "@supabase/supabase-js": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^4.9.5",
    "ts-node": "^10.9.1"
  }
}
\`\`\`

---
\`\`\`
