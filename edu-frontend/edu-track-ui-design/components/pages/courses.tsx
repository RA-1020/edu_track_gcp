"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { BookOpen } from "lucide-react"

interface Course {
  id: string
  title: string
  description: string
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const response = await fetch("http://35.224.247.180:5000/courses")
      const data = await response.json()
      setCourses(data)
    } catch (error) {
      console.error("Error fetching courses:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-accent/10 rounded-lg">
          <BookOpen className="w-8 h-8 text-accent" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Courses</h1>
      </div>

      <Card className="p-6 border-2 border-border shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-border">
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Course ID</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Title</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Description</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    Loading courses...
                  </td>
                </tr>
              ) : courses.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                    No courses available
                  </td>
                </tr>
              ) : (
                courses.map((course, index) => (
                  <tr
                    key={course.id}
                    className={`border-b border-border ${
                      index % 2 === 0 ? "bg-muted/30" : "bg-transparent"
                    } hover:bg-secondary/10 transition-colors`}
                  >
                    <td className="px-4 py-3 text-sm text-foreground font-mono">{course.id}</td>
                    <td className="px-4 py-3 text-sm text-foreground font-semibold">{course.title}</td>
                    <td className="px-4 py-3 text-sm text-foreground">{course.description}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
