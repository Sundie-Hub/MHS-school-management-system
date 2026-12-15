"use client";

import { MoreHorizontal, ArrowUpRight } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { type Student, formatDate } from "@/lib/types";

export function StudentTable({ students, onSelect, compact = false }: { students: Student[]; onSelect: (student: Student) => void; compact?: boolean }) {
  return <div className="table-scroll"><table className={`data-table ${compact ? "compact-table" : ""}`}><thead><tr><th>Student name</th><th>Class</th><th>{compact ? "Admission date" : "Parent / Guardian"}</th><th>Status</th><th aria-label="Actions" /></tr></thead><tbody>{students.map(student => <tr key={student.id} onClick={() => onSelect(student)}><td><div className="person-cell"><Avatar name={student.name} src={student.avatar} size={34} /><span><strong>{student.name}</strong><small>{student.studentId}</small></span></div></td><td>{student.className}</td><td>{compact ? formatDate(student.enrolledAt) : student.parent}</td><td><Badge>{student.status}</Badge></td><td><button className="icon-button row-menu" onClick={e => { e.stopPropagation(); onSelect(student); }} aria-label={`View ${student.name}`}><MoreHorizontal size={19} /></button></td></tr>)}</tbody></table></div>;
}

export function RecentStudents({ students, onSelect, onView }: { students: Student[]; onSelect: (student: Student) => void; onView: () => void }) {
  return <section className="card recent-students"><div className="card-heading"><div><h2>Recent students</h2><p>Your latest student enrollments</p></div><button className="text-button" onClick={onView}>View all <ArrowUpRight size={15} /></button></div><StudentTable students={[...students].sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt) || b.id - a.id).slice(0, 5)} compact onSelect={onSelect} /></section>;
}
