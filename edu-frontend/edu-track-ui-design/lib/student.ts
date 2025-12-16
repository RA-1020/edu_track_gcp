export function getSelectedStudent() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("selectedStudent");
  return raw ? JSON.parse(raw) : null;
}

export function setSelectedStudent(student: any) {
  if (typeof window === "undefined") return;
  localStorage.setItem("selectedStudent", JSON.stringify(student));
}
