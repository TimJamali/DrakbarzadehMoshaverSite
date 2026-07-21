import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { studyReports, reportEntries, users } from "@/db/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "احراز هویت نشده." }, { status: 401 });
    }
    if (session.status !== "approved") {
      return NextResponse.json(
        { error: "حساب شما هنوز تأیید نشده است." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reportDate, entries } = body;

    if (!reportDate) {
      return NextResponse.json(
        { error: "تاریخ گزارش الزامی است." },
        { status: 400 }
      );
    }

    if (!entries || !Array.isArray(entries) || entries.length === 0) {
      return NextResponse.json(
        { error: "حداقل یک درس باید ثبت شود." },
        { status: 400 }
      );
    }

    // Validate entries
    for (const entry of entries) {
      if (!entry.bookName || !entry.bookName.trim()) {
        return NextResponse.json(
          { error: "نام کتاب/درس برای همه ردیف‌ها الزامی است." },
          { status: 400 }
        );
      }
      if (!entry.studyDurationMinutes || entry.studyDurationMinutes < 1) {
        return NextResponse.json(
          { error: "مدت زمان مطالعه باید حداقل ۱ دقیقه باشد." },
          { status: 400 }
        );
      }
    }

    // Insert study report
    const insertedReport = await db
      .insert(studyReports)
      .values({
        userId: session.userId,
        reportDate,
        adminReaction: null,
        adminFeedback: null,
      })
      .returning();

    const reportId = insertedReport[0].id;

    // Insert all entries
    const entryValues = entries.map((entry: {
      bookName: string;
      chapter?: string;
      lesson?: string;
      studyDurationMinutes: number;
      testsCount?: number;
      correctAnswers?: number;
    }) => ({
      reportId,
      bookName: entry.bookName.trim(),
      chapter: entry.chapter?.trim() || null,
      lesson: entry.lesson?.trim() || null,
      studyDurationMinutes: parseInt(String(entry.studyDurationMinutes)),
      testsCount: parseInt(String(entry.testsCount || 0)),
      correctAnswers: parseInt(String(entry.correctAnswers || 0)),
    }));

    await db.insert(reportEntries).values(entryValues);

    return NextResponse.json({
      success: true,
      reportId,
      message: "گزارش کار با موفقیت ثبت شد.",
    });
  } catch (error) {
    console.error("[Reports POST] Error:", error);
    return NextResponse.json(
      { error: "خطای سرور. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "احراز هویت نشده." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // Admin can see all, user sees only their own
    const isAdmin = session.role === "admin";
    const targetUserId = isAdmin
      ? searchParams.get("userId")
        ? parseInt(searchParams.get("userId")!)
        : null
      : session.userId;

    const fromDate = searchParams.get("from");
    const toDate = searchParams.get("to");

    // Build conditions
    const conditions = [];
    if (targetUserId !== null) {
      conditions.push(eq(studyReports.userId, targetUserId));
    }
    if (fromDate) {
      conditions.push(gte(studyReports.reportDate, fromDate));
    }
    if (toDate) {
      conditions.push(lte(studyReports.reportDate, toDate));
    }

    const reportsQuery = await db
      .select({
        id: studyReports.id,
        userId: studyReports.userId,
        reportDate: studyReports.reportDate,
        adminReaction: studyReports.adminReaction,
        adminFeedback: studyReports.adminFeedback,
        createdAt: studyReports.createdAt,
        userFirstName: users.firstName,
        userLastName: users.lastName,
        userPhone: users.phone,
        userGrade: users.grade,
      })
      .from(studyReports)
      .leftJoin(users, eq(studyReports.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(studyReports.reportDate), desc(studyReports.createdAt))
      .limit(limit)
      .offset(offset);

    // Get entries for each report
    const reportIds = reportsQuery.map((r) => r.id);
    const allEntries =
      reportIds.length > 0
        ? await db
            .select()
            .from(reportEntries)
            .where(
              reportIds.length === 1
                ? eq(reportEntries.reportId, reportIds[0])
                : undefined
            )
        : [];

    // Filter entries by reportId manually for multiple IDs
    const entriesByReportId = allEntries.reduce(
      (acc, entry) => {
        if (entry.reportId) {
          if (!acc[entry.reportId]) acc[entry.reportId] = [];
          if (reportIds.includes(entry.reportId)) {
            acc[entry.reportId].push(entry);
          }
        }
        return acc;
      },
      {} as Record<number, typeof allEntries>
    );

    // If we have multiple report IDs, fetch all entries
    let allReportEntries = allEntries;
    if (reportIds.length > 1) {
      allReportEntries = await db.select().from(reportEntries);
    }

    const entriesMap = allReportEntries.reduce(
      (acc, entry) => {
        if (entry.reportId && reportIds.includes(entry.reportId)) {
          if (!acc[entry.reportId]) acc[entry.reportId] = [];
          acc[entry.reportId].push(entry);
        }
        return acc;
      },
      {} as Record<number, typeof allReportEntries>
    );

    const reportsWithEntries = reportsQuery.map((report) => ({
      ...report,
      entries: entriesMap[report.id] || [],
    }));

    return NextResponse.json({
      reports: reportsWithEntries,
      page,
      limit,
    });
  } catch (error) {
    console.error("[Reports GET] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
