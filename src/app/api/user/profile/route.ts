import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { validateIranianPhone, validateEmail, validatePassword } from "@/lib/utils";

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "احراز هویت نشده." }, { status: 401 });
    }

    const body = await request.json();
    const {
      firstName,
      lastName,
      phone,
      grade,
      fieldOfStudy,
      currentPassword,
      newPassword,
    } = body;

    const updateData: Partial<{
      firstName: string;
      lastName: string;
      phone: string;
      grade: string;
      fieldOfStudy: string;
      passwordHash: string;
      updatedAt: Date;
    }> = { updatedAt: new Date() };

    if (firstName) {
      if (firstName.length > 100)
        return NextResponse.json({ error: "نام بیش از حد مجاز طولانی است." }, { status: 400 });
      updateData.firstName = firstName.trim();
    }
    if (lastName) {
      if (lastName.length > 100)
        return NextResponse.json({ error: "نام خانوادگی بیش از حد مجاز طولانی است." }, { status: 400 });
      updateData.lastName = lastName.trim();
    }
    if (phone) {
      if (!validateIranianPhone(phone))
        return NextResponse.json({ error: "شماره تماس معتبر نیست." }, { status: 400 });
      updateData.phone = phone.trim();
    }
    if (grade !== undefined) updateData.grade = grade || null as unknown as string;
    if (fieldOfStudy !== undefined) updateData.fieldOfStudy = fieldOfStudy?.trim() || null as unknown as string;

    // Handle password change
    if (newPassword) {
      if (!currentPassword)
        return NextResponse.json({ error: "رمز عبور فعلی الزامی است." }, { status: 400 });
      if (!validatePassword(newPassword))
        return NextResponse.json(
          { error: "رمز عبور جدید باید حداقل ۸ کاراکتر و شامل حداقل یک عدد باشد." },
          { status: 400 }
        );

      const userList = await db.select().from(users).where(eq(users.id, session.userId)).limit(1);
      if (userList.length === 0)
        return NextResponse.json({ error: "کاربر یافت نشد." }, { status: 404 });

      const isValid = await bcrypt.compare(currentPassword, userList[0].passwordHash);
      if (!isValid)
        return NextResponse.json({ error: "رمز عبور فعلی اشتباه است." }, { status: 400 });

      updateData.passwordHash = await bcrypt.hash(newPassword, 12);
    }

    await db.update(users).set(updateData).where(eq(users.id, session.userId));

    return NextResponse.json({
      success: true,
      message: "اطلاعات پروفایل با موفقیت به‌روز شد.",
    });
  } catch (error) {
    console.error("[Profile PATCH] Error:", error);
    return NextResponse.json({ error: "خطای سرور." }, { status: 500 });
  }
}
