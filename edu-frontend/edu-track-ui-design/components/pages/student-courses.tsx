"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Check } from "lucide-react"

interface Course {
  id: string
  title: string
  description: string
}

interface Enrollment {
  student_id: string
  course_id: string
}

function getSelectedStudentFromStorage() {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem("selectedStudent")
  return raw ? JSON.parse(raw) : null
}

export default function StudentCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [enrollingCourseId, setEnrollingCourseId] = useState<string | null>(null)
  const [studentId, setStudentId] = useState<string>("")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const stored = getSelectedStudentFromStorage()
    if (stored) {
      setStudentId(stored.id)
    }
    fetchData(stored?.id)
  }, [])

  const fetchData = async (activeStudentId?: string) => {
    try {
      setLoading(true)
      setError(null)

      const [coursesRes, enrollmentsRes] = await Promise.all([
        fetch("/api/courses"),
        fetch("/api/enrollments"),
      ])

      if (!coursesRes.ok || !enrollmentsRes.ok) {
        throw new Error("Failed to fetch data")
      }

      const coursesData = await coursesRes.json()
      const enrollmentsData = await enrollmentsRes.json()

      setCourses(coursesData)
      setEnrollments(enrollmentsData)

    } catch (error) {
      console.error("Error fetching data:", error)
      setError("Failed to load courses. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const isEnrolled = (courseId: string) => {
    return enrollments.some(
      (e) => e.course_id === courseId && e.student_id === studentId
    )
  }

  const handleEnroll = async (courseId: string) => {
    if (!studentId) {
      alert("Please select or create a student profile first.")
      return
    }

    try {
      setEnrollingCourseId(courseId)

      const response = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: studentId,
          course_id: courseId,
        }),
      })

      if (response.ok) {
        await fetchData(studentId)
      }
    } catch (error) {
      console.error("Error enrolling in course:", error)
    } finally {
      setEnrollingCourseId(null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-8 py-16">
        <div className="mb-16">
          <h1 className="text-5xl font-bold text-foreground mb-3">Available Courses</h1>
          <p className="text-lg text-muted-foreground font-light">
            Explore {courses.length} courses and expand your knowledge
          </p>
        </div>

        {error && (
          <Card className="p-4 mb-8 bg-destructive/5 border border-destructive/20">
            <p className="text-destructive font-medium">{error}</p>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 border border-border">
            <div className="text-center text-muted-foreground">Loading courses...</div>
          </Card>
        ) : courses.length === 0 ? (
          <Card className="p-12 border border-border text-center">
            <div className="text-muted-foreground">No courses available</div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const enrolled = isEnrolled(course.id)
              return (
                <div
                  key={course.id}
                  className="group p-6 bg-card border border-border hover:border-primary transition-colors duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                    {enrolled && <Check className="w-5 h-5 text-accent" />}
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-3 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">{course.description}</p>
                  <Button
                    onClick={() => handleEnroll(course.id)}
                    disabled={enrolled || enrollingCourseId === course.id}
                    className={`w-full text-sm transition-all ${
                      enrolled
                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                        : "bg-primary text-primary-foreground hover:bg-primary/90"
                    }`}
                  >
                    {enrolled ? (
                      <>
                        <Check className="w-4 h-4 mr-2 inline" />
                        Enrolled
                      </>
                    ) : enrollingCourseId === course.id ? (
                      "Enrolling..."
                    ) : (
                      "Enroll Now"
                    )}
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
