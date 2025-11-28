"use client"

import { useEffect, useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface CorrectionRequest {
  id: string
  user: { name: string; email: string }
  old_status: string
  new_status_requested: string
  reason: string
  status: "pending" | "approved" | "rejected"
  proof_file_url?: string
  created_at: string
}

export default function CorrectionsPage() {
  const [corrections, setCorrections] = useState<CorrectionRequest[]>([])
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending")
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchCorrections()
  }, [filter])

  const fetchCorrections = async () => {
    try {
      const token = localStorage.getItem("sb_access_token")
      const url = `/api/corrections${filter !== "all" ? `?status=${filter}` : ""}`
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setCorrections(data)
    } catch (error) {
      console.error("Error fetching corrections:", error)
    }
  }

  const handleApprove = async (correctionId: string) => {
    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch(`/api/corrections/${correctionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "approved" }),
      })
      fetchCorrections()
    } catch (error) {
      console.error("Error approving correction:", error)
    }
  }

  const handleReject = async (correctionId: string) => {
    const reason = rejectReason[correctionId]
    if (!reason) {
      alert("Please provide a rejection reason")
      return
    }

    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch(`/api/corrections/${correctionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "rejected", rejected_reason: reason }),
      })
      setRejectReason((prev) => {
        const updated = { ...prev }
        delete updated[correctionId]
        return updated
      })
      fetchCorrections()
    } catch (error) {
      console.error("Error rejecting correction:", error)
    }
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Correction Requests</h1>
          <div className="flex gap-2">
            {(["all", "pending", "approved", "rejected"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  filter === status ? "bg-primary text-white" : "bg-surface text-text hover:bg-surface-dark"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {corrections.map((correction) => (
            <div key={correction.id} className="bg-background rounded-lg border border-border p-4">
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div>
                  <p className="text-text-muted text-xs mb-1">Student</p>
                  <p className="font-medium">{correction.user.name}</p>
                  <p className="text-text-muted text-xs">{correction.user.email}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs mb-1">Status Change</p>
                  <p className="font-medium">
                    {correction.old_status} → {correction.new_status_requested}
                  </p>
                  <p className="text-text-muted text-xs">
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        correction.status === "pending"
                          ? "bg-warning/10 text-warning"
                          : correction.status === "approved"
                            ? "bg-success/10 text-success"
                            : "bg-error/10 text-error"
                      }`}
                    >
                      {correction.status.toUpperCase()}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-text-muted text-xs mb-1">Reason</p>
                  <p className="text-sm">{correction.reason}</p>
                </div>
              </div>

              {correction.proof_file_url && (
                <div className="mb-3">
                  <a
                    href={correction.proof_file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary text-xs hover:underline"
                  >
                    View Proof Document
                  </a>
                </div>
              )}

              {correction.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(correction.id)}
                    className="px-3 py-1 bg-success text-white rounded text-sm hover:bg-success/90"
                  >
                    Approve
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      placeholder="Rejection reason..."
                      value={rejectReason[correction.id] || ""}
                      onChange={(e) =>
                        setRejectReason((prev) => ({
                          ...prev,
                          [correction.id]: e.target.value,
                        }))
                      }
                      className="flex-1 text-sm"
                    />
                    <button
                      onClick={() => handleReject(correction.id)}
                      className="px-3 py-1 bg-error text-white rounded text-sm hover:bg-error/90"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {corrections.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted">No {filter !== "all" ? filter : ""} corrections found</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
