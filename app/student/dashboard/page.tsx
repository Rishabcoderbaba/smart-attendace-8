"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface StudentStats {
  attendanceRate: number
  presentDays: number
  absentDays: number
  lateDays: number
  totalClasses: number
  averageRate: string
}

export default function StudentDashboardPage() {
  const [stats, setStats] = useState<StudentStats>({
    attendanceRate: 0,
    presentDays: 0,
    absentDays: 0,
    lateDays: 0,
    totalClasses: 0,
    averageRate: "0%",
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStudentStats()
  }, [])

  const fetchStudentStats = async () => {
    try {
      // Mock data - in real app, fetch from API
      setStats({
        attendanceRate: 85.5,
        presentDays: 42,
        absentDays: 5,
        lateDays: 3,
        totalClasses: 50,
        averageRate: "85.5%",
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
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Attendance Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-background rounded-lg border border-border p-6">
            <p className="text-text-muted text-sm mb-1">Attendance Rate</p>
            <p className="text-3xl font-bold text-primary">{stats.averageRate}</p>
          </div>

          <div className="bg-success/10 rounded-lg border border-success p-6">
            <p className="text-text-muted text-sm mb-1">Present</p>
            <p className="text-3xl font-bold text-success">{stats.presentDays}</p>
          </div>

          <div className="bg-error/10 rounded-lg border border-error p-6">
            <p className="text-text-muted text-sm mb-1">Absent</p>
            <p className="text-3xl font-bold text-error">{stats.absentDays}</p>
          </div>

          <div className="bg-warning/10 rounded-lg border border-warning p-6">
            <p className="text-text-muted text-sm mb-1">Late</p>
            <p className="text-3xl font-bold text-warning">{stats.lateDays}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <a
                href="/student/attendance"
                className="bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark text-center text-sm"
              >
                View Attendance
              </a>
              <a
                href="/student/face-registration"
                className="bg-primary text-white py-2 px-4 rounded hover:bg-primary-dark text-center text-sm"
              >
                Face Registration
              </a>
              <a
                href="/student/corrections"
                className="bg-secondary text-secondary-foreground py-2 px-4 rounded hover:bg-secondary/90 text-center text-sm"
              >
                Request Correction
              </a>
              <a
                href="/student/profile"
                className="bg-accent text-accent-foreground py-2 px-4 rounded hover:bg-accent/90 text-center text-sm"
              >
                My Profile
              </a>
            </div>
          </div>

          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-lg font-bold mb-4">Attendance Summary</h2>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Present</span>
                  <span className="text-sm font-bold">{stats.presentDays}</span>
                </div>
                <div className="w-full bg-surface rounded h-2">
                  <div
                    className="bg-success h-2 rounded"
                    style={{ width: `${(stats.presentDays / stats.totalClasses) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Late</span>
                  <span className="text-sm font-bold">{stats.lateDays}</span>
                </div>
                <div className="w-full bg-surface rounded h-2">
                  <div
                    className="bg-warning h-2 rounded"
                    style={{ width: `${(stats.lateDays / stats.totalClasses) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm">Absent</span>
                  <span className="text-sm font-bold">{stats.absentDays}</span>
                </div>
                <div className="w-full bg-surface rounded h-2">
                  <div
                    className="bg-error h-2 rounded"
                    style={{ width: `${(stats.absentDays / stats.totalClasses) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
