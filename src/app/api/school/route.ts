import { db } from "@/db";
import { students, teachers, classes, attendance, events, payments, exams, messages, settings } from "@/db/schema";
import { getSchoolData } from "@/lib/school";
import { eq, sql } from "drizzle-orm";
import { dateKey, schoolDate } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try { return Response.json(await getSchoolData(new URL(request.url).searchParams.get("date") ?? schoolDate())); }
  catch (error) { console.error(error); return Response.json({ error: "Could not load school data." }, { status: 500 }); }
}

function text(value: unknown, fallback = ""): string { return typeof value === "string" ? value.trim() : fallback; }
function required(value: unknown, label: string): string { const result = text(value); if (!result) throw new Error(`${label} is required.`); return result; }
function id(value: unknown): number { const n = Number(value); if (!Number.isInteger(n) || n < 1) throw new Error("Invalid record ID."); return n; }

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = text(body.action);
    const p = body.payload ?? {};
    switch (action) {
      case "save-student": {
        const values = { name: required(p.name, "Student name"), email: required(p.email, "Email"), className: required(p.className, "Class"), gender: text(p.gender, "Female"), dob: text(p.dob), parent: text(p.parent), phone: text(p.phone), status: text(p.status, "Active") };
        if (p.id) await db.update(students).set(values).where(eq(students.id, id(p.id)));
        else await db.insert(students).values({ ...values, studentId: `ST-${Date.now().toString().slice(-8)}`, avatar: "", enrolledAt: dateKey() });
        break;
      }
      case "delete-student": await db.delete(students).where(eq(students.id, id(p.id))); break;
      case "save-teacher": {
        const values = { name: required(p.name, "Teacher name"), email: required(p.email, "Email"), subject: required(p.subject, "Subject"), phone: text(p.phone), status: text(p.status, "Active") };
        if (p.id) await db.update(teachers).set(values).where(eq(teachers.id, id(p.id)));
        else await db.insert(teachers).values(values);
        break;
      }
      case "save-class": {
        const values = { name: required(p.name, "Class name"), grade: Number(p.grade) || 1, section: required(p.section, "Section"), teacher: required(p.teacher, "Teacher"), room: text(p.room), capacity: Number(p.capacity) || 40 };
        if (p.id) await db.update(classes).set(values).where(eq(classes.id, id(p.id)));
        else await db.insert(classes).values(values);
        break;
      }
      case "save-attendance": {
        const date = required(p.date, "Date");
        if (!Array.isArray(p.records) || !p.records.length) throw new Error("Select students to mark attendance.");
        const values = p.records.map((r: { studentId: number; status: string }) => {
          if (!["Present", "Absent", "Late"].includes(r.status)) throw new Error("Invalid attendance status.");
          return { studentId: id(r.studentId), date, status: r.status };
        });
        for (let i = 0; i < values.length; i += 400) await db.insert(attendance).values(values.slice(i, i + 400)).onConflictDoUpdate({ target: [attendance.studentId, attendance.date], set: { status: sql`excluded.status` } });
        break;
      }
      case "save-event": {
        const values = { title: required(p.title, "Event title"), date: required(p.date, "Date"), time: required(p.time, "Time"), type: text(p.type, "Meeting"), location: text(p.location), description: text(p.description) };
        if (p.id) await db.update(events).set(values).where(eq(events.id, id(p.id)));
        else await db.insert(events).values(values);
        break;
      }
      case "delete-event": await db.delete(events).where(eq(events.id, id(p.id))); break;
      case "mark-paid": await db.update(payments).set({ status: "Paid" }).where(eq(payments.id, id(p.id))); break;
      case "save-exam": {
        const values = { name: required(p.name, "Exam name"), subject: required(p.subject, "Subject"), className: required(p.className, "Class"), date: required(p.date, "Date"), totalMarks: Number(p.totalMarks) || 100, status: text(p.status, "Upcoming") };
        if (p.id) await db.update(exams).set(values).where(eq(exams.id, id(p.id)));
        else await db.insert(exams).values(values);
        break;
      }
      case "read-message": await db.update(messages).set({ read: true }).where(eq(messages.id, id(p.id))); break;
      case "read-all-messages": await db.update(messages).set({ read: true }); break;
      case "send-message": await db.insert(messages).values({ sender: "You", subject: required(p.subject, "Subject"), body: `${p.recipient ? `To: ${text(p.recipient)}\n\n` : ""}${required(p.body, "Message")}`, time: dateKey(), read: true, avatar: "" }); break;
      case "save-settings": await db.update(settings).set({ schoolName: required(p.schoolName, "School name"), email: required(p.email, "Email"), phone: text(p.phone), address: text(p.address), academicYear: text(p.academicYear), adminName: required(p.adminName, "Administrator name") }).where(eq(settings.id, 1)); break;
      default: throw new Error("Unknown action.");
    }
    return Response.json(await getSchoolData(action === "save-attendance" ? text(p.date) || schoolDate() : schoolDate()));
  } catch (error) {
    console.error(error);
    return Response.json({ error: error instanceof Error ? error.message : "Something went wrong." }, { status: 400 });
  }
}
