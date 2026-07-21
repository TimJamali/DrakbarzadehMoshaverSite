import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { studyReports, reportEntries, users } from "@/db/schema";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { ADMIN_REACTIONS, GRADE_LABELS } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const fromDate = searchParams.get("from");
    const toDate = searchParams.get("to");
    const userId = searchParams.get("userId");

    const conditions = [];
    if (userId) conditions.push(eq(studyReports.userId, parseInt(userId)));
    if (fromDate) conditions.push(gte(studyReports.reportDate, fromDate));
    if (toDate) conditions.push(lte(studyReports.reportDate, toDate));

    const reportsData = await db
      .select({
        id: studyReports.id,
        userId: studyReports.userId,
        reportDate: studyReports.reportDate,
        adminReaction: studyReports.adminReaction,
        adminFeedback: studyReports.adminFeedback,
        createdAt: studyReports.createdAt,
        firstName: users.firstName,
        lastName: users.lastName,
        phone: users.phone,
        grade: users.grade,
      })
      .from(studyReports)
      .leftJoin(users, eq(studyReports.userId, users.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(studyReports.reportDate));

    const allEntries = await db.select().from(reportEntries);
    const entriesMap = allEntries.reduce(
      (acc, entry) => {
        if (entry.reportId) {
          if (!acc[entry.reportId]) acc[entry.reportId] = [];
          acc[entry.reportId].push(entry);
        }
        return acc;
      },
      {} as Record<number, typeof allEntries>
    );

    // Build CSV content
    const csvHeader =
      "شناسه,نام,نام خانوادگی,تلفن,پایه,تاریخ گزارش,نام درس,فصل,مبحث,مدت مطالعه (دقیقه),تعداد تست,تعداد صحیح,بازخورد ادمین,نظر ادمین\n";

    const rows: string[] = [];
    for (const report of reportsData) {
      const entries = entriesMap[report.id] || [];
      const reactionLabel = report.adminReaction
        ? (ADMIN_REACTIONS[report.adminReaction]?.label || report.adminReaction)
        : "";
      const grade = report.grade ? (GRADE_LABELS[report.grade] || report.grade) : "";

      if (entries.length === 0) {
        rows.push(
          `${report.id},"${report.firstName || ""}","${report.lastName || ""}","${report.phone || ""}","${grade}","${report.reportDate}","","","","","","","${reactionLabel}","${report.adminFeedback || ""}"`
        );
      } else {
        for (const entry of entries) {
          rows.push(
            `${report.id},"${report.firstName || ""}","${report.lastName || ""}","${report.phone || ""}","${grade}","${report.reportDate}","${entry.bookName}","${entry.chapter || ""}","${entry.lesson || ""}",${entry.studyDurationMinutes},${entry.testsCount},${entry.correctAnswers},"${reactionLabel}","${report.adminFeedback || ""}"`
          );
        }
      }
    }

    const csvContent = "\uFEFF" + csvHeader + rows.join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="reports-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error("[Export] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
