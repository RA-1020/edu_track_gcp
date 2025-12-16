"use client"

import { useState } from "react"
import StudentDashboard from "@/components/pages/student-dashboard"
import StudentProfile from "@/components/pages/student-profile"
import StudentCourses from "@/components/pages/student-courses"
import StudentNavigation from "@/components/student-navigation"

export default function Home() {
  const [currentPage, setCurrentPage] = useState("dashboard")

  const renderPage = () => {
    switch (currentPage) {
      case "profile":
        return <StudentProfile />
      case "courses":
        return <StudentCourses />
      default:
        return <StudentDashboard onPageChange={setCurrentPage} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <StudentNavigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="overflow-auto">{renderPage()}</main>
    </div>
  )
}
