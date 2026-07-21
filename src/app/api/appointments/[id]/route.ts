import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments } from "@/db/schema";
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
    const appointmentId = parseInt(id);
    if (isNaN(appointmentId)) {
      return NextResponse.json({ error: "شناسه نامعتبر." }, { status: 400 });
    }

    const body = await request.json();
    const { status } = body;

    const validStatuses = ["pending", "contacted", "completed"];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "وضعیت نامعتبر است." },
        { status: 400 }
      );
    }

    const updated = await db
      .update(appointments)
      .set({ status })
      .where(eq(appointments.id, appointmentId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "درخواست یافت نشد." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      appointment: updated[0],
      message: "وضعیت درخواست با موفقیت تغییر کرد.",
    });
  } catch (error) {
    console.error("[Appointment PATCH] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
