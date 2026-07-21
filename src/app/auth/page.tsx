"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

export default function AuthPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");

  // Login state
  const [loginData, setLoginData] = useState({ identifier: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [regData, setRegData] = useState({
    firstName: "", lastName: "", phone: "", email: "",
    grade: "", fieldOfStudy: "", password: "", confirmPassword: "",
  });
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regLoading, setRegLoading] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState("");

  // Check if already logged in
  useEffect(() => {
    fetch("/api/auth/me").then((res) => {
      if (res.ok) {
        res.json().then((user) => {
          if (user.role === "admin") router.push("/admin");
          else router.push("/dashboard");
        });
      }
    });
  }, [router]);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginData.identifier || !loginData.password) {
      setLoginError("لطفاً تمامی فیلدها را پر کنید.");
      return;
    }
    setLoginLoading(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(data.redirectTo || "/dashboard");
      } else {
        setLoginError(data.error || "خطا در ورود.");
      }
    } catch {
      setLoginError("خطا در اتصال به سرور.");
    } finally {
      setLoginLoading(false);
    }
  };

  // Register validation
  const validateReg = () => {
    const e: Record<string, string> = {};
    if (!regData.firstName.trim()) e.firstName = "نام الزامی است.";
    if (!regData.lastName.trim()) e.lastName = "نام خانوادگی الزامی است.";
    if (!regData.phone.trim()) {
      e.phone = "شماره تماس الزامی است.";
    } else if (!/^09[0-9]{9}$/.test(regData.phone.replace(/\s/g, ""))) {
      e.phone = "شماره تماس معتبر نیست. فرمت: 09XXXXXXXXX";
    }
    if (!regData.email.trim()) {
      e.email = "ایمیل الزامی است.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) {
      e.email = "آدرس ایمیل معتبر نیست.";
    }
    if (!regData.password) {
      e.password = "رمز عبور الزامی است.";
    } else if (regData.password.length < 8 || !/\d/.test(regData.password)) {
      e.password = "رمز عبور باید حداقل ۸ کاراکتر و شامل عدد باشد.";
    }
    if (regData.password !== regData.confirmPassword) {
      e.confirmPassword = "رمز عبور و تکرار آن یکسان نیستند.";
    }
    setRegErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateReg()) return;
    setRegLoading(true);
    setRegError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(regData),
      });
      const data = await res.json();
      if (res.ok) {
        setRegSuccess(true);
      } else {
        setRegError(data.error || "خطا در ثبت‌نام.");
      }
    } catch {
      setRegError("خطا در اتصال به سرور.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleRegChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRegData((prev) => ({ ...prev, [name]: value }));
    if (regErrors[name]) setRegErrors((prev) => ({ ...prev, [name]: "" }));
  };

  return (
    <div className="auth-page">
      {/* Animated background */}
      <div style={{
        position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none"
      }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            borderRadius: "50%",
            opacity: 0.06,
            background: i % 2 === 0 ? "var(--color-gold)" : "white",
            width: `${100 + i * 60}px`,
            height: `${100 + i * 60}px`,
            right: `${(i * 13) % 100}%`,
            top: `${(i * 17) % 80}%`,
          }} />
        ))}
      </div>

      <div style={{ width: "100%", maxWidth: 480, position: "relative", zIndex: 1 }}>
        {/* Back link */}
        <Link href="/" style={{
          color: "rgba(255,255,255,0.7)", textDecoration: "none",
          fontSize: "0.875rem", display: "flex", alignItems: "center",
          gap: "0.5rem", marginBottom: "1.5rem", justifyContent: "center"
        }}>
          <i className="fa fa-arrow-right" />
          بازگشت به صفحه اصلی
        </Link>

        <div className="auth-card">
          {/* Logo */}
          <div className="auth-logo">
            <div className="auth-logo-icon">🎓</div>
            <div className="auth-logo-title">مرکز مشاوره تحصیلی</div>
            <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>دکتر اکبرزاده سقای</div>
          </div>

          {/* Tabs */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${activeTab === "login" ? "active" : ""}`}
              onClick={() => { setActiveTab("login"); setLoginError(""); }}
            >
              <i className="fa fa-sign-in-alt" style={{ marginLeft: "0.4rem" }} />
              ورود
            </button>
            <button
              className={`auth-tab ${activeTab === "register" ? "active" : ""}`}
              onClick={() => { setActiveTab("register"); setRegError(""); setRegSuccess(false); }}
            >
              <i className="fa fa-user-plus" style={{ marginLeft: "0.4rem" }} />
              ثبت‌نام
            </button>
          </div>

          {/* LOGIN FORM */}
          {activeTab === "login" && (
            <div>
              {loginError && (
                <div className="auth-message error">
                  <i className="fa fa-exclamation-circle" style={{ marginLeft: "0.5rem" }} />
                  {loginError}
                </div>
              )}
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label className="form-label" htmlFor="identifier">
                    ایمیل یا شماره تماس <span className="required">*</span>
                  </label>
                  <input
                    id="identifier"
                    type="text"
                    className="form-input"
                    placeholder="example@email.com یا 09XXXXXXXXX"
                    value={loginData.identifier}
                    onChange={(e) => setLoginData((p) => ({ ...p, identifier: e.target.value }))}
                    dir="ltr"
                    style={{ textAlign: "right" }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">
                    رمز عبور <span className="required">*</span>
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-input"
                    placeholder="رمز عبور"
                    value={loginData.password}
                    onChange={(e) => setLoginData((p) => ({ ...p, password: e.target.value }))}
                    dir="ltr"
                    style={{ textAlign: "right" }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-gold btn-full btn-lg"
                  disabled={loginLoading}
                  style={{ marginTop: "0.5rem" }}
                >
                  {loginLoading ? (
                    <><div className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />در حال ورود...</>
                  ) : (
                    <><i className="fa fa-sign-in-alt" />ورود به حساب</>
                  )}
                </button>
              </form>
              <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                حساب کاربری ندارید؟{" "}
                <button
                  onClick={() => setActiveTab("register")}
                  style={{ background: "none", border: "none", color: "var(--color-gold-dark)", cursor: "pointer", fontWeight: 700, fontFamily: "var(--font-main)", fontSize: "0.875rem" }}
                >
                  ثبت‌نام کنید
                </button>
              </p>
            </div>
          )}

          {/* REGISTER FORM */}
          {activeTab === "register" && (
            <div>
              {regSuccess ? (
                <div style={{ textAlign: "center", padding: "1rem 0" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
                  <h3 style={{ color: "var(--color-navy)", fontWeight: 800, marginBottom: "1rem" }}>ثبت‌نام موفق!</h3>
                  <div className="auth-message success" style={{ display: "block" }}>
                    ثبت‌نام شما با موفقیت انجام شد. لطفاً منتظر تأیید ادمین باشید. پس از تأیید، قادر به ورود و استفاده از امکانات سایت خواهید بود.
                  </div>
                  <button
                    onClick={() => { setActiveTab("login"); setRegSuccess(false); }}
                    className="btn btn-navy btn-full"
                    style={{ marginTop: "1rem" }}
                  >
                    <i className="fa fa-sign-in-alt" />
                    رفتن به صفحه ورود
                  </button>
                </div>
              ) : (
                <>
                  {regError && (
                    <div className="auth-message error">
                      <i className="fa fa-exclamation-circle" style={{ marginLeft: "0.5rem" }} />
                      {regError}
                    </div>
                  )}
                  <form onSubmit={handleRegister} noValidate>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-firstName">
                          نام <span className="required">*</span>
                        </label>
                        <input
                          id="reg-firstName" name="firstName" type="text"
                          className={`form-input ${regErrors.firstName ? "error" : ""}`}
                          placeholder="نام"
                          value={regData.firstName}
                          onChange={handleRegChange}
                          maxLength={100}
                        />
                        {regErrors.firstName && <div className="form-error visible">{regErrors.firstName}</div>}
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-lastName">
                          نام خانوادگی <span className="required">*</span>
                        </label>
                        <input
                          id="reg-lastName" name="lastName" type="text"
                          className={`form-input ${regErrors.lastName ? "error" : ""}`}
                          placeholder="نام خانوادگی"
                          value={regData.lastName}
                          onChange={handleRegChange}
                          maxLength={100}
                        />
                        {regErrors.lastName && <div className="form-error visible">{regErrors.lastName}</div>}
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-phone">
                        شماره تماس <span className="required">*</span>
                      </label>
                      <input
                        id="reg-phone" name="phone" type="tel"
                        className={`form-input ${regErrors.phone ? "error" : ""}`}
                        placeholder="09XXXXXXXXX"
                        value={regData.phone}
                        onChange={handleRegChange}
                        maxLength={11}
                        dir="ltr"
                        style={{ textAlign: "right" }}
                      />
                      {regErrors.phone && <div className="form-error visible">{regErrors.phone}</div>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-email">
                        ایمیل <span className="required">*</span>
                      </label>
                      <input
                        id="reg-email" name="email" type="email"
                        className={`form-input ${regErrors.email ? "error" : ""}`}
                        placeholder="example@email.com"
                        value={regData.email}
                        onChange={handleRegChange}
                        dir="ltr"
                        style={{ textAlign: "right" }}
                      />
                      {regErrors.email && <div className="form-error visible">{regErrors.email}</div>}
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-grade">پایه تحصیلی</label>
                        <select
                          id="reg-grade" name="grade"
                          className="form-select"
                          value={regData.grade}
                          onChange={handleRegChange}
                        >
                          <option value="">انتخاب...</option>
                          {GRADES.map((g) => (
                            <option key={g.value} value={g.value}>{g.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="reg-field">رشته تحصیلی</label>
                        <input
                          id="reg-field" name="fieldOfStudy" type="text"
                          className="form-input"
                          placeholder="مثال: ریاضی فیزیک"
                          value={regData.fieldOfStudy}
                          onChange={handleRegChange}
                          maxLength={100}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-password">
                        رمز عبور <span className="required">*</span>
                      </label>
                      <input
                        id="reg-password" name="password" type="password"
                        className={`form-input ${regErrors.password ? "error" : ""}`}
                        placeholder="حداقل ۸ کاراکتر + یک عدد"
                        value={regData.password}
                        onChange={handleRegChange}
                        dir="ltr"
                        style={{ textAlign: "right" }}
                      />
                      {regErrors.password && <div className="form-error visible">{regErrors.password}</div>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-confirm">
                        تکرار رمز عبور <span className="required">*</span>
                      </label>
                      <input
                        id="reg-confirm" name="confirmPassword" type="password"
                        className={`form-input ${regErrors.confirmPassword ? "error" : ""}`}
                        placeholder="رمز عبور را دوباره وارد کنید"
                        value={regData.confirmPassword}
                        onChange={handleRegChange}
                        dir="ltr"
                        style={{ textAlign: "right" }}
                      />
                      {regErrors.confirmPassword && <div className="form-error visible">{regErrors.confirmPassword}</div>}
                    </div>

                    <button
                      type="submit"
                      className="btn btn-navy btn-full btn-lg"
                      disabled={regLoading}
                      style={{ marginTop: "0.5rem" }}
                    >
                      {regLoading ? (
                        <><div className="loading-spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />در حال ثبت‌نام...</>
                      ) : (
                        <><i className="fa fa-user-plus" />ثبت‌نام</>
                      )}
                    </button>
                  </form>
                  <p style={{ textAlign: "center", marginTop: "1rem", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    با ثبت‌نام، شرایط و قوانین سایت را می‌پذیرید
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
