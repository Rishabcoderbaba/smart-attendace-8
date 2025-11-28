"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface AttendanceRecord {
  id: string
  attendance_date: string
  status: "present" | "absent" | "late"
  class_name: string
  marked_at: string
}

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [timeRange, setTimeRange] = useState<"week" | "month" | "term">("month")
  const [stats, setStats] = useState({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
    rate: 0,
  })

  useEffect(() => {
    fetchAttendance()
  }, [timeRange])

  const fetchAttendance = async () => {
    // Mock data - in real app, fetch from API
    const mockRecords: AttendanceRecord[] = [
      {
        id: "1",
        attendance_date: new Date().toISOString().split("T")[0],
        status: "present",
        class_name: "Mathematics",
        marked_at: new Date().toISOString(),
      },
      {
        id: "2",
        attendance_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        status: "late",
        class_name: "Physics",
        marked_at: new Date().toISOString(),
      },
      {
        id: "3",
        attendance_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        status: "present",
        class_name: "Chemistry",
        marked_at: new Date().toISOString(),
      },
    ]

    setRecords(mockRecords)

    const present = mockRecords.filter((r) => r.status === "present").length
    const absent = mockRecords.filter((r) => r.status === "absent").length
    const late = mockRecords.filter((r) => r.status === "late").length
    const total = mockRecords.length

    setStats({
      present,
      absent,
      late,
      total,
      rate: total > 0 ? (present / total) * 100 : 0,
    })
  }

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">My Attendance</h1>
          <div className="flex gap-2">
            {(["week", "month", "term"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  timeRange === range ? "bg-primary text-white" : "bg-surface text-text hover:bg-surface-dark"
                }`}
              >
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-xs mb-1">Total Classes</p>
            <p className="text-2xl font-bold text-primary">{stats.total}</p>
          </div>
          <div className="bg-success/10 rounded-lg border border-success p-4">
            <p className="text-text-muted text-xs mb-1">Present</p>
            <p className="text-2xl font-bold text-success">{stats.present}</p>
          </div>
          <div className="bg-error/10 rounded-lg border border-error p-4">
            <p className="text-text-muted text-xs mb-1">Absent</p>
            <p className="text-2xl font-bold text-error">{stats.absent}</p>
          </div>
          <div className="bg-background rounded-lg border border-border p-4">
            <p className="text-text-muted text-xs mb-1">Attendance Rate</p>
            <p className="text-2xl font-bold text-primary">{stats.rate.toFixed(1)}%</p>
          </div>
        </div>

        {/* Attendance Progress */}
        <div className="bg-background rounded-lg border border-border p-6">
          <h2 className="text-lg font-bold mb-4">Attendance Progress</h2>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm">Present</span>
                <span className="text-sm font-bold">{stats.present}</span>
              </div>
              <div className="w-full bg-surface rounded overflow-hidden h-2">
                <div
                  className="bg-success h-full transition-all"
                  style={{ width: `${stats.total > 0 ? (stats.present / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm">Late</span>
                <span className="text-sm font-bold">{stats.late}</span>
              </div>
              <div className="w-full bg-surface rounded overflow-hidden h-2">
                <div
                  className="bg-warning h-full transition-all"
                  style={{ width: `${stats.total > 0 ? (stats.late / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm">Absent</span>
                <span className="text-sm font-bold">{stats.absent}</span>
              </div>
              <div className="w-full bg-surface rounded overflow-hidden h-2">
                <div
                  className="bg-error h-full transition-all"
                  style={{ width: `${stats.total > 0 ? (stats.absent / stats.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Attendance Records Table */}
        <div className="bg-background rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Class</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Marked At</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-border hover:bg-surface">
                  <td className="px-6 py-3">{record.attendance_date}</td>
                  <td className="px-6 py-3">{record.class_name}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        record.status === "present"
                          ? "bg-success/10 text-success"
                          : record.status === "late"
                            ? "bg-warning/10 text-warning"
                            : "bg-error/10 text-error"
                      }`}
                    >
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-text-muted text-sm">
                    {new Date(record.marked_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  )
}
