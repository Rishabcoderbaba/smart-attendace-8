"use client"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface Student {
  id: string
  name: string
  email: string
  phone: string
  face_registered: boolean
  class_id: string
  profile_photo_url?: string
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    // Mock data - in real app, fetch from API
    setStudents([
      {
        id: "1",
        name: "John Smith",
        email: "john@school.com",
        phone: "+1-555-0101",
        face_registered: true,
        class_id: "class1",
        profile_photo_url: "/diverse-student-studying.png",
      },
      {
        id: "2",
        name: "Jane Doe",
        email: "jane@school.com",
        phone: "+1-555-0102",
        face_registered: true,
        class_id: "class1",
        profile_photo_url: "/diverse-students-studying.png",
      },
      {
        id: "3",
        name: "Bob Johnson",
        email: "bob@school.com",
        phone: "+1-555-0103",
        face_registered: false,
        class_id: "class1",
        profile_photo_url: "/diverse-students-studying.png",
      },
    ])
  }

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Students</h1>

        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 max-w-md"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student) => (
            <div
              key={student.id}
              onClick={() => setSelectedStudent(student)}
              className="bg-background rounded-lg border border-border p-4 cursor-pointer hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-3 mb-3">
                <img
                  src={student.profile_photo_url || "/placeholder.svg?height=50&width=50"}
                  alt={student.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-bold">{student.name}</h3>
                  <p className="text-xs text-text-muted">{student.email}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <p className="text-text-muted">{student.phone}</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted">Face Recognition:</span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${
                      student.face_registered ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                    }`}
                  >
                    {student.face_registered ? "Registered" : "Not Registered"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Student Detail Modal */}
        {selectedStudent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-background rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold">Student Details</h2>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-text-muted hover:text-text text-2xl leading-none"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <img
                  src={selectedStudent.profile_photo_url || "/placeholder.svg"}
                  alt={selectedStudent.name}
                  className="w-24 h-24 rounded-full object-cover mx-auto"
                />

                <div>
                  <p className="text-sm text-text-muted">Name</p>
                  <p className="font-medium">{selectedStudent.name}</p>
                </div>

                <div>
                  <p className="text-sm text-text-muted">Email</p>
                  <p className="font-medium">{selectedStudent.email}</p>
                </div>

                <div>
                  <p className="text-sm text-text-muted">Phone</p>
                  <p className="font-medium">{selectedStudent.phone}</p>
                </div>

                <div>
                  <p className="text-sm text-text-muted">Face Recognition</p>
                  <p className={`font-medium ${selectedStudent.face_registered ? "text-success" : "text-warning"}`}>
                    {selectedStudent.face_registered ? "Registered" : "Not Registered"}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
