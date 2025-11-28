"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Sidebar({
  role,
  isOpen,
}: {
  role: "admin" | "teacher" | "student"
  isOpen: boolean
}) {
  const pathname = usePathname()

  const adminLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/admin/users", label: "Users", icon: "👥" },
    { href: "/admin/classes", label: "Classes", icon: "🎓" },
    { href: "/admin/attendance", label: "Attendance", icon: "✅" },
    { href: "/admin/corrections", label: "Corrections", icon: "🔧" },
    { href: "/admin/analytics", label: "Analytics", icon: "📈" },
    { href: "/admin/settings", label: "Settings", icon: "⚙️" },
  ]

  const teacherLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/teacher/attendance", label: "Mark Attendance", icon: "✅" },
    { href: "/teacher/face-recognition", label: "Face Recognition", icon: "📸" },
    { href: "/teacher/students", label: "My Students", icon: "👥" },
    { href: "/teacher/reports", label: "Reports", icon: "📄" },
  ]

  const studentLinks = [
    { href: "/dashboard", label: "Dashboard", icon: "📊" },
    { href: "/student/attendance", label: "My Attendance", icon: "✅" },
    { href: "/student/face-registration", label: "Face Registration", icon: "📸" },
    { href: "/student/corrections", label: "Request Correction", icon: "🔧" },
    { href: "/student/profile", label: "Profile", icon: "👤" },
  ]

  const links = role === "admin" ? adminLinks : role === "teacher" ? teacherLinks : studentLinks

  return (
    <aside
      className={`bg-primary text-white transition-all duration-300 ${
        isOpen ? "w-64" : "w-20"
      } fixed h-screen overflow-y-auto`}
    >
      <div className="p-4">
        <div className="font-bold text-lg mb-8 truncate">{isOpen ? "Smart Attendance" : "SA"}</div>

        <nav className="space-y-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-2 rounded transition-colors ${
                pathname === link.href ? "bg-primary-light" : "hover:bg-primary-dark"
              }`}
              title={!isOpen ? link.label : undefined}
            >
              <span className="text-xl">{link.icon}</span>
              {isOpen && <span className="text-sm">{link.label}</span>}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  )
}
