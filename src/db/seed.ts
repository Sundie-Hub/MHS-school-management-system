import { db } from "@/db";
import { students, teachers, classes, attendance, events, payments, exams, messages, settings } from "@/db/schema";
import { offsetDate, schoolDate } from "@/lib/types";

const firstNames = ["Olivia", "Noah", "Emma", "Liam", "Ava", "Ethan", "Sophia", "Mason", "Isabella", "Lucas", "Mia", "Oliver", "Amelia", "Elijah", "Harper", "James", "Evelyn", "Benjamin", "Charlotte", "Henry", "Grace", "Jack", "Lily", "Alexander", "Chloe", "Daniel", "Zoe", "Samuel", "Aria", "Leo", "Nora", "Matthew"];
const lastNames = ["Bennett", "Williams", "Thompson", "Anderson", "Martinez", "Taylor", "Johnson", "Wilson", "Davis", "Brown", "Garcia", "Miller", "Lee", "Clark", "Lewis", "Walker", "Hall", "Allen", "Young", "King", "Wright", "Scott", "Green", "Baker", "Adams", "Nelson", "Hill", "Campbell", "Mitchell", "Roberts", "Carter", "Phillips", "Evans", "Turner", "Parker", "Collins", "Edwards", "Stewart", "Morris"];
const subjects = ["Mathematics", "English", "Science", "History", "Geography", "Art", "Physical Education", "Music"];
const portrait = (id: number) => `https://i.pravatar.cc/100?img=${id}`;

let seedPromise: Promise<void> | null = null;
export function ensureSeed(): Promise<void> {
  if (!seedPromise) seedPromise = seed().catch(error => { seedPromise = null; throw error; });
  return seedPromise;
}

