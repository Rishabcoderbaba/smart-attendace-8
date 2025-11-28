"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/layout/dashboard-layout"
import FaceCapture from "@/components/face-recognition/face-capture"

export default function FaceRegistrationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [success, setSuccess] = useState(false)

  const handleFaceCapture = async (embedding: number[]) => {
    setLoading(true)
    setMessage("")

    try {
      const token = localStorage.getItem("sb_access_token")
      if (!token) {
        throw new Error("Not authenticated")
      }

      const response = await fetch("/api/face/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ embedding }),
      })

      if (!response.ok) {
        throw new Error("Failed to register face")
      }

      setSuccess(true)
      setMessage("Face registered successfully! You can now use face recognition for attendance.")

      setTimeout(() => {
        router.push("/student/attendance")
      }, 2000)
    } catch (error: any) {
      setMessage(error.message || "Error registering face")
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout userRole="student">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Face Registration</h1>
        <p className="text-text-muted mb-6">Register your face for attendance marking via face recognition</p>

        <div className="bg-background rounded-lg border border-border p-6">
          {!success ? (
            <>
              <div className="bg-warning/10 border border-warning text-warning text-sm p-3 rounded mb-4">
                Please position your face in the center of the camera view with good lighting.
              </div>

              <FaceCapture onCapture={handleFaceCapture} isLoading={loading} />

              {message && (
                <div className="mt-4 p-3 bg-error/10 border border-error text-error rounded text-sm">{message}</div>
              )}
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">✓</div>
              <h2 className="text-xl font-bold text-success mb-2">{message}</h2>
              <p className="text-text-muted">Redirecting...</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
