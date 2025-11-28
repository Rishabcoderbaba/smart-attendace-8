"use client"

import type React from "react"

import { useState, useEffect } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface CorrectionRequest {
  id: string
  attendance_date: string
  old_status: string
  new_status_requested: string
  reason: string
  status: "pending" | "approved" | "rejected"
  rejected_reason?: string
  proof_file_url?: string
  created_at: string
}

export default function CorrectionsPage() {
  const [corrections, setCorrections] = useState<CorrectionRequest[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    attendance_id: "",
    new_status: "present",
    reason: "",
    proof_file_url: "",
  })

  useEffect(() => {
    fetchCorrections()
  }, [])

  const fetchCorrections = async () => {
    // Mock data - in real app, fetch from API
    setCorrections([
      {
        id: "1",
        attendance_date: "2024-01-15",
        old_status: "absent",
        new_status_requested: "present",
        reason: "Was present but system missed due to camera issue",
        status: "pending",
        created_at: "2024-01-16",
      },
      {
        id: "2",
        attendance_date: "2024-01-14",
        old_status: "late",
        new_status_requested: "present",
        reason: "Doctor appointment (medical leave)",
        status: "approved",
        created_at: "2024-01-15",
      },
    ])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const token = localStorage.getItem("sb_access_token")
      const response = await fetch("/api/corrections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setFormData({
          attendance_id: "",
          new_status: "present",
          reason: "",
          proof_file_url: "",
        })
        setShowForm(false)
        fetchCorrections()
      }
    } catch (error) {
      console.error("Error submitting correction:", error)
    }
  }

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Correction Requests</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark"
          >
            {showForm ? "Cancel" : "+ Request Correction"}
          </button>
        </div>

        {showForm && (
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Request Attendance Correction</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-warning/10 border border-warning text-warning text-sm p-3 rounded">
                Provide supporting documents or evidence for your correction request
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Select Attendance Record</label>
                <select
                  value={formData.attendance_id}
                  onChange={(e) => setFormData({ ...formData, attendance_id: e.target.value })}
                  required
                >
                  <option value="">Choose a record...</option>
                  <option value="1">Jan 15, 2024 - Physics (Absent)</option>
                  <option value="2">Jan 14, 2024 - Mathematics (Late)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Request Change To</label>
                <select
                  value={formData.new_status}
                  onChange={(e) => setFormData({ ...formData, new_status: e.target.value })}
                >
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Reason</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Explain why you're requesting this correction..."
                  className="w-full h-24"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Upload Proof (Optional)</label>
                <input
                  type="file"
                  onChange={(e) => {
                    // In real app, upload to storage and get URL
                    if (e.target.files?.[0]) {
                      setFormData({
                        ...formData,
                        proof_file_url: URL.createObjectURL(e.target.files[0]),
                      })
                    }
                  }}
                  accept=".pdf,.doc,.docx,.jpg,.png"
                />
              </div>

              <button type="submit" className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark">
                Submit Request
              </button>
            </form>
          </div>
        )}

        <div className="space-y-3">
          {corrections.map((correction) => (
            <div key={correction.id} className="bg-background rounded-lg border border-border p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-bold">{correction.attendance_date}</p>
                  <p className="text-sm text-text-muted">
                    {correction.old_status} → {correction.new_status_requested}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded text-xs font-medium ${
                    correction.status === "pending"
                      ? "bg-warning/10 text-warning"
                      : correction.status === "approved"
                        ? "bg-success/10 text-success"
                        : "bg-error/10 text-error"
                  }`}
                >
                  {correction.status.toUpperCase()}
                </span>
              </div>

              <p className="text-sm mb-2">{correction.reason}</p>

              {correction.status === "rejected" && correction.rejected_reason && (
                <div className="bg-error/10 border border-error text-error text-sm p-2 rounded mt-2">
                  <p className="font-medium">Rejection Reason:</p>
                  <p>{correction.rejected_reason}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {corrections.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted">No correction requests yet</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
