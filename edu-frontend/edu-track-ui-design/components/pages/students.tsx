"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Users } from "lucide-react"
import { setSelectedStudent } from "@/lib/student"

interface Student {
  id: string
  name: string
  email: string
}

interface StudentsPageProps {
  onSelect?: () => void
}

export default function StudentsPage({ onSelect }: StudentsPageProps) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({ name: "", email: "" })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/students")
      const data = await response.json()
      setStudents(data)
    } catch (error) {
      console.error("Error fetching students:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) return

    try {
      setSubmitting(true)
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        setFormData({ name: "", email: "" })
        await fetchStudents()
      }
    } catch (error) {
      console.error("Error registering student:", error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student)
    if (onSelect) onSelect()
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-lg">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold text-foreground">Students</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Register new student */}
        <Card className="md:col-span-1 p-6 border-2 border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-foreground">Register Student</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Name</label>
              <Input
                type="text"
                placeholder="Enter student name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-card border-border rounded-lg"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">Email</label>
              <Input
                type="email"
                placeholder="Enter student email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-card border-border rounded-lg"
              />
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              {submitting ? "Registering..." : "Register Student"}
            </Button>
          </form>
        </Card>

        {/* List all students */}
        <Card className="md:col-span-2 p-6 border-2 border-border shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-foreground">All Students</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-border">
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Student ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      Loading students...
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                      No students registered yet
                    </td>
                  </tr>
                ) : (
                  students.map((student, index) => (
                    <tr
                      key={student.id}
                      onClick={() => handleSelectStudent(student)}
                      className={`border-b border-border cursor-pointer ${
                        index % 2 === 0 ? "bg-muted/30" : "bg-transparent"
                      } hover:bg-secondary/10 transition-colors`}
                    >
                      <td className="px-4 py-3 text-sm text-foreground font-mono">
                        {student.id}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground font-medium">
                        {student.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-foreground">
                        {student.email}
                      </td>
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
