import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/db";
import { users, notifications } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "احراز هویت نشده." }, { status: 401 });
    }

    const userList = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        email: users.email,
        grade: users.grade,
        fieldOfStudy: users.fieldOfStudy,
        role: users.role,
        status: users.status,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, session.userId))
      .limit(1);

    if (userList.length === 0) {
      return NextResponse.json({ error: "کاربر یافت نشد." }, { status: 404 });
    }

    const user = userList[0];

    // Get unread notification count
    const unreadNotifs = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, session.userId),
          eq(notifications.isRead, false)
        )
      );

    return NextResponse.json({
      ...user,
      unreadNotifications: unreadNotifs.length,
    });
  } catch (error) {
    console.error("[Me API] Error:", error);
    return NextResponse.json(
      { error: "خطای سرور." },
      { status: 500 }
    );
  }
}
