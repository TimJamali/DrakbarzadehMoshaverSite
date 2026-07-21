import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { studyReports, notifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    const { id } = await params;
    const reportId = parseInt(id);
    if (isNaN(reportId)) {
      return NextResponse.json({ error: "شناسه نامعتبر." }, { status: 400 });
    }

    const body = await request.json();
    const { adminReaction, adminFeedback } = body;

    const validReactions = [
      "excellent",
      "good",
      "not-bad",
      "can-be-better",
      "need-more-time",
    ];

    if (adminReaction && !validReactions.includes(adminReaction)) {
      return NextResponse.json(
        { error: "نوع بازخورد نامعتبر است." },
        { status: 400 }
      );
    }

    const updateData: Partial<{
      adminReaction: string;
      adminFeedback: string;
      updatedAt: Date;
    }> = { updatedAt: new Date() };
    if (adminReaction !== undefined) updateData.adminReaction = adminReaction;
    if (adminFeedback !== undefined) updateData.adminFeedback = adminFeedback;

    const updated = await db
      .update(studyReports)
      .set(updateData)
      .where(eq(studyReports.id, reportId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "گزارش یافت نشد." },
        { status: 404 }
      );
    }

    const report = updated[0];

    // Create notification for user
    if (report.userId) {
      const reactionLabels: Record<string, string> = {
        excellent: "عالی است ⭐",
        good: "خوب است 👍",
        "not-bad": "بد نیست 👌",
        "can-be-better": "می‌تونه بهتر باشه 📈",
        "need-more-time": "باید بیشتر زمان بذاری ⏰",
      };

      let notifMessage = "ادمین به گزارش کار شما بازخورد داد.";
      if (adminReaction) {
        notifMessage = `بازخورد ادمین به گزارش شما: ${reactionLabels[adminReaction] || adminReaction}`;
      }
      if (adminFeedback) {
        notifMessage += ` - ${adminFeedback}`;
      }

      await db.insert(notifications).values({
        userId: report.userId,
        message: notifMessage,
        isRead: false,
      });
    }

    return NextResponse.json({
      success: true,
      report: updated[0],
      message: "بازخورد با موفقیت ثبت شد.",
    });
  } catch (error) {
    console.error("[Report PATCH] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
