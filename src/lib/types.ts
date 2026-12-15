export type View = "Dashboard" | "Students" | "Teachers" | "Classes" | "Attendance" | "Exams & Results" | "Fees & Payments" | "Reports" | "Calendar" | "Messages" | "Settings";

export interface Student {
  id: number; studentId: string; name: string; email: string; className: string; gender: string;
  dob: string; parent: string; phone: string; status: string; avatar: string; enrolledAt: string;
}
export interface Teacher { id: number; name: string; email: string; subject: string; phone: string; avatar: string; status: string; }
export interface SchoolClass { id: number; name: string; grade: number; section: string; teacher: string; room: string; capacity: number; }
export interface Attendance { id: number; studentId: number; date: string; status: string; }
export interface AttendanceDay { date: string; present: number; absent: number; late: number; }
export interface SchoolEvent { id: number; title: string; date: string; time: string; type: string; location: string; description: string; }
export interface Payment { id: number; studentId: number; amount: number; dueDate: string; status: string; description: string; }
export interface Exam { id: number; name: string; subject: string; className: string; date: string; totalMarks: number; status: string; }
export interface Message { id: number; sender: string; subject: string; body: string; time: string; read: boolean; avatar: string; }
export interface SchoolSettings { id: number; schoolName: string; email: string; phone: string; address: string; academicYear: string; adminName: string; }
export interface SchoolData {
  students: Student[]; teachers: Teacher[]; classes: SchoolClass[]; attendance: Attendance[];
  attendanceHistory: AttendanceDay[]; events: SchoolEvent[]; payments: Payment[];
  exams: Exam[]; messages: Message[]; settings: SchoolSettings;
}
export type Mutate = (action: string, payload: Record<string, unknown>) => Promise<boolean>;
export type Dialog = { type: "student" | "teacher" | "class" | "event" | "exam" | "message" | "help" | "student-detail"; item?: Student | Teacher | SchoolClass | SchoolEvent | Exam } | null;

export function dateKey(date = new Date()): string { return date.toISOString().slice(0, 10); }
export function offsetDate(offset: number, base = new Date()): string { const date = new Date(base); date.setDate(date.getDate() + offset); return dateKey(date); }
export function schoolDate(): string { const date = new Date(); if (date.getDay() === 6) date.setDate(date.getDate() - 1); if (date.getDay() === 0) date.setDate(date.getDate() - 2); return dateKey(date); }
export function formatDate(date: string, options?: Intl.DateTimeFormatOptions): string { return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", options ?? { month: "short", day: "numeric", year: "numeric" }); }
export function money(amount: number): string { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount); }
export function initials(name: string): string { return name.split(" ").map(n => n[0]).slice(0, 2).join(""); }
export function downloadCSV(name: string, rows: (string | number)[][]): void {
  const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a"); a.href = url; a.download = `${name}.csv`; a.click(); URL.revokeObjectURL(url);
}
