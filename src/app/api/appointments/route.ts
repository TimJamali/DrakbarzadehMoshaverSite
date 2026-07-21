import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { appointments } from "@/db/schema";
import { eq, desc, like, or } from "drizzle-orm";
import { validateIranianPhone } from "@/lib/utils";
import { sendAppointmentNotificationToAdmin } from "@/lib/sms";
import { getSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      firstName,
      lastName,
      phone,
      email,
      grade,
      fieldOfStudy,
      description,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !phone) {
      return NextResponse.json(
        { error: "لطفاً نام، نام خانوادگی و شماره تماس را وارد کنید." },
        { status: 400 }
      );
    }

    // Validate phone
    if (!validateIranianPhone(phone)) {
      return NextResponse.json(
        { error: "شماره تماس معتبر نیست. فرمت صحیح: 09XXXXXXXXX" },
        { status: 400 }
      );
    }

    // Validate field lengths
    if (firstName.length > 100 || lastName.length > 100) {
      return NextResponse.json(
        { error: "نام یا نام خانوادگی بیش از حد مجاز طولانی است." },
        { status: 400 }
      );
    }

    // Insert appointment
    const inserted = await db
      .insert(appointments)
      .values({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        email: email?.trim() || null,
        grade: grade || null,
        fieldOfStudy: fieldOfStudy?.trim() || null,
        description: description?.trim() || null,
        status: "pending",
      })
      .returning();

    // Send SMS notification to admin (non-blocking)
    sendAppointmentNotificationToAdmin({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      grade: grade || "مشخص نشده",
      fieldOfStudy: fieldOfStudy?.trim() || "مشخص نشده",
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      id: inserted[0]?.id,
      message:
        "درخواست شما با موفقیت ثبت شد. تیم ما در اسرع وقت با شما تماس خواهد گرفت.",
    });
  } catch (error) {
    console.error("[Appointments POST] Error:", error);
    return NextResponse.json(
      { error: "خطای سرور. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "دسترسی غیرمجاز." }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const offset = (page - 1) * limit;

    let query = db.select().from(appointments).$dynamic();

    if (status && status !== "all") {
      query = query.where(eq(appointments.status, status));
    }

    const allAppointments = await db
      .select()
      .from(appointments)
      .orderBy(desc(appointments.createdAt))
      .limit(limit)
      .offset(offset);

    const filtered = search
      ? allAppointments.filter(
          (a) =>
            a.firstName.includes(search) ||
            a.lastName.includes(search) ||
            a.phone.includes(search) ||
            (a.email && a.email.includes(search))
        )
      : allAppointments;

    return NextResponse.json({
      appointments: filtered,
      page,
      limit,
    });
  } catch (error) {
    console.error("[Appointments GET] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
