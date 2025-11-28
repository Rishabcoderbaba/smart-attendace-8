"use client"

import type React from "react"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface Class {
  id: string
  class_name: string
  subject: string
  teacher_id: string
  teacher?: { name: string; email: string }
  schedule?: string
  created_at: string
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    class_name: "",
    subject: "",
    teacher_id: "",
    schedule: "",
  })
  const [teachers, setTeachers] = useState<Array<{ id: string; name: string }>>([])

  useEffect(() => {
    fetchClasses()
    fetchTeachers()
  }, [])

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("sb_access_token")
      const response = await fetch("/api/classes", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setClasses(data)
    } catch (error) {
      console.error("Error fetching classes:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("sb_access_token")
      const response = await fetch("/api/users?role=teacher", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setTeachers(data)
    } catch (error) {
      console.error("Error fetching teachers:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem("sb_access_token")
      const response = await fetch("/api/classes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({ class_name: "", subject: "", teacher_id: "", schedule: "" })
        setShowForm(false)
        fetchClasses()
      }
    } catch (error) {
      console.error("Error creating class:", error)
    }
  }

  const handleDelete = async (classId: string) => {
    if (!confirm("Are you sure you want to delete this class?")) return

    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch(`/api/classes/${classId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchClasses()
    } catch (error) {
      console.error("Error deleting class:", error)
    }
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Classes Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark"
          >
            {showForm ? "Cancel" : "+ Create Class"}
          </button>
        </div>

        {showForm && (
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Create New Class</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Class Name</label>
                  <input
                    type="text"
                    value={formData.class_name}
                    onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
                    placeholder="e.g., Class 10-A"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Mathematics"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Teacher</label>
                  <select
                    value={formData.teacher_id}
                    onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
                    required
                  >
                    <option value="">Select a teacher...</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Schedule</label>
                  <input
                    type="text"
                    value={formData.schedule}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    placeholder="e.g., Mon, Wed, Fri 9:00 AM"
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark">
                Create Class
              </button>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <div key={cls.id} className="bg-background rounded-lg border border-border p-4">
              <h3 className="text-lg font-bold mb-2">{cls.class_name}</h3>
              <p className="text-text-muted text-sm mb-1">Subject: {cls.subject}</p>
              <p className="text-text-muted text-sm mb-1">Teacher: {cls.teacher?.name || "Unassigned"}</p>
              {cls.schedule && <p className="text-text-muted text-sm mb-4">Schedule: {cls.schedule}</p>}
              <button
                onClick={() => handleDelete(cls.id)}
                className="text-error hover:text-error/80 text-sm font-medium"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {classes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted">No classes created yet</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
