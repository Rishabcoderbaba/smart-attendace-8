"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface UserData {
  id: string
  name: string
  email: string
  role: "admin" | "teacher" | "student"
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("sb_access_token")
    if (!token) {
      router.push("/")
      return
    }

    // In a real app, verify token and fetch user data
    // For now, mock data
    const mockUser: UserData = {
      id: "123",
      name: "John Doe",
      email: "john@example.com",
      role: "admin", // This would be determined from the token
    }

    setUser(mockUser)
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <DashboardLayout userRole={user.role}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-primary mb-2">Welcome, {user.name}!</h1>
          <p className="text-text-muted">You are logged in as {user.role}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stats Cards */}
          <div className="bg-background rounded-lg border border-border p-6">
            <div className="text-2xl font-bold text-primary">85%</div>
            <p className="text-text-muted text-sm">Overall Attendance</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <div className="text-2xl font-bold text-success">24</div>
            <p className="text-text-muted text-sm">Present Today</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <div className="text-2xl font-bold text-warning">3</div>
            <p className="text-text-muted text-sm">Late Today</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <div className="text-2xl font-bold text-error">2</div>
            <p className="text-text-muted text-sm">Absent Today</p>
          </div>
        </div>

        <div className="bg-background rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
          <p className="text-text-muted">No recent activity</p>
        </div>
      </div>
    </DashboardLayout>
  )
}
