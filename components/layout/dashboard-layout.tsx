"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Sidebar from "./sidebar"

export default function DashboardLayout({
  children,
  userRole,
}: {
  children: React.ReactNode
  userRole: "admin" | "teacher" | "student"
}) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = async () => {
    localStorage.removeItem("sb_access_token")
    localStorage.removeItem("sb_refresh_token")
    router.push("/")
  }

  return (
    <div className="flex h-screen bg-surface">
      {/* Sidebar */}
      <Sidebar role={userRole} isOpen={sidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-background border-b border-border sticky top-0 z-40">
          <div className="flex items-center justify-between px-6 py-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-text-muted hover:text-text">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <button onClick={handleLogout} className="px-4 py-2 bg-error text-white rounded text-sm hover:bg-error/90">
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
