"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { User, Mail, Plus } from "lucide-react"

function getSelectedStudentFromStorage() {
  if (typeof window === "undefined") return null
  const raw = localStorage.getItem("selectedStudent")
  return raw ? JSON.parse(raw) : null
}

function setSelectedStudentInStorage(student: any) {
  if (typeof window === "undefined") return
  localStorage.setItem("selectedStudent", JSON.stringify(student))
}

interface Student {
  id: string
  name: string
  email: string
}

export default function StudentProfile() {
  const [students, setStudents] = useState<Student[]>([])
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: "", email: "" })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStudents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch("/api/students")
      if (!response.ok) throw new Error("Failed to fetch students")

      const data = await response.json()
      setStudents(data)

      // restore selected student from storage if still exists
      const stored = getSelectedStudentFromStorage()
      if (stored) {
        const match = data.find((s: any) => String(s.id) === String(stored.id))
        if (match) {
          setSelectedStudent(match)
          return
        }
      }

      // fallback: select the first student (if any) and save to storage
      if (data.length > 0) {
        setSelectedStudent(data[0])
        setSelectedStudentInStorage(data[0])
      } else {
        // no students available
        setSelectedStudent(null)
        localStorage.removeItem("selectedStudent")
      }
    } catch (err) {
      console.error("Error fetching students:", err)
      setError("Failed to load student profile. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStudent.name || !newStudent.email) return

    try {
      setSubmitting(true)
      setError(null)
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStudent),
      })

      if (!response.ok) {
        const text = await response.text().catch(() => "")
        throw new Error("Failed to register: " + text)
      }

      const created = await response.json()

      setNewStudent({ name: "", email: "" })
      setShowRegister(false)

      // refresh list and set the newly created student as selected
      await fetchStudents()
      setSelectedStudent(created)
      setSelectedStudentInStorage(created)
    } catch (err) {
      console.error("Error registering student:", err)
      setError("Failed to register. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-8 py-16">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">My Profile</h1>
            <p className="text-base text-muted-foreground">Manage your account information</p>
          </div>

          {/* Always show quick register button so user can add another student */}
          <div>
            <Button
              onClick={() => setShowRegister(true)}
              className="bg-primary text-primary-foreground font-medium border border-primary hover:bg-primary/90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Register New Student
            </Button>
          </div>
        </div>

        {error && (
          <Card className="p-4 mb-8 bg-destructive/5 border border-destructive/20">
            <p className="font-medium text-destructive">{error}</p>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 border border-border text-center">
            <p className="text-muted-foreground font-medium">Loading profile...</p>
          </Card>
        ) : students.length === 0 ? (
          <div>
            <div className="border border-border bg-card p-12 text-center mb-6">
              <div className="p-4 bg-primary/10 border border-primary inline-block mb-6">
                <User className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">No Profile Found</h2>
              <p className="text-muted-foreground mb-8">Register as a new student to get started</p>
              <Button
                onClick={() => setShowRegister(true)}
                className="bg-primary text-primary-foreground font-medium border border-primary hover:bg-primary/90"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Profile
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Profile Card */}
            {selectedStudent && (
              <div className="border border-border bg-card p-8">
                <div className="flex items-start gap-6">
                  <div className="p-3 bg-primary/10 border border-primary">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-foreground mb-3">{selectedStudent.name}</h2>
                    <p className="text-base text-muted-foreground flex items-center gap-2 mb-2">
                      <Mail className="w-4 h-4" />
                      {selectedStudent.email}
                    </p>
                    <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">
                      Student ID: <span className="font-mono text-foreground">{selectedStudent.id}</span>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Other Students (click to switch) */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center justify-between">
                <span>Registered Students</span>
                <Button
                  size="sm"
                  onClick={() => setShowRegister(true)}
                  className="text-sm bg-background border border-border"
                >
                  + Add
                </Button>
              </h3>

              <div className="space-y-2">
                {students.map((student) => (
                  <div
                    key={student.id}
                    onClick={() => {
                      setSelectedStudent(student)
                      setSelectedStudentInStorage(student)
                    }}
                    className={`p-4 border cursor-pointer transition-all ${
                      selectedStudent?.id === student.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-primary/10 border border-primary">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Register New Student (modal-like area) */}
            {showRegister && (
              <div className="border border-border bg-card p-8">
                <h3 className="text-lg font-bold text-foreground mb-6">Register New Student</h3>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
                      Full Name
                    </label>
                    <Input
                      type="text"
                      placeholder="Enter your full name"
                      value={newStudent.name}
                      onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                      className="bg-background border border-border font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
                      Email Address
                    </label>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={newStudent.email}
                      onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                      className="bg-background border border-border font-medium"
                    />
                  </div>
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 bg-primary text-primary-foreground font-medium border border-primary hover:bg-primary/90"
                    >
                      {submitting ? "Registering..." : "Register"}
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setShowRegister(false)}
                      className="flex-1 bg-background text-foreground border border-border font-medium hover:bg-muted"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
