"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, User } from "lucide-react"
import { getSelectedStudent as getSelectedStudentFromLib } from "@/lib/student"

interface Enrollment {
  id: string
  student_id: string | number
  course_id: string | number
  course_title?: string
}

interface Course {
  id: string | number
  title: string
}

interface DashboardStats {
  enrolledCount: number
  availableCourses: number
}

interface StudentDashboardProps {
  onPageChange?: (page: string) => void
}

export default function StudentDashboard({ onPageChange }: StudentDashboardProps) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [studentEnrollments, setStudentEnrollments] = useState<Enrollment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [stats, setStats] = useState<DashboardStats>({ enrolledCount: 0, availableCourses: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedStudentId, setSelectedStudentId] = useState<string | number | null>(null)

  useEffect(() => {
    const s = getSelectedStudentFromLib()
    if (s?.id) setSelectedStudentId(s.id)

    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const [enrollResponse, courseResponse] = await Promise.all([
        fetch("/api/enrollments"),
        fetch("/api/courses"),
      ])

      if (!enrollResponse.ok || !courseResponse.ok) throw new Error("Failed to fetch data")

      const enrollmentsData: Enrollment[] = await enrollResponse.json()
      const coursesData: Course[] = await courseResponse.json()

      setEnrollments(enrollmentsData)
      setCourses(coursesData)

      const sId =
        selectedStudentId ??
        JSON.parse(localStorage.getItem("selectedStudent") || "null")?.id

      const filtered = sId
        ? enrollmentsData.filter((e) => String(e.student_id) === String(sId))
        : []

      // Fix course titles
      const mapped = filtered.map((e) => ({
        ...e,
        course_title:
          e.course_title ||
          coursesData.find((c) => String(c.id) === String(e.course_id))?.title ||
          `Course ${e.course_id}`,
      }))

      setStudentEnrollments(mapped)

      setStats({
        enrolledCount: mapped.length,
        availableCourses: coursesData.length,
      })
    } catch (err) {
      console.error("Dashboard Error:", err)
      setError("Failed to load dashboard data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = (courseId: string | number) => {
    localStorage.setItem("selectedCourseId", String(courseId))
    onPageChange?.("courses")
  }

  const noStudentSelected = !selectedStudentId

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-8 py-16">
        <div className="mb-16">
          <h1 className="text-4xl font-bold text-foreground mb-2">Welcome back</h1>
          <p className="text-base text-muted-foreground">Continue your learning journey</p>
        </div>

        {error && (
          <Card className="p-4 mb-8 bg-destructive/5 border border-destructive/20">
            <p className="text-destructive font-medium">{error}</p>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 border border-border">
            <div className="text-center text-muted-foreground">Loading dashboard...</div>
          </Card>
        ) : noStudentSelected ? (
          

          <Card className="p-12 border text-center">
            <p className="text-xl font-semibold text-foreground mb-2">No student selected</p>
            <p className="text-muted-foreground">
              Please select a student from the Students page to view dashboard data.
            </p>
          </Card>
        ) : (
          
          
          <>
            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              <div className="p-8 border border-border bg-card hover:border-primary/50 transition-colors">
                <p className="text-xs font-semibold text-muted-foreground mb-4 uppercase tracking-wide">
                  Enrolled Courses
                </p>
                <p className="text-5xl font-bold text-foreground">{stats.enrolledCount}</p>
              </div>

              <div className="p-8 border border-border bg-card hover:border-primary/50 transition-colors">
                <p className="text-xs font-semibold text-muted-foreground mb-4 uppercase tracking-wide">
                  Available Courses
                </p>
                <p className="text-5xl font-bold text-primary">{stats.availableCourses}</p>
              </div>

              <div className="p-8 border border-border bg-card hover:border-primary/50 transition-colors">
                <p className="text-xs font-semibold text-muted-foreground mb-4 uppercase tracking-wide">Progress</p>
                <p className="text-5xl font-bold text-accent">
                  {Math.round((stats.enrolledCount / Math.max(stats.availableCourses, 1)) * 100)}%
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-foreground mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  onClick={() => onPageChange?.("courses")}
                  className="p-8 border border-border bg-card hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Browse Courses</h3>
                  <p className="text-sm text-muted-foreground">Discover and enroll in new courses</p>
                </div>

                <div
                  onClick={() => onPageChange?.("profile")}
                  className="p-8 border border-border bg-card hover:border-accent/50 hover:bg-accent/5 transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <User className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">View Profile</h3>
                  <p className="text-sm text-muted-foreground">Update your account settings</p>
                </div>
              </div>
            </div>

            {/* Your Courses Section */}
            {studentEnrollments.length > 0 ? (
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-6">Your Courses</h2>
                <div className="space-y-2">
                  {studentEnrollments.slice(0, 3).map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="flex items-center justify-between p-4 border border-border bg-card hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <BookOpen className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium text-foreground">
                            {enrollment.course_title}
                          </p>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide">In Progress</p>
                        </div>
                      </div>

                      <Button
                        variant="outline"
                        className="text-sm bg-transparent border border-border"
                        onClick={() => handleContinue(enrollment.course_id)}
                      >
                        Continue
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Card className="p-6 border border-border text-center">
                <p className="text-muted-foreground">You are not enrolled in any courses yet.</p>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
