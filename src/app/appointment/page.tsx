"use client";

import { useState } from "react";
import Link from "next/link";

const GRADES = [
  { value: "elementary", label: "ابتدایی (اول تا ششم)" },
  { value: "middle-1", label: "متوسطه اول (هفتم تا نهم)" },
  { value: "grade-10", label: "دهم" },
  { value: "grade-11", label: "یازدهم" },
  { value: "grade-12", label: "دوازدهم" },
  { value: "graduated", label: "فارغ‌التحصیل" },
  { value: "bachelor", label: "کارشناسی" },
  { value: "master", label: "کارشناسی ارشد" },
  { value: "phd", label: "دکتری" },
];

export default function AppointmentPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    grade: "",
    fieldOfStudy: "",
    description: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");

  const validatePhone = (phone: string) => /^09[0-9]{9}$/.test(phone.replace(/\s/g, ""));
  const validateEmail = (email: string) => !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.firstName.trim()) newErrors.firstName = "نام الزامی است.";
    if (!formData.lastName.trim()) newErrors.lastName = "نام خانوادگی الزامی است.";
    if (!formData.phone.trim()) {
      newErrors.phone = "شماره تماس الزامی است.";
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = "شماره تماس معتبر نیست. فرمت: 09XXXXXXXXX";
    }
    if (!validateEmail(formData.email)) {
      newErrors.email = "آدرس ایمیل معتبر نیست.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(true);
      } else {
        setServerError(data.error || "خطای سرور. لطفاً دوباره تلاش کنید.");
      }
    } catch {
      setServerError("خطا در اتصال به سرور. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Navbar */}
      <nav style={{
        position: "fixed", top: 0, right: 0, left: 0, zIndex: 1000,
        background: "rgba(27,42,74,0.97)", backdropFilter: "blur(20px)",
        padding: "0.8rem 2rem", boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
      }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.75rem", textDecoration: "none", color: "white" }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg,#D4AF37,#A88B3D)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>🎓</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>دکتر اکبرزاده سقای</div>
              <div style={{ fontSize: "0.72rem", opacity: 0.7 }}>مرکز مشاوره تحصیلی</div>
            </div>
          </Link>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <Link href="/" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "0.9rem", padding: "0.5rem 1rem" }}>
              <i className="fa fa-home" style={{ marginLeft: "0.4rem" }} />خانه
            </Link>
            <Link href="/auth" style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none", fontSize: "0.9rem", padding: "0.5rem 1rem" }}>
              <i className="fa fa-user" style={{ marginLeft: "0.4rem" }} />ورود
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #111C33, #1B2A4A, #243660)",
        paddingTop: "120px",
        paddingBottom: "4rem",
        textAlign: "center",
        color: "white"
      }}>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📅</div>
        <h1 style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", fontWeight: 900, marginBottom: "0.75rem" }}>
          رزرو وقت مشاوره
        </h1>
        <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "1rem", maxWidth: 500, margin: "0 auto" }}>
          فرم زیر را تکمیل کنید. تیم ما در اسرع وقت با شما تماس خواهد گرفت.
        </p>
      </div>

      {/* Main Content */}
      <div style={{ background: "var(--color-pearl)", minHeight: "60vh", padding: "3rem 1rem" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          {success ? (
            <div style={{
              background: "white", borderRadius: 20, padding: "3rem",
              textAlign: "center", boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
              border: "1px solid var(--color-border)"
            }}>
              <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-navy)", marginBottom: "1rem" }}>
                درخواست شما ثبت شد!
              </h2>
              <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1rem" }}>
                درخواست شما با موفقیت ثبت شد. تیم ما در اسرع وقت با شما تماس خواهد گرفت.
              </p>
              <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => { setSuccess(false); setFormData({ firstName: "", lastName: "", phone: "", email: "", grade: "", fieldOfStudy: "", description: "" }); }}
                  className="btn btn-outline"
                >
                  ثبت درخواست جدید
                </button>
                <Link href="/" className="btn btn-navy">
                  <i className="fa fa-home" />
                  بازگشت به خانه
                </Link>
              </div>
            </div>
          ) : (
            <div style={{ background: "white", borderRadius: 20, padding: "2.5rem", boxShadow: "0 4px 20px rgba(0,0,0,0.06)", border: "1px solid var(--color-border)" }}>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--color-navy)", marginBottom: "0.5rem" }}>
                <i className="fa fa-calendar-check" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                اطلاعات درخواست مشاوره
              </h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", marginBottom: "2rem" }}>
                فیلدهای ستاره‌دار الزامی هستند
              </p>

              {serverError && (
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "0.85rem 1rem", color: "#991b1b", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                  <i className="fa fa-exclamation-circle" style={{ marginLeft: "0.5rem" }} />
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="firstName">
                      نام <span className="required">*</span>
                    </label>
                    <input
                      id="firstName" name="firstName" type="text"
                      className={`form-input ${errors.firstName ? "error" : ""}`}
                      placeholder="نام خود را وارد کنید"
                      value={formData.firstName}
                      onChange={handleChange}
                      maxLength={100}
                    />
                    {errors.firstName && <div className="form-error visible">{errors.firstName}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="lastName">
                      نام خانوادگی <span className="required">*</span>
                    </label>
                    <input
                      id="lastName" name="lastName" type="text"
                      className={`form-input ${errors.lastName ? "error" : ""}`}
                      placeholder="نام خانوادگی خود را وارد کنید"
                      value={formData.lastName}
                      onChange={handleChange}
                      maxLength={100}
                    />
                    {errors.lastName && <div className="form-error visible">{errors.lastName}</div>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="phone">
                      شماره تماس <span className="required">*</span>
                    </label>
                    <input
                      id="phone" name="phone" type="tel"
                      className={`form-input ${errors.phone ? "error" : ""}`}
                      placeholder="09XXXXXXXXX"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={11}
                      dir="ltr"
                    />
                    {errors.phone && <div className="form-error visible">{errors.phone}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="email">ایمیل</label>
                    <input
                      id="email" name="email" type="email"
                      className={`form-input ${errors.email ? "error" : ""}`}
                      placeholder="example@email.com"
                      value={formData.email}
                      onChange={handleChange}
                      dir="ltr"
                    />
                    {errors.email && <div className="form-error visible">{errors.email}</div>}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="grade">پایه تحصیلی</label>
                    <select
                      id="grade" name="grade"
                      className="form-select"
                      value={formData.grade}
                      onChange={handleChange}
                    >
                      <option value="">انتخاب کنید...</option>
                      {GRADES.map((g) => (
                        <option key={g.value} value={g.value}>{g.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fieldOfStudy">رشته تحصیلی</label>
                    <input
                      id="fieldOfStudy" name="fieldOfStudy" type="text"
                      className="form-input"
                      placeholder="مثال: ریاضی فیزیک، تجربی..."
                      value={formData.fieldOfStudy}
                      onChange={handleChange}
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="description">توضیحات</label>
                  <textarea
                    id="description" name="description"
                    className="form-textarea"
                    placeholder="توضیحات تکمیلی، سوالات یا نیازهای خاص خود را بنویسید..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-gold btn-lg btn-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                      در حال ثبت...
                    </>
                  ) : (
                    <>
                      <i className="fa fa-check" />
                      ثبت درخواست مشاوره
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Info Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginTop: "2rem" }}>
            {[
              { icon: "⚡", title: "پاسخ سریع", desc: "تیم ما در کمتر از ۲۴ ساعت با شما تماس خواهد گرفت" },
              { icon: "🔒", title: "محرمانگی", desc: "تمامی اطلاعات شما نزد ما محرمانه باقی می‌ماند" },
              { icon: "🎯", title: "مشاوره تخصصی", desc: "مشاوره کاملاً شخصی‌سازی شده بر اساس نیاز شما" },
            ].map((item, i) => (
              <div key={i} style={{
                background: "white", borderRadius: 12, padding: "1.25rem",
                textAlign: "center", border: "1px solid var(--color-border)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
              }}>
                <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>{item.icon}</div>
                <div style={{ fontWeight: 700, color: "var(--color-navy)", marginBottom: "0.35rem", fontSize: "0.9rem" }}>{item.title}</div>
                <div style={{ color: "var(--color-text-muted)", fontSize: "0.8rem", lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ background: "var(--color-navy-dark)", color: "rgba(255,255,255,0.5)", textAlign: "center", padding: "1.5rem", fontSize: "0.8rem" }}>
        © تمامی حقوق برای مرکز مشاوره تحصیلی دکتر اکبرزاده سقای محفوظ است
      </div>
    </>
  );
}
