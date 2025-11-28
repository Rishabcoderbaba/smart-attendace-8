import { createBrowserClient } from "@supabase/ssr"

export interface UserData {
  id: string
  name: string
  email: string
  role: "admin" | "teacher" | "student"
  profile_photo_url?: string
  face_registered: boolean
  class_id?: string
}

let cachedUser: UserData | null = null

export async function getCurrentUser(): Promise<UserData | null> {
  if (cachedUser) return cachedUser

  try {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
    )

    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()
    if (!authUser) return null

    const { data: userData } = await supabase.from("users").select("*").eq("id", authUser.id).single()

    cachedUser = userData
    return userData
  } catch {
    return null
  }
}

export function setUserCache(user: UserData) {
  cachedUser = user
}

export function clearUserCache() {
  cachedUser = null
}
