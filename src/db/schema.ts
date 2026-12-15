import { pgTable, serial, text, integer, boolean, unique } from "drizzle-orm/pg-core";

export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  studentId: text("student_id").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  className: text("class_name").notNull(),
  gender: text("gender").notNull(),
  dob: text("dob").notNull(),
  parent: text("parent").notNull(),
  phone: text("phone").notNull(),
  status: text("status").notNull().default("Active"),
  avatar: text("avatar").notNull().default(""),
  enrolledAt: text("enrolled_at").notNull(),
});

export const teachers = pgTable("teachers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  phone: text("phone").notNull(),
  avatar: text("avatar").notNull().default(""),
  status: text("status").notNull().default("Active"),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  grade: integer("grade").notNull(),
  section: text("section").notNull(),
  teacher: text("teacher").notNull(),
  room: text("room").notNull(),
  capacity: integer("capacity").notNull().default(40),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  status: text("status").notNull().default("Present"),
}, (table) => [unique().on(table.studentId, table.date)]);

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  type: text("type").notNull(),
  location: text("location").notNull(),
  description: text("description").notNull().default(""),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  dueDate: text("due_date").notNull(),
  status: text("status").notNull().default("Pending"),
  description: text("description").notNull(),
});

export const exams = pgTable("exams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  className: text("class_name").notNull(),
  date: text("date").notNull(),
  totalMarks: integer("total_marks").notNull().default(100),
  status: text("status").notNull().default("Upcoming"),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  sender: text("sender").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  time: text("time").notNull(),
  read: boolean("read").notNull().default(false),
  avatar: text("avatar").notNull().default(""),
});

export const settings = pgTable("settings", {
  id: integer("id").primaryKey().default(1),
  schoolName: text("school_name").notNull().default("Greenwood Academy"),
  email: text("email").notNull().default("office@greenwood.edu"),
  phone: text("phone").notNull().default("+1 (555) 234-5678"),
  address: text("address").notNull().default("128 Oak Avenue, Portland, OR 97201"),
  academicYear: text("academic_year").notNull().default("2025 – 2026"),
  adminName: text("admin_name").notNull().default("Alex Morgan"),
});
