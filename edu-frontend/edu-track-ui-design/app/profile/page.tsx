"use client";

import { useEffect, useState } from "react";
import { getSelectedStudent } from "@/lib/student";
import StudentsPage from "@/components/pages/students";
import StudentProfilePage from "@/components/pages/student-profile";

export default function ProfilePage() {
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  useEffect(() => {
    const s = getSelectedStudent();
    setSelectedStudent(s);
  }, []);

  if (!selectedStudent) {
    return <StudentsPage onSelect={() => window.location.reload()} />;
  }

  return <StudentProfilePage />;
}
