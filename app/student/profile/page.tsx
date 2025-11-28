"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"

interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  class_name: string
  profile_photo_url: string
  face_registered: boolean
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>({
    id: "123",
    name: "John Smith",
    email: "john@school.com",
    phone: "+1-555-0101",
    class_name: "Class 10-A",
    profile_photo_url: "/placeholder.svg?height=200&width=200",
    face_registered: true,
  })

  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState(profile)
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [showPasswordForm, setShowPasswordForm] = useState(false)

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch(`/api/users/${profile.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: editData.name,
          phone: editData.phone,
        }),
      })

      setProfile(editData)
      setIsEditing(false)
    } catch (error) {
      console.error("Error updating profile:", error)
    }
  }

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match")
      return
    }

    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      })

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      setShowPasswordForm(false)
      alert("Password changed successfully")
    } catch (error) {
      console.error("Error changing password:", error)
    }
  }

  return (
    <DashboardLayout userRole="student">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold mb-6">My Profile</h1>

        <div className="space-y-6">
          {/* Profile Photo & Basic Info */}
          <div className="bg-background rounded-lg border border-border p-6">
            <div className="flex gap-6 mb-6">
              <img
                src={profile.profile_photo_url || "/placeholder.svg"}
                alt={profile.name}
                className="w-24 h-24 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="text-text-muted text-sm mb-1">Student ID</p>
                <p className="font-mono text-sm mb-4">{profile.id}</p>
                <button className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark text-sm">
                  Change Photo
                </button>
              </div>
            </div>
          </div>

          {/* Profile Information */}
          <div className="bg-background rounded-lg border border-border p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Personal Information</h2>
              <button
                onClick={() => {
                  setIsEditing(!isEditing)
                  if (isEditing) {
                    setEditData(profile)
                  }
                }}
                className="text-primary hover:text-primary-dark text-sm font-medium"
              >
                {isEditing ? "Cancel" : "Edit"}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                  />
                ) : (
                  <p className="text-sm">{profile.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <p className="text-sm text-text-muted">{profile.email}</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editData.phone}
                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                  />
                ) : (
                  <p className="text-sm">{profile.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Class</label>
                <p className="text-sm text-text-muted">{profile.class_name}</p>
              </div>

              {isEditing && (
                <button
                  onClick={handleSaveProfile}
                  className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark"
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>

          {/* Face Recognition Status */}
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Face Recognition</h2>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-text-muted mb-1">Registration Status</p>
                <p className={`font-medium ${profile.face_registered ? "text-success" : "text-warning"}`}>
                  {profile.face_registered ? "Registered" : "Not Registered"}
                </p>
              </div>
              <a
                href="/student/face-registration"
                className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark text-sm"
              >
                {profile.face_registered ? "Update" : "Register Now"}
              </a>
            </div>
          </div>

          {/* Security */}
          <div className="bg-background rounded-lg border border-border p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Security</h2>
              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="text-primary hover:text-primary-dark text-sm font-medium"
              >
                {showPasswordForm ? "Cancel" : "Change Password"}
              </button>
            </div>

            {showPasswordForm && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Confirm Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value,
                      })
                    }
                  />
                </div>
                <button
                  onClick={handleChangePassword}
                  className="w-full bg-primary text-white py-2 rounded hover:bg-primary-dark"
                >
                  Update Password
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
