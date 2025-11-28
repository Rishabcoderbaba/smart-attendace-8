"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface ClassReport {
  class_name: string
  total_students: number
  present: number
  absent: number
  late: number
  attendance_rate: number
}

export default function ReportsPage() {
  const [reports, setReports] = useState<ClassReport[]>([])
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    to: new Date().toISOString().split("T")[0],
  })

  useEffect(() => {
    fetchReports()
  }, [dateRange])

  const fetchReports = async () => {
    // Mock data - in real app, fetch from API
    setReports([
      {
        class_name: "Class 10-A",
        total_students: 30,
        present: 25,
        absent: 3,
        late: 2,
        attendance_rate: 83.3,
      },
      {
        class_name: "Class 10-B",
        total_students: 28,
        present: 24,
        absent: 2,
        late: 2,
        attendance_rate: 85.7,
      },
    ])
  }

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Attendance Reports</h1>

        <div className="bg-background rounded-lg border border-border p-4 flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">From Date</label>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">To Date</label>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
            />
          </div>
          <button className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark">Generate Report</button>
          <button className="bg-secondary text-white px-4 py-2 rounded hover:bg-secondary-light">Export PDF</button>
        </div>

        <div className="space-y-4">
          {reports.map((report, idx) => (
            <div key={idx} className="bg-background rounded-lg border border-border p-6">
              <h2 className="text-xl font-bold mb-4">{report.class_name}</h2>

              <div className="grid grid-cols-5 gap-4 mb-6">
                <div className="bg-surface p-3 rounded">
                  <p className="text-text-muted text-xs mb-1">Total Students</p>
                  <p className="text-2xl font-bold">{report.total_students}</p>
                </div>
                <div className="bg-success/10 p-3 rounded">
                  <p className="text-text-muted text-xs mb-1">Present</p>
                  <p className="text-2xl font-bold text-success">{report.present}</p>
                </div>
                <div className="bg-error/10 p-3 rounded">
                  <p className="text-text-muted text-xs mb-1">Absent</p>
                  <p className="text-2xl font-bold text-error">{report.absent}</p>
                </div>
                <div className="bg-warning/10 p-3 rounded">
                  <p className="text-text-muted text-xs mb-1">Late</p>
                  <p className="text-2xl font-bold text-warning">{report.late}</p>
                </div>
                <div className="bg-primary/10 p-3 rounded">
                  <p className="text-text-muted text-xs mb-1">Rate</p>
                  <p className="text-2xl font-bold text-primary">{report.attendance_rate.toFixed(1)}%</p>
                </div>
              </div>

              <div className="w-full bg-surface rounded overflow-hidden h-2">
                <div className="bg-primary h-full transition-all" style={{ width: `${report.attendance_rate}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
