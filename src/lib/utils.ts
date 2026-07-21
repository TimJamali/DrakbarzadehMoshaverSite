/**
 * Utility functions for the educational consulting website
 */

/**
 * Validate Iranian phone number format (09XXXXXXXXX)
 */
export function validateIranianPhone(phone: string): boolean {
  const cleanPhone = phone.replace(/\s/g, "");
  const phoneRegex = /^09[0-9]{9}$/;
  return phoneRegex.test(cleanPhone);
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength (minimum 8 chars, at least one number)
 */
export function validatePassword(password: string): boolean {
  return password.length >= 8 && /\d/.test(password);
}

/**
 * Convert number to Persian digits
 */
export function toPersianDigits(num: number | string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/[0-9]/g, (d) => persianDigits[parseInt(d)]);
}

/**
 * Format date to Persian (Jalali) calendar
 * Simple implementation without external library dependency
 */
export function toJalaliDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "تاریخ نامعتبر";

  // Simple Gregorian to Jalali conversion
  const g2j = (gy: number, gm: number, gd: number): [number, number, number] => {
    const g_d_no = 365 * gy + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400);
    let jy = gy - 1600;
    let jm = gm - 1;
    let jd = gd;
    const g_days = [0, 31, 59 + (gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0) ? 1 : 0), 90, 120, 151, 181, 212, 243, 273, 304, 334];
    const gy2 = gm > 2 ? gy + 1 : gy;
    const g_d_no2 = 365 * gy2 + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + g_days[gm - 1] + gd;
    const j_d_no = g_d_no2 - 79;
    const j_np = Math.floor(j_d_no / 12053);
    const j_d_no3 = j_d_no % 12053;
    jy = 979 + 33 * j_np + 4 * Math.floor(j_d_no3 / 1461);
    const j_d_no4 = j_d_no3 % 1461;
    if (j_d_no4 >= 366) {
      jy += Math.floor((j_d_no4 - 1) / 365);
      const j_d_no5 = (j_d_no4 - 1) % 365;
      jm = 0;
      let tmp = 0;
      const jMonths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
      for (let i = 0; i < 11 && j_d_no5 >= tmp + jMonths[i]; i++) {
        tmp += jMonths[i];
        jm++;
      }
      jd = j_d_no5 - tmp + 1;
    } else {
      jm = 0;
      jd = j_d_no4 + 1;
    }
    return [jy, jm + 1, jd];
  };

  try {
    const [jy, jm, jd] = g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const persianMonths = [
      "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
      "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
    ];
    return `${toPersianDigits(jd)} ${persianMonths[jm - 1]} ${toPersianDigits(jy)}`;
  } catch {
    return d.toLocaleDateString("fa-IR");
  }
}

/**
 * Format time in Persian
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${toPersianDigits(minutes)} دقیقه`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${toPersianDigits(hours)} ساعت`;
  }
  return `${toPersianDigits(hours)} ساعت و ${toPersianDigits(mins)} دقیقه`;
}

/**
 * Get current Jalali date string for date inputs
 */
export function getCurrentJalaliDateString(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Sanitize text input (basic XSS prevention)
 */
export function sanitizeText(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .trim();
}

/**
 * Grade labels in Persian
 */
export const GRADE_LABELS: Record<string, string> = {
  "elementary": "ابتدایی (اول تا ششم)",
  "middle-1": "متوسطه اول (هفتم تا نهم)",
  "grade-10": "دهم",
  "grade-11": "یازدهم",
  "grade-12": "دوازدهم",
  "graduated": "فارغ‌التحصیل",
  "bachelor": "کارشناسی",
  "master": "کارشناسی ارشد",
  "phd": "دکتری",
};

/**
 * Admin reaction labels and emojis
 */
export const ADMIN_REACTIONS: Record<string, { label: string; emoji: string }> = {
  "excellent": { label: "عالی است", emoji: "⭐" },
  "good": { label: "خوب است", emoji: "👍" },
  "not-bad": { label: "بد نیست", emoji: "👌" },
  "can-be-better": { label: "می‌تونه بهتر باشه", emoji: "📈" },
  "need-more-time": { label: "باید بیشتر زمان بذاری", emoji: "⏰" },
};

/**
 * Appointment status labels in Persian
 */
export const APPOINTMENT_STATUS_LABELS: Record<string, string> = {
  "pending": "در انتظار بررسی",
  "contacted": "تماس گرفته شد",
  "completed": "تکمیل شده",
};

/**
 * User status labels in Persian
 */
export const USER_STATUS_LABELS: Record<string, string> = {
  "pending": "در انتظار تأیید",
  "approved": "تأیید شده",
  "rejected": "رد شده",
  "suspended": "معلق",
};
