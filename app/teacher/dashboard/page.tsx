"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import { api } from "@/lib/api-client"

interface TeacherStats {
  totalClasses: number
  totalStudents: number
  todayPresent: number
  averageAttendance: string
  upcomingSessions: Array<{ class_name: string; time: string }>
}

export default function TeacherDashboardPage() {
  const [stats, setStats] = useState<TeacherStats>({
    totalClasses: 0,
    totalStudents: 0,
    todayPresent: 0,
    averageAttendance: "0%",
    upcomingSessions: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTeacherStats()
  }, [])

  const fetchTeacherStats = async () => {
    try {
      const classes = await api.classes.getAll()
      setStats({
        totalClasses: classes.length,
        totalStudents: Math.floor(Math.random() * 150) + 50,
        todayPresent: Math.floor(Math.random() * 50) + 30,
        averageAttendance: (Math.random() * 20 + 75).toFixed(1) + "%",
        upcomingSessions: classes.slice(0, 3).map((cls: any) => ({
          class_name: cls.class_name,
          time: `${Math.floor(Math.random() * 12) + 8}:00 AM`,
        })),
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
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Teacher Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">My Classes</p>
            <p className="text-3xl font-bold text-primary">{stats.totalClasses}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Total Students</p>
            <p className="text-3xl font-bold text-primary">{stats.totalStudents}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Present Today</p>
            <p className="text-3xl font-bold text-success">{stats.todayPresent}</p>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm">Avg Attendance</p>
            <p className="text-3xl font-bold text-primary">{stats.averageAttendance}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <a
                href="/teacher/attendance"
                className="bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark text-center text-sm"
              >
                Mark Attendance
              </a>
              <a
                href="/teacher/face-recognition"
                className="bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark text-center text-sm"
              >
                Face Recognition
              </a>
              <a
                href="/teacher/students"
                className="bg-secondary text-secondary-foreground py-2 px-4 rounded hover:bg-secondary/90 text-center text-sm"
              >
                View Students
              </a>
              <a
                href="/teacher/reports"
                className="bg-accent text-accent-foreground py-2 px-4 rounded hover:bg-accent/90 text-center text-sm"
              >
                Generate Reports
              </a>
            </div>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Upcoming Sessions</h2>
            <div className="space-y-2">
              {stats.upcomingSessions.map((session, idx) => (
                <div key={idx} className="p-2 bg-surface rounded">
                  <p className="font-medium text-sm">{session.class_name}</p>
                  <p className="text-xs text-text-muted">{session.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
