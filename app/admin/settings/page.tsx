"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    faceRecognitionThreshold: 0.6,
    lateArrivalMinutes: 10,
    lowAttendancePercent: 75,
    enableFaceRecognition: true,
    enableNotifications: true,
  })
  const [saved, setSaved] = useState(false)

  const handleChange = (key: string, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }))
    setSaved(false)
  }

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error("Error saving settings:", error)
    }
  }

  return (
    <DashboardLayout userRole="admin">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">System Settings</h1>

        <div className="bg-background rounded-lg border border-border p-6 space-y-6">
          {/* Face Recognition Settings */}
          <div className="border-b border-border pb-6">
            <h2 className="text-xl font-bold mb-4">Face Recognition</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Enable Face Recognition</label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableFaceRecognition}
                    onChange={(e) => handleChange("enableFaceRecognition", e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Allow face recognition for attendance</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Face Recognition Threshold: {settings.faceRecognitionThreshold.toFixed(2)}
                </label>
                <input
                  type="range"
                  min="0.3"
                  max="0.9"
                  step="0.05"
                  value={settings.faceRecognitionThreshold}
                  onChange={(e) => handleChange("faceRecognitionThreshold", Number.parseFloat(e.target.value))}
                  className="w-full"
                />
                <p className="text-xs text-text-muted mt-1">
                  Higher values = stricter matching (lower false positives)
                </p>
              </div>
            </div>
          </div>

          {/* Attendance Settings */}
          <div className="border-b border-border pb-6">
            <h2 className="text-xl font-bold mb-4">Attendance Rules</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Late Arrival Threshold (minutes)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={settings.lateArrivalMinutes}
                  onChange={(e) => handleChange("lateArrivalMinutes", Number.parseInt(e.target.value))}
                  className="w-full max-w-xs"
                />
                <p className="text-xs text-text-muted mt-1">After this many minutes, attendance is marked as 'late'</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Low Attendance Alert Threshold (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={settings.lowAttendancePercent}
                  onChange={(e) => handleChange("lowAttendancePercent", Number.parseInt(e.target.value))}
                  className="w-full max-w-xs"
                />
                <p className="text-xs text-text-muted mt-1">
                  Notify when student attendance falls below this percentage
                </p>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="pb-6">
            <h2 className="text-xl font-bold mb-4">Notifications</h2>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableNotifications}
                onChange={(e) => handleChange("enableNotifications", e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">Enable system notifications</span>
            </label>
          </div>

          {/* Save Button */}
          <div className="flex gap-3 pt-6 border-t border-border">
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-primary text-white rounded hover:bg-primary-dark font-medium"
            >
              Save Settings
            </button>
            {saved && (
              <div className="flex items-center gap-2 text-success">
                <span>✓</span>
                <span className="text-sm">Settings saved successfully</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
