"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserCheck } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Student {
  id: string
  name: string
}

interface Course {
  id: string
  title: string
}

interface Enrollment {
  id: string
  student_id: string
  course_id: string
}

export default function EnrollmentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({ studentId: "", courseId: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([fetchStudents(), fetchCourses(), fetchEnrollments()])
  }, [])

  const fetchStudents = async () => {
    try {
      const response = await fetch("http://35.238.64.165:5000/students")
      const data = await response.json()
      setStudents(data)
    } catch (error) {
      console.error("Error fetching students:", error)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await fetch("http://35.224.247.180:5000/courses")
      const data = await response.json()
      setCourses(data)
    } catch (error) {
      console.error("Error fetching courses:", error)
    }
  }

  const fetchEnrollments = async () => {
    try {
      setLoading(true)
      const response = await fetch("http://35.225.49.141:5000/enrollments")
      const data = await response.json()
      setEnrollments(data)
    } catch (error) {
      console.error("Error fetching enrollments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.studentId || !formData.courseId) return

    try {
      setSubmitting(true)
      const response = await fetch("http://35.225.49.141:5000/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_id: formData.studentId,
          course_id: formData.courseId,
        }),
      })
      if (response.ok) {
        setFormData({ studentId: "", courseId: "" })
        await fetchEnrollments()
      }
    } catch (error) {
      console.error("Error creating enrollment:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const getStudentName = (studentId: string) => {
    return students.find((s) => s.id === studentId)?.name || studentId
  }

  const getCourseName = (courseId: string) => {
    return courses.find((c) => c.id === courseId)?.title || courseId
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-secondary/10 rounded-lg">
          <UserCheck className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Enrollments</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 p-6 border-2 border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-foreground">Enroll Student</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Select Student</label>
              <Select
                value={formData.studentId}
                onValueChange={(value) => setFormData({ ...formData, studentId: value })}
              >
                <SelectTrigger className="bg-card border-border">
                  <SelectValue placeholder="Choose a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Select Course</label>
              <Select
                value={formData.courseId}
                onValueChange={(value) => setFormData({ ...formData, courseId: value })}
              >
                <SelectTrigger className="bg-card border-border">
                  <SelectValue placeholder="Choose a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
            >
              {submitting ? "Enrolling..." : "Enroll Student"}
            </Button>
          </form>
        </Card>

        <Card className="md:col-span-2 p-6 border-2 border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-foreground">Enrollment Records</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Enrollment ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Student</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Course</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      Loading enrollments...
                    </td>
                  </tr>
                ) : enrollments.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      No enrollments yet
                    </td>
                  </tr>
                ) : (
                  enrollments.map((enrollment, index) => (
                    <tr
                      key={enrollment.id}
                      className={`border-b border-border ${
                        index % 2 === 0 ? "bg-muted/30" : "bg-transparent"
                      } hover:bg-secondary/10 transition-colors`}
                    >
                      <td className="px-4 py-3 text-sm text-foreground font-mono">{enrollment.id}</td>
                      <td className="px-4 py-3 text-sm text-foreground font-medium">
                        {getStudentName(enrollment.student_id)}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">{getCourseName(enrollment.course_id)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}
