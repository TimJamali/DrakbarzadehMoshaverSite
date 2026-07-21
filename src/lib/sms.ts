/**
 * SMS Service Utility
 * This is a generic SMS sending function that reads API configuration from .env
 * You can easily modify this to work with any Iranian SMS provider:
 * - Kavenegar: https://kavenegar.com
 * - Melipayamak: https://www.melipayamak.com
 * - Farazsms: https://farazsms.com
 * - Amootsms: https://www.amootsms.com
 */

interface SMSConfig {
  apiUrl: string;
  apiKey: string;
  senderNumber: string;
  enabled: boolean;
}

interface SMSSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

function getSMSConfig(): SMSConfig {
  return {
    apiUrl: process.env.SMS_API_URL || "",
    apiKey: process.env.SMS_API_KEY || "",
    senderNumber: process.env.SMS_SENDER_NUMBER || "",
    enabled: process.env.SMS_ENABLED === "true",
  };
}

/**
 * Generic SMS sender function
 * Modify the request body structure according to your SMS provider's API documentation
 */
export async function sendSMS(
  toNumber: string,
  message: string
): Promise<SMSSendResult> {
  const config = getSMSConfig();

  // If SMS is disabled, just log and return success
  if (!config.enabled) {
    console.log(`[SMS Service - DISABLED] To: ${toNumber}`);
    console.log(`[SMS Service - DISABLED] Message: ${message}`);
    return { success: true, messageId: "sms-disabled" };
  }

  if (!config.apiKey || !config.apiUrl || !config.senderNumber) {
    console.error("[SMS Service] Missing SMS configuration in .env file");
    return { success: false, error: "SMS configuration is incomplete" };
  }

  try {
    /**
     * ================================================================
     * MODIFY THIS SECTION BASED ON YOUR SMS PROVIDER:
     *
     * Example for Kavenegar:
     * const response = await fetch(`https://api.kavenegar.com/v1/${config.apiKey}/sms/send.json`, {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
     *   body: new URLSearchParams({ receptor: toNumber, message, sender: config.senderNumber })
     * });
     *
     * Example for Melipayamak:
     * const response = await fetch('https://rest.payamak-panel.com/api/SendSMS/SendSMS', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json' },
     *   body: JSON.stringify({ username: config.apiKey, password: '...', to: toNumber, from: config.senderNumber, text: message, isFlash: false })
     * });
     *
     * Example for Farazsms:
     * const response = await fetch('https://ippanel.com/api/select', {
     *   method: 'POST',
     *   headers: { 'Content-Type': 'application/json', 'apikey': config.apiKey },
     *   body: JSON.stringify({ op: 'send', to: [toNumber], from: config.senderNumber, message })
     * });
     * ================================================================
     */

    // Generic implementation - sends as JSON POST request
    const response = await fetch(config.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        to: toNumber,
        from: config.senderNumber,
        message: message,
        api_key: config.apiKey,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[SMS Service] Error response:", errorText);
      return { success: false, error: `HTTP ${response.status}: ${errorText}` };
    }

    const data = await response.json();
    console.log("[SMS Service] Success:", data);
    return { success: true, messageId: data.id || data.message_id || "sent" };
  } catch (error) {
    console.error("[SMS Service] Exception:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Send appointment notification to admin
 */
export async function sendAppointmentNotificationToAdmin(data: {
  firstName: string;
  lastName: string;
  phone: string;
  grade: string;
  fieldOfStudy: string;
}): Promise<void> {
  const adminPhone =
    process.env.ADMIN_PHONE_NOTIFY || process.env.ADMIN_PHONE || "";
  if (!adminPhone) {
    console.warn("[SMS] Admin phone not configured");
    return;
  }

  const message =
    `درخواست مشاوره جدید:\n` +
    `نام: ${data.firstName} ${data.lastName}\n` +
    `تلفن: ${data.phone}\n` +
    `پایه: ${data.grade}\n` +
    `رشته: ${data.fieldOfStudy || "ذکر نشده"}`;

  await sendSMS(adminPhone, message);
}

/**
 * Send new registration notification to admin
 */
export async function sendRegistrationNotificationToAdmin(data: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}): Promise<void> {
  const adminPhone =
    process.env.ADMIN_PHONE_NOTIFY || process.env.ADMIN_PHONE || "";
  if (!adminPhone) {
    console.warn("[SMS] Admin phone not configured");
    return;
  }

  const message =
    `ثبت‌نام کاربر جدید:\n` +
    `نام: ${data.firstName} ${data.lastName}\n` +
    `تلفن: ${data.phone}\n` +
    `ایمیل: ${data.email}\n` +
    `لطفاً پنل ادمین را بررسی کنید.`;

  await sendSMS(adminPhone, message);
}
