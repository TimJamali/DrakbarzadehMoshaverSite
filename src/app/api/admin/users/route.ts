import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, notifications } from "@/db/schema";
import { eq, desc, ne, or, ilike } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Build query - exclude admin users
    let allUsers = await db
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
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(ne(users.role, "admin"))
      .orderBy(desc(users.createdAt));

    // Apply filters
    if (statusFilter && statusFilter !== "all") {
      allUsers = allUsers.filter((u) => u.status === statusFilter);
    }

    if (search) {
      const s = search.toLowerCase();
      allUsers = allUsers.filter(
        (u) =>
          u.firstName.toLowerCase().includes(s) ||
          u.lastName.toLowerCase().includes(s) ||
          u.phone.includes(s) ||
          u.email.toLowerCase().includes(s)
      );
    }

    const total = allUsers.length;
    const paginated = allUsers.slice(offset, offset + limit);

    return NextResponse.json({
      users: paginated,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("[Admin Users GET] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