async function seed() {
  const existing = await db.select({ id: students.id }).from(students).limit(1);
  if (existing.length) return;
  await db.transaction(async tx => {
    const teacherRows = Array.from({ length: 64 }, (_, i) => ({
      name: i === 0 ? "Sarah Johnson" : i === 1 ? "Michael Chen" : i === 2 ? "Emily Davis" : `${firstNames[(i + 5) % 32]} ${lastNames[(i + 8) % 39]}`,
      email: `teacher${i + 1}@greenwood.edu`, subject: subjects[i % 8], phone: `+1 (555) 300-${String(1000 + i)}`, avatar: i < 8 ? portrait([47, 12, 44, 13, 49, 11, 45, 33][i]) : "", status: "Active",
    }));
    await tx.insert(teachers).values(teacherRows);
    const classRows = Array.from({ length: 32 }, (_, i) => ({ name: `Grade ${Math.floor(i / 4) + 1} ${String.fromCharCode(65 + i % 4)}`, grade: Math.floor(i / 4) + 1, section: String.fromCharCode(65 + i % 4), teacher: teacherRows[i % 64].name, room: `${Math.floor(i / 4) + 1}${String(i % 4 + 1).padStart(2, "0")}`, capacity: 40 }));
    await tx.insert(classes).values(classRows);
    const studentRows = Array.from({ length: 1248 }, (_, i) => {
      const surname = lastNames[(i + Math.floor(i / 32) * 5) % 39];
      const name = `${firstNames[i % 32]} ${surname}`;
      const classIndex = i < 5 ? [28, 21, 24, 16, 29][i] : i % 32;
      return { studentId: `ST-${String(1001 + i)}`, name, email: `${name.toLowerCase().replace(" ", ".")}@student.greenwood.edu`, className: classRows[classIndex].name, gender: i % 2 === 0 ? "Female" : "Male", dob: `${2013 - (i % 8)}-${String(i % 12 + 1).padStart(2, "0")}-${String(i % 27 + 1).padStart(2, "0")}`, parent: `${["Robert", "Jennifer", "David", "Michelle", "Thomas"][i % 5]} ${surname}`, phone: `+1 (555) 400-${String(1000 + i)}`, status: i % 43 === 0 && i > 0 ? "Inactive" : "Active", avatar: i < 8 ? portrait([47, 12, 44, 13, 49, 11, 45, 33][i]) : "", enrolledAt: offsetDate(i < 5 ? -i : -Math.min(120, Math.floor(i / 10) + 5)) };
    });
    const insertedStudents: { id: number }[] = [];
    for (let i = 0; i < studentRows.length; i += 250) insertedStudents.push(...await tx.insert(students).values(studentRows.slice(i, i + 250)).returning({ id: students.id }));
    const today = new Date(`${schoolDate()}T12:00:00`);
    const monday = new Date(today); monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
    const attendanceRows: { studentId: number; date: string; status: string }[] = [];
    for (let week = -1; week <= 0; week++) for (let day = 0; day < 5; day++) {
      const date = offsetDate(week * 7 + day, monday);
      for (let i = 0; i < insertedStudents.length; i++) {
        const n = (i + day * 7 + (week + 1) * 13) % 104;
        const absent = [10, 4, 7, 2, 5][day];
        attendanceRows.push({ studentId: insertedStudents[i].id, date, status: n < absent ? "Absent" : n < absent + 2 ? "Late" : "Present" });
      }
    }
    for (let i = 0; i < attendanceRows.length; i += 400) await tx.insert(attendance).values(attendanceRows.slice(i, i + 400));
    await tx.insert(events).values([
      { title: "Parent–teacher meeting", date: offsetDate(2), time: "09:00 AM – 12:00 PM", type: "Meeting", location: "Main auditorium", description: "Connect with teachers to discuss student progress, achievements, and learning goals for the term." },
      { title: "Annual science fair", date: offsetDate(5), time: "10:00 AM – 02:00 PM", type: "Academic", location: "Science building", description: "Explore student projects and experiments. Families are welcome to join our young scientists." },
      { title: "Inter-school sports day", date: offsetDate(8), time: "08:30 AM – 04:00 PM", type: "Sports", location: "School playground", description: "A day of teamwork, friendly competition, and school spirit. Bring your sports kit and water bottle." },
      { title: "Mid-term examinations", date: offsetDate(12), time: "09:00 AM – 11:00 AM", type: "Academic", location: "Classrooms", description: "Mid-term assessments for grades 1–8. Students should arrive 15 minutes before their exam." },
      { title: "School book club", date: offsetDate(6), time: "03:30 PM – 04:30 PM", type: "Club", location: "Library", description: "Our weekly book club welcomes all readers. This week: sharing our favorite stories." },
      { title: "Staff development day", date: offsetDate(15), time: "09:00 AM – 03:00 PM", type: "Meeting", location: "Conference room", description: "Professional development and collaborative planning for teaching staff." },
      { title: "Spring art exhibition", date: offsetDate(20), time: "11:00 AM – 03:00 PM", type: "Event", location: "Art studio", description: "Celebrate the creativity of our students with an exhibition of artwork from every grade." },
    ]);
    await tx.insert(payments).values(Array.from({ length: 27 }, (_, i) => ({ studentId: insertedStudents[i].id, amount: 4000, dueDate: offsetDate(i % 3 * 5), status: i < 21 ? "Paid" : "Pending", description: "Term tuition fee" })));
    await tx.insert(exams).values([
      { name: "Mathematics mid-term", subject: "Mathematics", className: "Grade 8 A", date: offsetDate(12), totalMarks: 100, status: "Upcoming" },
      { name: "English language assessment", subject: "English", className: "Grade 7 B", date: offsetDate(14), totalMarks: 100, status: "Upcoming" },
      { name: "Science practical", subject: "Science", className: "Grade 6 A", date: offsetDate(16), totalMarks: 50, status: "Upcoming" },
      { name: "History chapter test", subject: "History", className: "Grade 5 C", date: offsetDate(-3), totalMarks: 50, status: "Completed" },
      { name: "Geography quiz", subject: "Geography", className: "Grade 4 A", date: offsetDate(-5), totalMarks: 25, status: "Completed" },
      { name: "Mathematics unit test", subject: "Mathematics", className: "Grade 3 B", date: offsetDate(-7), totalMarks: 100, status: "Completed" },
      { name: "Art portfolio review", subject: "Art", className: "Grade 2 A", date: offsetDate(18), totalMarks: 50, status: "Upcoming" },
      { name: "English reading assessment", subject: "English", className: "Grade 1 A", date: offsetDate(-2), totalMarks: 50, status: "Completed" },
    ]);
    await tx.insert(messages).values([
      { sender: "Sarah Johnson", subject: "Parent–teacher meeting preparations", body: "Hi Alex,\n\nI’ve prepared the progress reports for Grade 1 A. Could you share the meeting schedule with parents before Friday? The reports include academic progress, attendance, and a few personalized learning goals.\n\nThank you!\nSarah", time: offsetDate(0), read: false, avatar: portrait(47) },
      { sender: "Michael Chen", subject: "Science fair volunteers", body: "Hello Alex,\n\nWe’re looking for two more volunteers to help with the annual science fair. The event will run from 10 AM to 2 PM in the science building. Please let me know if you can recommend anyone from the parent community.\n\nBest,\nMichael", time: offsetDate(0), read: false, avatar: portrait(12) },
      { sender: "Emily Davis", subject: "Updated class timetable", body: "Hi Alex,\n\nThe updated timetable for Grade 3 is ready. We’ve added an extra reading session on Wednesdays to support our literacy goals. Please find the changes in the Classes section.\n\nThanks,\nEmily", time: offsetDate(-1), read: false, avatar: portrait(44) },
      { sender: "James Wilson", subject: "Sports day equipment", body: "Hi Alex,\n\nAll sports equipment has been checked and is ready for inter-school sports day. The new relay batons arrived this morning. We’re all set for a great event!\n\nJames", time: offsetDate(-1), read: false, avatar: portrait(13) },
      { sender: "Jessica Lee", subject: "Thank you for your support", body: "Dear Alex,\n\nThank you for supporting the art exhibition. The students are excited to share their work with the school community. We’ll have 45 pieces on display in the art studio.\n\nWarm regards,\nJessica", time: offsetDate(-2), read: true, avatar: portrait(49) },
    ]);
    await tx.insert(settings).values({ id: 1 });
  });
}
