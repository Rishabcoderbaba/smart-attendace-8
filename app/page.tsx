"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"
import AuthForm from "@/components/auth/auth-form"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem("sb_access_token")
    if (token) {
      router.push("/dashboard")
    }
  }, [router])

  return (
    <main className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-background rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Smart Attendance</h1>
            <p className="text-text-muted">Real-time attendance tracking with face recognition</p>
          </div>
          <AuthForm />
        </div>
      </div>
    </main>
  )
}
