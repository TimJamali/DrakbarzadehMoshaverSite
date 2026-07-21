import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

// Auto-seed admin user on first access
async function seedAdminUser() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@akbarzadeh.ir";
    const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
    const adminPhone = process.env.ADMIN_PHONE || "09123456789";
    const adminFirstName = process.env.ADMIN_FIRST_NAME || "مهدی";
    const adminLastName = process.env.ADMIN_LAST_NAME || "اکبرزاده";

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1);

    if (existing.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await db.insert(users).values({
        firstName: adminFirstName,
        lastName: adminLastName,
        phone: adminPhone,
        email: adminEmail,
        passwordHash,
        role: "admin",
        status: "approved",
      });
      console.log("[Seed] Admin user created successfully.");
    }
  } catch (error) {
    console.error("[Seed] Error seeding admin:", error);
  }
}

export async function GET() {
  try {
    // Seed admin on health check
    await seedAdminUser();

    return NextResponse.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "مرکز مشاوره تحصیلی دکتر اکبرزاده سقای",
    });
  } catch (error) {
    console.error("[Health] Error:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}
