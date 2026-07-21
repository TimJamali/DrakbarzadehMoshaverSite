import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, notifications } from "@/db/schema";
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
    const userId = parseInt(id);
    if (isNaN(userId)) {
      return NextResponse.json({ error: "شناسه نامعتبر." }, { status: 400 });
    }

    const body = await request.json();
    const { status } = body;

    const validStatuses = ["pending", "approved", "rejected", "suspended"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "وضعیت نامعتبر است." },
        { status: 400 }
      );
    }

    const updated = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "کاربر یافت نشد." },
        { status: 404 }
      );
    }

    const user = updated[0];

    // Send notification to user based on status change
    let notifMessage = "";
    if (status === "approved") {
      notifMessage =
        "حساب کاربری شما توسط ادمین تأیید شد. اکنون می‌توانید وارد سایت شوید.";
    } else if (status === "rejected") {
      notifMessage =
        "متأسفانه درخواست ثبت‌نام شما رد شد. برای اطلاعات بیشتر با ما تماس بگیرید.";
    } else if (status === "suspended") {
      notifMessage = "حساب کاربری شما موقتاً معلق شده است.";
    }

    if (notifMessage) {
      await db.insert(notifications).values({
        userId: user.id,
        message: notifMessage,
        isRead: false,
      });
    }

    return NextResponse.json({
      success: true,
      user: updated[0],
      message: "وضعیت کاربر با موفقیت تغییر کرد.",
    });
  } catch (error) {
    console.error("[Admin User PATCH] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
