import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, appointments, studyReports } from "@/db/schema";
import { eq, ne, and, gte } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get all stats
    const [allUsers, pendingUsers, approvedUsers, allAppointments, todayReports] =
      await Promise.all([
        db.select().from(users).where(ne(users.role, "admin")),
        db
          .select()
          .from(users)
          .where(and(eq(users.status, "pending"), ne(users.role, "admin"))),
        db
          .select()
          .from(users)
          .where(and(eq(users.status, "approved"), ne(users.role, "admin"))),
        db.select().from(appointments),
        db
          .select()
          .from(studyReports)
          .where(gte(studyReports.createdAt, today)),
      ]);

    const pendingAppointments = allAppointments.filter(
      (a) => a.status === "pending"
    );

    return NextResponse.json({
      totalUsers: allUsers.length,
      pendingUsers: pendingUsers.length,
      approvedUsers: approvedUsers.length,
      totalAppointments: allAppointments.length,
      pendingAppointments: pendingAppointments.length,
      todayReports: todayReports.length,
    });
  } catch (error) {
    console.error("[Admin Stats] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
