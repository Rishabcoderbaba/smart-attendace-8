"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface Student {
  id: string
  name: string
  email: string
}

interface AttendanceRecord {
  student_id: string
  status: "present" | "absent" | "late"
}

export default function TeacherAttendancePage() {
  const [students, setStudents] = useState<Student[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord>>({})
  const [selectedClass, setSelectedClass] = useState("")
  const [loading, setLoading] = useState(false)

  const handleStatusChange = (studentId: string, status: "present" | "absent" | "late") => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: { student_id: studentId, status },
    }))
  }

  const handleSubmit = async () => {
    if (!selectedClass) {
      alert("Please select a class")
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("sb_access_token")
      const today = new Date().toISOString().split("T")[0]

      for (const [studentId, record] of Object.entries(attendanceRecords)) {
        await fetch("/api/attendance", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            user_id: studentId,
            class_id: selectedClass,
            attendance_date: today,
            status: record.status,
          }),
        })
      }

      alert("Attendance marked successfully")
      setAttendanceRecords({})
    } catch (error) {
      console.error("Error marking attendance:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Mark Attendance</h1>

        <div className="bg-background rounded-lg border border-border p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Select Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full max-w-xs"
            >
              <option value="">Choose a class...</option>
              <option value="class1">Class 10-A</option>
              <option value="class2">Class 10-B</option>
            </select>
          </div>

          {selectedClass && (
            <>
              <div className="space-y-2 mb-6">
                {[
                  { id: "1", name: "John Smith" },
                  { id: "2", name: "Jane Doe" },
                  { id: "3", name: "Bob Johnson" },
                ].map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-surface rounded">
                    <span className="font-medium">{student.name}</span>
                    <div className="flex gap-2">
                      {(["present", "absent", "late"] as const).map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(student.id, status)}
                          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                            attendanceRecords[student.id]?.status === status
                              ? status === "present"
                                ? "bg-success text-white"
                                : status === "late"
                                  ? "bg-warning text-white"
                                  : "bg-error text-white"
                              : "bg-border text-text hover:bg-surface-dark"
                          }`}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Attendance"}
              </button>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
