import { db } from "@/db";
import { students, teachers, classes, attendance, events, payments, exams, messages, settings } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { asc, desc, eq, count } from "drizzle-orm";
import { schoolDate, type SchoolData } from "@/lib/types";

export async function getSchoolData(date = schoolDate()): Promise<SchoolData> {
  await ensureSeed();
  const [studentRows, teacherRows, classRows, attendanceRows, historyRows, eventRows, paymentRows, examRows, messageRows, settingsRows] = await Promise.all([
    db.select().from(students).orderBy(asc(students.id)),
    db.select().from(teachers).orderBy(asc(teachers.id)),
    db.select().from(classes).orderBy(asc(classes.id)),
    db.select().from(attendance).where(eq(attendance.date, date)),
    db.select({ date: attendance.date, status: attendance.status, count: count() }).from(attendance).groupBy(attendance.date, attendance.status).orderBy(asc(attendance.date)),
    db.select().from(events).orderBy(asc(events.date)),
    db.select().from(payments).orderBy(asc(payments.id)),
    db.select().from(exams).orderBy(asc(exams.date)),
    db.select().from(messages).orderBy(desc(messages.id)),
    db.select().from(settings).limit(1),
  ]);
  const history = new Map<string, { date: string; present: number; absent: number; late: number }>();
  for (const row of historyRows) {
    const day = history.get(row.date) ?? { date: row.date, present: 0, absent: 0, late: 0 };
    if (row.status === "Present") day.present = row.count;
    if (row.status === "Absent") day.absent = row.count;
    if (row.status === "Late") day.late = row.count;
    history.set(row.date, day);
  }
  return { students: studentRows, teachers: teacherRows, classes: classRows, attendance: attendanceRows, attendanceHistory: [...history.values()], events: eventRows, payments: paymentRows, exams: examRows, messages: messageRows, settings: settingsRows[0] };
}
