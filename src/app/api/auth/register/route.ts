import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { validateIranianPhone, validateEmail, validatePassword } from "@/lib/utils";
import { sendRegistrationNotificationToAdmin } from "@/lib/sms";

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
      password,
      confirmPassword,
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !phone || !email || !password) {
      return NextResponse.json(
        { error: "لطفاً تمامی فیلدهای اجباری را تکمیل کنید." },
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

    // Validate phone
    if (!validateIranianPhone(phone)) {
      return NextResponse.json(
        { error: "شماره تماس معتبر نیست. فرمت صحیح: 09XXXXXXXXX" },
        { status: 400 }
      );
    }

    // Validate email
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: "آدرس ایمیل معتبر نیست." },
        { status: 400 }
      );
    }

    // Validate password
    if (!validatePassword(password)) {
      return NextResponse.json(
        {
          error:
            "رمز عبور باید حداقل ۸ کاراکتر داشته باشد و شامل حداقل یک عدد باشد.",
        },
        { status: 400 }
      );
    }

    // Validate password confirmation
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "رمز عبور و تکرار آن یکسان نیستند." },
        { status: 400 }
      );
    }

    // Check for duplicate phone or email
    const existingUser = await db
      .select()
      .from(users)
      .where(or(eq(users.phone, phone), eq(users.email, email.toLowerCase())))
      .limit(1);

    if (existingUser.length > 0) {
      const duplicate = existingUser[0];
      if (duplicate.phone === phone) {
        return NextResponse.json(
          { error: "این شماره تماس قبلاً ثبت شده است." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "این آدرس ایمیل قبلاً ثبت شده است." },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert user
    await db.insert(users).values({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      grade: grade || null,
      fieldOfStudy: fieldOfStudy?.trim() || null,
      role: "user",
      status: "pending",
    });

    // Send notification to admin (non-blocking)
    sendRegistrationNotificationToAdmin({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      email: email.toLowerCase().trim(),
    }).catch(console.error);

    return NextResponse.json({
      success: true,
      message:
        "ثبت‌نام شما با موفقیت انجام شد. لطفاً منتظر تأیید ادمین باشید. پس از تأیید، قادر به ورود و استفاده از امکانات سایت خواهید بود.",
    });
  } catch (error) {
    console.error("[Register API] Error:", error);
    return NextResponse.json(
      { error: "خطای سرور. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
