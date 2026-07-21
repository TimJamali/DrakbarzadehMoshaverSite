import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  date,
} from "drizzle-orm/pg-core";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 15 }).unique().notNull(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  grade: varchar("grade", { length: 50 }),
  fieldOfStudy: varchar("field_of_study", { length: 100 }),
  role: varchar("role", { length: 20 }).default("user"), // 'user' or 'admin'
  status: varchar("status", { length: 20 }).default("pending"), // 'pending', 'approved', 'rejected', 'suspended'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Appointments table
export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 15 }).notNull(),
  email: varchar("email", { length: 255 }),
  grade: varchar("grade", { length: 50 }),
  fieldOfStudy: varchar("field_of_study", { length: 100 }),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("pending"), // 'pending', 'contacted', 'completed'
  createdAt: timestamp("created_at").defaultNow(),
});

// Study Reports table
export const studyReports = pgTable("study_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  reportDate: date("report_date").notNull(),
  adminReaction: varchar("admin_reaction", { length: 50 }),
  adminFeedback: text("admin_feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Report Entries table (each subject within a report)
export const reportEntries = pgTable("report_entries", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").references(() => studyReports.id, {
    onDelete: "cascade",
  }),
  bookName: varchar("book_name", { length: 255 }).notNull(),
  chapter: varchar("chapter", { length: 100 }),
  lesson: varchar("lesson", { length: 255 }),
  studyDurationMinutes: integer("study_duration_minutes").notNull(),
  testsCount: integer("tests_count").default(0),
  correctAnswers: integer("correct_answers").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "cascade",
  }),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});
