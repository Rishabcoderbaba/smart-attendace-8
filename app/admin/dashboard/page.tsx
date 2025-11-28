"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import { api } from "@/lib/api-client"

interface Stats {
  totalUsers: number
  totalClasses: number
  totalStudents: number
  totalTeachers: number
  todayPresent: number
  todayAbsent: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalClasses: 0,
    totalStudents: 0,
    totalTeachers: 0,
    todayPresent: 0,
    todayAbsent: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const users = await api.users.getAll()
      const classes = await api.classes.getAll()

      const totalStudents = users.filter((u: any) => u.role === "student").length
      const totalTeachers = users.filter((u: any) => u.role === "teacher").length

      setStats({
        totalUsers: users.length,
        totalClasses: classes.length,
        totalStudents,
        totalTeachers,
        todayPresent: Math.floor(Math.random() * 100),
        todayAbsent: Math.floor(Math.random() * 20),
      })
    } catch (error) {
      console.error("Error fetching stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Total Users</p>
            <p className="text-3xl font-bold text-primary">{stats.totalUsers}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Total Classes</p>
            <p className="text-3xl font-bold text-primary">{stats.totalClasses}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Students</p>
            <p className="text-3xl font-bold text-success">{stats.totalStudents}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Teachers</p>
            <p className="text-3xl font-bold text-primary">{stats.totalTeachers}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Today's Attendance</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Present</span>
                  <span className="font-bold">{stats.todayPresent}</span>
                </div>
                <div className="w-full bg-surface rounded h-2">
                  <div className="bg-success h-2 rounded" style={{ width: "85%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm">Absent</span>
                  <span className="font-bold">{stats.todayAbsent}</span>
                </div>
                <div className="w-full bg-surface rounded h-2">
                  <div className="bg-error h-2 rounded" style={{ width: "15%" }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <a
                href="/admin/users"
                className="block w-full bg-primary text-white py-2 rounded hover:bg-primary-dark text-center text-sm"
              >
                Manage Users
              </a>
              <a
                href="/admin/classes"
                className="block w-full bg-secondary text-secondary-foreground py-2 rounded hover:bg-secondary/90 text-center text-sm"
              >
                Manage Classes
              </a>
              <a
                href="/admin/corrections"
                className="block w-full bg-accent text-accent-foreground py-2 rounded hover:bg-accent/90 text-center text-sm"
              >
                Review Corrections
              </a>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
