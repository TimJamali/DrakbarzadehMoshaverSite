import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "لطفاً ایمیل/شماره تماس و رمز عبور را وارد کنید." },
        { status: 400 }
      );
    }

    // Check admin credentials from .env first
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (
      adminEmail &&
      (identifier === adminEmail || identifier === process.env.ADMIN_PHONE) &&
      password === adminPassword
    ) {
      // Admin login - check if admin exists in DB
      const adminUsers = await db
        .select()
        .from(users)
        .where(eq(users.email, adminEmail))
        .limit(1);

      if (adminUsers.length === 0) {
        return NextResponse.json(
          { error: "حساب ادمین یافت نشد. لطفاً سرور را مجدداً راه‌اندازی کنید." },
          { status: 500 }
        );
      }

      const admin = adminUsers[0];
      const token = await signToken({
        userId: admin.id,
        email: admin.email,
        role: "admin",
        status: "approved",
        firstName: admin.firstName,
        lastName: admin.lastName,
      });

      await setSessionCookie(token);

      return NextResponse.json({
        success: true,
        role: "admin",
        message: "ورود موفق. در حال انتقال به پنل مدیریت...",
        redirectTo: "/admin",
      });
    }

    // Regular user login
    const isEmail = identifier.includes("@");
    const foundUsers = await db
      .select()
      .from(users)
      .where(
        isEmail
          ? eq(users.email, identifier.toLowerCase().trim())
          : eq(users.phone, identifier.trim())
      )
      .limit(1);

    if (foundUsers.length === 0) {
      return NextResponse.json(
        { error: "ایمیل/شماره تماس یا رمز عبور اشتباه است." },
        { status: 401 }
      );
    }

    const user = foundUsers[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "ایمیل/شماره تماس یا رمز عبور اشتباه است." },
        { status: 401 }
      );
    }

    // Check user status
    if (user.status === "pending") {
      return NextResponse.json(
        {
          error:
            "حساب کاربری شما هنوز توسط ادمین تأیید نشده است. لطفاً منتظر بمانید.",
        },
        { status: 403 }
      );
    }

    if (user.status === "rejected") {
      return NextResponse.json(
        {
          error: "متأسفانه درخواست ثبت‌نام شما رد شده است. برای اطلاعات بیشتر با ما تماس بگیرید.",
        },
        { status: 403 }
      );
    }

    if (user.status === "suspended") {
      return NextResponse.json(
        {
          error: "حساب کاربری شما معلق شده است. برای اطلاعات بیشتر با ما تماس بگیرید.",
        },
        { status: 403 }
      );
    }

    // Generate token
    const token = await signToken({
      userId: user.id,
      email: user.email,
      role: user.role || "user",
      status: user.status || "approved",
      firstName: user.firstName,
      lastName: user.lastName,
    });

    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      role: user.role || "user",
      message: "ورود موفق.",
      redirectTo: "/dashboard",
    });
  } catch (error) {
    console.error("[Login API] Error:", error);
    return NextResponse.json(
      { error: "خطای سرور. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
