"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface AttendanceStats {
  totalStudents: number
  presentToday: number
  absentToday: number
  lateToday: number
  averageAttendance: number
  weeklyStats: Array<{ day: string; present: number; absent: number; late: number }>
  classStats: Array<{ class_name: string; attendance_rate: number }>
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AttendanceStats>({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0,
    averageAttendance: 0,
    weeklyStats: [],
    classStats: [],
  })

  useEffect(() => {
    // In a real app, fetch from API
    setStats({
      totalStudents: 150,
      presentToday: 128,
      absentToday: 12,
      lateToday: 10,
      averageAttendance: 85.3,
      weeklyStats: [
        { day: "Mon", present: 130, absent: 15, late: 5 },
        { day: "Tue", present: 132, absent: 12, late: 6 },
        { day: "Wed", present: 128, absent: 14, late: 8 },
        { day: "Thu", present: 135, absent: 10, late: 5 },
        { day: "Fri", present: 125, absent: 18, late: 7 },
      ],
      classStats: [
        { class_name: "Class 10-A", attendance_rate: 88.5 },
        { class_name: "Class 10-B", attendance_rate: 82.3 },
        { class_name: "Class 11-A", attendance_rate: 90.1 },
        { class_name: "Class 11-B", attendance_rate: 79.8 },
      ],
    })
  }, [])

  return (
    <DashboardLayout userRole="admin">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Attendance Analytics</h1>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-sm mb-1">Total Students</p>
            <p className="text-2xl font-bold text-primary">{stats.totalStudents}</p>
          </div>
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-sm mb-1">Present Today</p>
            <p className="text-2xl font-bold text-success">{stats.presentToday}</p>
          </div>
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-sm mb-1">Absent Today</p>
            <p className="text-2xl font-bold text-error">{stats.absentToday}</p>
          </div>
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-sm mb-1">Late Today</p>
            <p className="text-2xl font-bold text-warning">{stats.lateToday}</p>
          </div>
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-sm mb-1">Avg Attendance</p>
            <p className="text-2xl font-bold text-primary">{stats.averageAttendance}%</p>
          </div>
        </div>

        {/* Weekly Statistics */}
        <div className="bg-background rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Weekly Attendance</h2>
          <div className="space-y-3">
            {stats.weeklyStats.map((day) => (
              <div key={day.day}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">{day.day}</span>
                  <span className="text-xs text-text-muted">
                    P: {day.present} | A: {day.absent} | L: {day.late}
                  </span>
                </div>
                <div className="flex h-2 bg-surface rounded overflow-hidden gap-1">
                  <div className="bg-success" style={{ width: `${(day.present / stats.totalStudents) * 100}%` }} />
                  <div className="bg-error" style={{ width: `${(day.absent / stats.totalStudents) * 100}%` }} />
                  <div className="bg-warning" style={{ width: `${(day.late / stats.totalStudents) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Class-wise Analytics */}
        <div className="bg-background rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Class-wise Attendance Rate</h2>
          <div className="space-y-3">
            {stats.classStats.map((cls) => (
              <div key={cls.class_name}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm font-medium">{cls.class_name}</span>
                  <span className="text-xs font-bold">{cls.attendance_rate}%</span>
                </div>
                <div className="w-full bg-surface rounded overflow-hidden">
                  <div className="bg-primary h-2 transition-all" style={{ width: `${cls.attendance_rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Export Options */}
        <div className="bg-background rounded-lg border border-border p-6">
          <h2 className="text-xl font-bold mb-4">Export Data</h2>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark text-sm">
              Export as CSV
            </button>
            <button className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark text-sm">
              Export as PDF
            </button>
            <button className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark text-sm">
              Export as Excel
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
