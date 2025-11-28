import express, { type Express, type Request, type Response, type NextFunction } from "express"
import cors from "cors"
import dotenv from "dotenv"
import { createClient } from "@supabase/supabase-js"

dotenv.config()

const app: Express = express()
const PORT = process.env.PORT || 3001

// Supabase client initialization with service role for admin operations
const supabase = createClient(process.env.SUPABASE_URL || "", process.env.SUPABASE_SERVICE_ROLE_KEY || "")

// Middleware
app.use(cors())
app.use(express.json({ limit: "50mb" }))
app.use(express.urlencoded({ limit: "50mb", extended: true }))

// Middleware to verify JWT token
const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization header" })
  }

  const token = authHeader.substring(7)

  try {
    const { data, error } = await supabase.auth.getUser(token)

    if (error || !data.user) {
      return res.status(401).json({ error: "Invalid token" })
    }
    ;(req as any).user = data.user
    next()
  } catch (error) {
    res.status(401).json({ error: "Token verification failed" })
  }
}

// ==================== USERS ENDPOINTS ====================

// Get all users (Admin only)
app.get("/api/users", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id

    // Check if admin
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    if (userData?.role !== "admin") {
      return res.status(403).json({ error: "Only admins can view all users" })
    }

    const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Get user by ID
app.get("/api/users/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id

    const { data, error } = await supabase.from("users").select("*").eq("id", id).single()

    if (error || !data) {
      return res.status(404).json({ error: "User not found" })
    }

    // User can only see their own data unless admin
    if (userId !== id) {
      const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

      if (userData?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" })
      }
    }

    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Create user (Admin only)
app.post("/api/users", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { email, name, role, class_id } = req.body

    // Check if admin
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    if (userData?.role !== "admin") {
      return res.status(403).json({ error: "Only admins can create users" })
    }

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: Math.random().toString(36).slice(-12),
      email_confirm: true,
    })

    if (authError) throw authError

    // Create user record
    const { data, error } = await supabase
      .from("users")
      .insert({
        id: authData.user?.id,
        email,
        name,
        role,
        class_id,
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Update user
app.put("/api/users/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id
    const { name, role, class_id } = req.body

    // Users can only update their own data unless admin
    if (userId !== id) {
      const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

      if (userData?.role !== "admin") {
        return res.status(403).json({ error: "Unauthorized" })
      }
    }

    const { data, error } = await supabase
      .from("users")
      .update({ name, role, class_id, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Delete user (Admin only)
app.delete("/api/users/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id

    // Check if admin
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    if (userData?.role !== "admin") {
      return res.status(403).json({ error: "Only admins can delete users" })
    }

    // Delete from auth
    await supabase.auth.admin.deleteUser(id)

    // Delete user record (cascade handles related records)
    const { error } = await supabase.from("users").delete().eq("id", id)

    if (error) throw error
    res.json({ message: "User deleted successfully" })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// ==================== CLASSES ENDPOINTS ====================

// Get all classes
app.get("/api/classes", verifyToken, async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase
      .from("classes")
      .select("*, teacher:users(name, email)")
      .order("created_at", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Get class by ID
app.get("/api/classes/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const { data, error } = await supabase
      .from("classes")
      .select("*, teacher:users(name, email), students:users(id, name, email)")
      .eq("id", id)
      .single()

    if (error || !data) {
      return res.status(404).json({ error: "Class not found" })
    }

    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Create class (Admin/Teacher)
app.post("/api/classes", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { class_name, subject, schedule, teacher_id } = req.body

    // Check permissions
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    const isAdmin = userData?.role === "admin"
    const isTeacher = userData?.role === "teacher" && teacher_id === userId

    if (!isAdmin && !isTeacher) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    const { data, error } = await supabase
      .from("classes")
      .insert({
        class_name,
        subject,
        schedule,
        teacher_id: teacher_id || userId,
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Update class
app.put("/api/classes/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id
    const { class_name, subject, schedule } = req.body

    // Check permissions
    const { data: classData } = await supabase.from("classes").select("teacher_id").eq("id", id).single()

    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    const isAdmin = userData?.role === "admin"
    const isTeacher = userData?.role === "teacher" && classData?.teacher_id === userId

    if (!isAdmin && !isTeacher) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    const { data, error } = await supabase
      .from("classes")
      .update({ class_name, subject, schedule, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Delete class
app.delete("/api/classes/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id

    // Check permissions
    const { data: classData } = await supabase.from("classes").select("teacher_id").eq("id", id).single()

    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    const isAdmin = userData?.role === "admin"
    const isTeacher = userData?.role === "teacher" && classData?.teacher_id === userId

    if (!isAdmin && !isTeacher) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    const { error } = await supabase.from("classes").delete().eq("id", id)

    if (error) throw error
    res.json({ message: "Class deleted successfully" })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// ==================== ATTENDANCE ENDPOINTS ====================

// Get attendance records
app.get("/api/attendance", verifyToken, async (req: Request, res: Response) => {
  try {
    const { class_id, user_id, date_from, date_to } = req.query
    const userId = (req as any).user.id

    let query = supabase.from("attendance").select("*, user:users(name, email), class:classes(class_name)")

    if (class_id) query = query.eq("class_id", class_id as string)
    if (user_id) query = query.eq("user_id", user_id as string)
    if (date_from) query = query.gte("attendance_date", date_from as string)
    if (date_to) query = query.lte("attendance_date", date_to as string)

    const { data, error } = await query.order("attendance_date", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Mark attendance
app.post("/api/attendance", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { user_id, class_id, attendance_date, status } = req.body

    // Check permissions
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    const { data: classData } = await supabase.from("classes").select("teacher_id").eq("id", class_id).single()

    const isAdmin = userData?.role === "admin"
    const isTeacher = userData?.role === "teacher" && classData?.teacher_id === userId

    if (!isAdmin && !isTeacher) {
      return res.status(403).json({ error: "Unauthorized" })
    }

    const markedBy = userData?.role === "admin" ? "admin" : "teacher"

    const { data, error } = await supabase
      .from("attendance")
      .upsert(
        {
          user_id,
          class_id,
          attendance_date,
          status,
          marked_by: markedBy,
          marked_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,class_id,attendance_date",
        },
      )
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// ==================== FACE RECOGNITION ENDPOINTS ====================

// Register face embedding
app.post("/api/face/register", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { embedding } = req.body

    if (!embedding || !Array.isArray(embedding) || embedding.length !== 128) {
      return res.status(400).json({ error: "Invalid embedding format. Must be array of 128 values." })
    }

    const { data, error } = await supabase
      .from("face_embeddings")
      .upsert(
        {
          user_id: userId,
          embedding,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id",
        },
      )
      .select()
      .single()

    if (error) throw error

    // Update face_registered flag
    await supabase.from("users").update({ face_registered: true }).eq("id", userId)

    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Verify face for attendance (returns potential matches)
app.post("/api/face/verify", verifyToken, async (req: Request, res: Response) => {
  try {
    const { class_id, embedding } = req.body

    if (!embedding || !Array.isArray(embedding) || embedding.length !== 128) {
      return res.status(400).json({ error: "Invalid embedding format" })
    }

    // Get threshold from settings
    const { data: settings } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", "face_recognition_threshold")
      .single()

    const threshold = Number.parseFloat(settings?.value || "0.6")

    // Get all face embeddings for students in this class
    const { data: embeddings, error } = await supabase
      .from("face_embeddings")
      .select("user_id, embedding, user:users(id, name, email)")
      .in(
        "user_id",
        // Subquery to get students in class
        await supabase
          .from("users")
          .select("id")
          .eq("class_id", class_id)
          .then((res) => res.data?.map((u) => u.id) || []),
      )

    if (error) throw error

    // Compare embeddings (cosine similarity)
    const matches =
      embeddings
        ?.map((record: any) => {
          const similarity = cosineSimilarity(embedding, record.embedding)
          return {
            user_id: record.user_id,
            user: record.user,
            similarity,
            isMatch: similarity >= threshold,
          }
        })
        .filter((m: any) => m.isMatch) || []

    res.json({ matches, threshold })
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// ==================== CORRECTION REQUESTS ENDPOINTS ====================

// Get correction requests
app.get("/api/corrections", verifyToken, async (req: Request, res: Response) => {
  try {
    const { status } = req.query
    const userId = (req as any).user.id

    let query = supabase.from("correction_requests").select("*, user:users(name, email), attendance:attendance(*)")

    if (status) query = query.eq("status", status as string)

    const { data, error } = await query.order("created_at", { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Submit correction request
app.post("/api/corrections", verifyToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id
    const { attendance_id, new_status_requested, reason, proof_file_url } = req.body

    // Get current attendance record
    const { data: attendanceData } = await supabase.from("attendance").select("*").eq("id", attendance_id).single()

    if (!attendanceData) {
      return res.status(404).json({ error: "Attendance record not found" })
    }

    const { data, error } = await supabase
      .from("correction_requests")
      .insert({
        user_id: userId,
        attendance_id,
        requested_date: attendanceData.attendance_date,
        old_status: attendanceData.status,
        new_status_requested,
        reason,
        proof_file_url,
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// Approve/Reject correction request (Admin/Teacher)
app.put("/api/corrections/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const { id } = req.params
    const userId = (req as any).user.id
    const { status: newStatus, rejected_reason } = req.body

    // Check permissions
    const { data: userData } = await supabase.from("users").select("role").eq("id", userId).single()

    if (userData?.role !== "admin" && userData?.role !== "teacher") {
      return res.status(403).json({ error: "Unauthorized" })
    }

    // Get correction request
    const { data: correctionData } = await supabase.from("correction_requests").select("*").eq("id", id).single()

    if (!correctionData) {
      return res.status(404).json({ error: "Correction request not found" })
    }

    // If approved, update attendance
    if (newStatus === "approved") {
      await supabase
        .from("attendance")
        .update({ status: correctionData.new_status_requested })
        .eq("id", correctionData.attendance_id)
    }

    // Update correction request
    const { data, error } = await supabase
      .from("correction_requests")
      .update({
        status: newStatus,
        rejected_reason: newStatus === "rejected" ? rejected_reason : null,
        reviewed_by: userId,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (error: any) {
    res.status(500).json({ error: error.message })
  }
})

// ==================== UTILITY FUNCTIONS ====================

// Cosine similarity calculation for face embeddings
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }

  normA = Math.sqrt(normA)
  normB = Math.sqrt(normB)

  if (normA === 0 || normB === 0) return 0
  return dotProduct / (normA * normB)
}

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
