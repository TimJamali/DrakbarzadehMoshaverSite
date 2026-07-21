"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toJalaliDate, formatDuration, ADMIN_REACTIONS, GRADE_LABELS } from "@/lib/utils";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  grade: string | null;
  fieldOfStudy: string | null;
  role: string;
  status: string;
  unreadNotifications: number;
}

interface ReportEntry {
  id: number;
  bookName: string;
  chapter: string | null;
  lesson: string | null;
  studyDurationMinutes: number;
  testsCount: number;
  correctAnswers: number;
}

interface Report {
  id: number;
  reportDate: string;
  adminReaction: string | null;
  adminFeedback: string | null;
  createdAt: string;
  entries: ReportEntry[];
}

interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface FormEntry {
  bookName: string;
  chapter: string;
  lesson: string;
  studyDurationMinutes: string;
  testsCount: string;
  correctAnswers: string;
}

const GRADES_LIST = [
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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Report form
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [entries, setEntries] = useState<FormEntry[]>([{ bookName: "", chapter: "", lesson: "", studyDurationMinutes: "", testsCount: "", correctAnswers: "" }]);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMsg, setReportMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Reports history
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsPage, setReportsPage] = useState(1);

  // Notifications
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Profile edit
  const [profileData, setProfileData] = useState({ firstName: "", lastName: "", phone: "", grade: "", fieldOfStudy: "" });
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwData, setPwData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwMsg, setPwMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        router.push("/auth");
        return;
      }
      const data = await res.json();
      if (data.role === "admin") {
        router.push("/admin");
        return;
      }
      setUser(data);
      setProfileData({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        phone: data.phone || "",
        grade: data.grade || "",
        fieldOfStudy: data.fieldOfStudy || "",
      });
    } catch {
      router.push("/auth");
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const res = await fetch(`/api/reports?page=${reportsPage}&limit=5`);
      const data = await res.json();
      setReports(data.reports || []);
    } finally {
      setReportsLoading(false);
    }
  }, [reportsPage]);

  const fetchNotifications = useCallback(async () => {
    const res = await fetch("/api/user/notifications");
    const data = await res.json();
    setNotifications(data.notifications || []);
  }, []);

  useEffect(() => {
    if (activeSection === "reports-history") fetchReports();
    if (activeSection === "notifications") fetchNotifications();
  }, [activeSection, fetchReports, fetchNotifications]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
  };

  const addEntry = () => {
    setEntries((prev) => [...prev, { bookName: "", chapter: "", lesson: "", studyDurationMinutes: "", testsCount: "", correctAnswers: "" }]);
  };

  const removeEntry = (idx: number) => {
    if (entries.length === 1) return;
    setEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateEntry = (idx: number, field: keyof FormEntry, value: string) => {
    setEntries((prev) => prev.map((e, i) => i === idx ? { ...e, [field]: value } : e));
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportMsg(null);

    if (entries.some((e) => !e.bookName.trim())) {
      setReportMsg({ type: "error", text: "نام کتاب/درس برای همه ردیف‌ها الزامی است." });
      return;
    }
    if (entries.some((e) => !e.studyDurationMinutes || parseInt(e.studyDurationMinutes) < 1)) {
      setReportMsg({ type: "error", text: "مدت زمان مطالعه برای همه ردیف‌ها الزامی است." });
      return;
    }

    setReportLoading(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportDate,
          entries: entries.map((e) => ({
            ...e,
            studyDurationMinutes: parseInt(e.studyDurationMinutes) || 0,
            testsCount: parseInt(e.testsCount) || 0,
            correctAnswers: parseInt(e.correctAnswers) || 0,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReportMsg({ type: "success", text: "گزارش کار با موفقیت ثبت شد. ✓" });
        setEntries([{ bookName: "", chapter: "", lesson: "", studyDurationMinutes: "", testsCount: "", correctAnswers: "" }]);
        setReportDate(new Date().toISOString().split("T")[0]);
      } else {
        setReportMsg({ type: "error", text: data.error || "خطا در ثبت گزارش." });
      }
    } catch {
      setReportMsg({ type: "error", text: "خطا در اتصال به سرور." });
    } finally {
      setReportLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileData),
      });
      const data = await res.json();
      if (res.ok) {
        setProfileMsg({ type: "success", text: "اطلاعات پروفایل به‌روز شد." });
        fetchUser();
      } else {
        setProfileMsg({ type: "error", text: data.error || "خطا در به‌روزرسانی." });
      }
    } catch {
      setProfileMsg({ type: "error", text: "خطا در اتصال." });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwData.newPassword !== pwData.confirmPassword) {
      setPwMsg({ type: "error", text: "رمز عبور جدید و تکرار آن یکسان نیستند." });
      return;
    }
    setPwLoading(true);
    setPwMsg(null);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwData.currentPassword, newPassword: pwData.newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwMsg({ type: "success", text: "رمز عبور با موفقیت تغییر کرد." });
        setPwData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        setPwMsg({ type: "error", text: data.error || "خطا در تغییر رمز عبور." });
      }
    } catch {
      setPwMsg({ type: "error", text: "خطا در اتصال." });
    } finally {
      setPwLoading(false);
    }
  };

  const markNotifRead = async (id: number) => {
    await fetch("/api/user/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
    if (user) setUser({ ...user, unreadNotifications: Math.max(0, user.unreadNotifications - 1) });
  };

  const markAllRead = async () => {
    await fetch("/api/user/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ markAllRead: true }) });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (user) setUser({ ...user, unreadNotifications: 0 });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--color-pearl)" }}>
        <div style={{ textAlign: "center" }}>
          <div className="loading-spinner" style={{ margin: "0 auto 1rem" }} />
          <p style={{ color: "var(--color-text-muted)" }}>در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (user.status !== "approved") {
    return (
      <div className="pending-page">
        <div className="pending-card">
          <div className="pending-icon">⏳</div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-navy)", marginBottom: "1rem" }}>
            در انتظار تأیید
          </h2>
          <p style={{ color: "var(--color-text-secondary)", lineHeight: 1.8, marginBottom: "2rem" }}>
            حساب کاربری شما در انتظار تأیید ادمین است. پس از تأیید، به صفحه داشبورد دسترسی خواهید داشت.
          </p>
          <div style={{ background: "var(--color-pearl)", borderRadius: 10, padding: "1rem", marginBottom: "1.5rem", fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
            <strong>نام:</strong> {user.firstName} {user.lastName}<br />
            <strong>ایمیل:</strong> {user.email}
          </div>
          <button onClick={handleLogout} className="btn btn-outline btn-full">
            <i className="fa fa-sign-out-alt" />
            خروج
          </button>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "overview", icon: "fa-home", label: "داشبورد" },
    { id: "new-report", icon: "fa-plus-circle", label: "ثبت گزارش کار" },
    { id: "reports-history", icon: "fa-history", label: "تاریخچه گزارش‌ها" },
    { id: "notifications", icon: "fa-bell", label: "اعلان‌ها", badge: user.unreadNotifications },
    { id: "profile", icon: "fa-user-cog", label: "پروفایل" },
  ];

  return (
    <div>
      {/* Navbar */}
      <nav style={{
        position: "fixed", top: 0, right: 0, left: 0, zIndex: 200,
        background: "rgba(27,42,74,0.97)", backdropFilter: "blur(20px)",
        padding: "0.8rem 1.5rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", boxShadow: "0 2px 10px rgba(0,0,0,0.15)"
      }}>
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "0.6rem", textDecoration: "none", color: "white" }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#D4AF37,#A88B3D)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>🎓</div>
          <span style={{ fontWeight: 700, fontSize: "0.9rem" }}>مرکز مشاوره تحصیلی</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <button
            onClick={() => { setActiveSection("notifications"); setSidebarOpen(false); fetchNotifications(); }}
            style={{ background: "none", border: "none", color: "white", cursor: "pointer", position: "relative", fontSize: "1.1rem", padding: "0.4rem" }}
          >
            <i className="fa fa-bell" />
            {user.unreadNotifications > 0 && (
              <span className="notif-count">{user.unreadNotifications}</span>
            )}
          </button>
          <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.875rem" }}>
            {user.firstName} {user.lastName}
          </span>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontSize: "1.2rem", padding: "0.4rem" }}
          >
            <i className="fa fa-bars" />
          </button>
        </div>
      </nav>

      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user.firstName.charAt(0)}
            </div>
            <div className="sidebar-user-name">{user.firstName} {user.lastName}</div>
            <div className="sidebar-user-role">دانش‌آموز</div>
            {user.grade && (
              <div style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.55)", marginTop: "0.35rem" }}>
                {GRADE_LABELS[user.grade] || user.grade}
              </div>
            )}
          </div>

          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`sidebar-nav-item ${activeSection === item.id ? "active" : ""}`}
                onClick={() => { setActiveSection(item.id); setSidebarOpen(false); }}
              >
                <i className={`fa ${item.icon}`} style={{ width: 20 }} />
                {item.label}
                {item.badge ? <span className="badge">{item.badge}</span> : null}
              </button>
            ))}
          </nav>

          <div className="sidebar-logout">
            <button onClick={handleLogout} className="btn btn-danger btn-full btn-sm">
              <i className="fa fa-sign-out-alt" />
              خروج از حساب
            </button>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 150 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main */}
        <main className="dashboard-main">

          {/* ====== OVERVIEW ====== */}
          {activeSection === "overview" && (
            <div>
              <div className="dashboard-header">
                <h1>سلام، {user.firstName} عزیز! 👋</h1>
                <p>به پنل کاربری خوش آمدید. از اینجا می‌توانید گزارش‌های مطالعاتی خود را ثبت کنید.</p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.25rem", marginBottom: "2rem" }}>
                {[
                  { icon: "fa-graduation-cap", label: "پایه تحصیلی", value: user.grade ? (GRADE_LABELS[user.grade] || user.grade) : "ثبت نشده", color: "gold" },
                  { icon: "fa-book", label: "رشته تحصیلی", value: user.fieldOfStudy || "ثبت نشده", color: "navy" },
                  { icon: "fa-bell", label: "اعلان‌های خوانده نشده", value: String(user.unreadNotifications), color: user.unreadNotifications > 0 ? "red" : "green" },
                  { icon: "fa-check-circle", label: "وضعیت حساب", value: "تأیید شده ✓", color: "green" },
                ].map((s, i) => (
                  <div key={i} className="stat-dash-card">
                    <div className={`stat-dash-icon ${s.color}`}>
                      <i className={`fa ${s.icon}`} />
                    </div>
                    <div>
                      <div className="stat-dash-number" style={{ fontSize: "1rem", fontWeight: 700 }}>{s.value}</div>
                      <div className="stat-dash-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📝</div>
                  <h3 style={{ fontWeight: 700, color: "var(--color-navy)", marginBottom: "0.5rem" }}>ثبت گزارش کار</h3>
                  <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>گزارش مطالعات امروز خود را ثبت کنید</p>
                  <button onClick={() => setActiveSection("new-report")} className="btn btn-gold btn-full">
                    <i className="fa fa-plus" />
                    ثبت گزارش
                  </button>
                </div>
                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", textAlign: "center" }}>
                  <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📊</div>
                  <h3 style={{ fontWeight: 700, color: "var(--color-navy)", marginBottom: "0.5rem" }}>تاریخچه گزارش‌ها</h3>
                  <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>مشاهده و پیگیری گزارش‌های قبلی</p>
                  <button onClick={() => setActiveSection("reports-history")} className="btn btn-navy btn-full">
                    <i className="fa fa-history" />
                    مشاهده تاریخچه
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ====== NEW REPORT ====== */}
          {activeSection === "new-report" && (
            <div>
              <div className="dashboard-header">
                <h1>ثبت گزارش کار روزانه</h1>
                <p>مطالعات امروز خود را وارد کنید. می‌توانید چندین درس را در یک گزارش ثبت کنید.</p>
              </div>

              {reportMsg && (
                <div style={{
                  padding: "1rem", borderRadius: 10, marginBottom: "1.5rem",
                  background: reportMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                  border: `1px solid ${reportMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                  color: reportMsg.type === "success" ? "#065f46" : "#991b1b",
                  fontSize: "0.9rem"
                }}>
                  <i className={`fa ${reportMsg.type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}`} style={{ marginLeft: "0.5rem" }} />
                  {reportMsg.text}
                </div>
              )}

              <form onSubmit={handleSubmitReport}>
                <div style={{ background: "white", borderRadius: 16, padding: "1.5rem", marginBottom: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <div className="form-group" style={{ marginBottom: 0, maxWidth: 200 }}>
                    <label className="form-label" htmlFor="reportDate">تاریخ گزارش</label>
                    <input
                      id="reportDate" type="date"
                      className="form-input"
                      value={reportDate}
                      onChange={(e) => setReportDate(e.target.value)}
                      dir="ltr"
                    />
                  </div>
                </div>

                {entries.map((entry, idx) => (
                  <div key={idx} className="report-entry">
                    <div className="report-entry-header">
                      <div className="report-entry-title">
                        <i className="fa fa-book-open" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                        درس {idx + 1}
                      </div>
                      {entries.length > 1 && (
                        <button type="button" onClick={() => removeEntry(idx)} className="btn btn-danger btn-sm">
                          <i className="fa fa-trash" />
                          حذف
                        </button>
                      )}
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">نام کتاب / درس <span className="required">*</span></label>
                        <input
                          type="text" className="form-input"
                          placeholder="مثال: ریاضی، عربی، فیزیک..."
                          value={entry.bookName}
                          onChange={(e) => updateEntry(idx, "bookName", e.target.value)}
                          maxLength={255}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">فصل</label>
                        <input
                          type="text" className="form-input"
                          placeholder="شماره یا نام فصل"
                          value={entry.chapter}
                          onChange={(e) => updateEntry(idx, "chapter", e.target.value)}
                          maxLength={100}
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">درس / مبحث</label>
                        <input
                          type="text" className="form-input"
                          placeholder="موضوع مطالعه شده"
                          value={entry.lesson}
                          onChange={(e) => updateEntry(idx, "lesson", e.target.value)}
                          maxLength={255}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">مدت زمان مطالعه (دقیقه) <span className="required">*</span></label>
                        <input
                          type="number" className="form-input"
                          placeholder="مثال: 90"
                          min="1" max="1440"
                          value={entry.studyDurationMinutes}
                          onChange={(e) => updateEntry(idx, "studyDurationMinutes", e.target.value)}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">تعداد تست</label>
                        <input
                          type="number" className="form-input"
                          placeholder="۰"
                          min="0"
                          value={entry.testsCount}
                          onChange={(e) => updateEntry(idx, "testsCount", e.target.value)}
                          dir="ltr"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">تعداد تست صحیح</label>
                        <input
                          type="number" className="form-input"
                          placeholder="۰"
                          min="0"
                          value={entry.correctAnswers}
                          onChange={(e) => updateEntry(idx, "correctAnswers", e.target.value)}
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addEntry}
                  className="btn btn-outline btn-full"
                  style={{ marginBottom: "1.5rem", borderStyle: "dashed" }}
                >
                  <i className="fa fa-plus" />
                  افزودن درس دیگر
                </button>

                <button type="submit" className="btn btn-gold btn-lg btn-full" disabled={reportLoading}>
                  {reportLoading ? (
                    <><div className="loading-spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />در حال ثبت...</>
                  ) : (
                    <><i className="fa fa-check" />ثبت گزارش کار</>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ====== REPORTS HISTORY ====== */}
          {activeSection === "reports-history" && (
            <div>
              <div className="dashboard-header">
                <h1>تاریخچه گزارش‌ها</h1>
                <p>گزارش‌های مطالعاتی ثبت شده شما و بازخورد مشاور</p>
              </div>

              {reportsLoading ? (
                <div style={{ textAlign: "center", padding: "3rem" }}>
                  <div className="loading-spinner" style={{ margin: "0 auto" }} />
                </div>
              ) : reports.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📋</div>
                  <div className="empty-state-title">هنوز گزارش کاری ثبت نشده است</div>
                  <div className="empty-state-desc">با کلیک روی «ثبت گزارش کار» اولین گزارش خود را ثبت کنید.</div>
                  <button onClick={() => setActiveSection("new-report")} className="btn btn-gold" style={{ marginTop: "1rem" }}>
                    ثبت گزارش
                  </button>
                </div>
              ) : (
                <div>
                  {reports.map((report) => (
                    <div key={report.id} className="report-card">
                      <div className="report-card-header">
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-navy)" }}>
                            <i className="fa fa-calendar" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                            {toJalaliDate(report.reportDate)}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                            {report.entries.length} درس — {report.entries.reduce((sum, e) => sum + e.studyDurationMinutes, 0)} دقیقه مطالعه
                          </div>
                        </div>
                        {report.adminReaction && (
                          <div className="badge badge-gold">
                            {ADMIN_REACTIONS[report.adminReaction]?.emoji} {ADMIN_REACTIONS[report.adminReaction]?.label}
                          </div>
                        )}
                      </div>
                      <div className="report-card-body">
                        <table className="report-entries-table">
                          <thead>
                            <tr>
                              <th>کتاب / درس</th>
                              <th>فصل</th>
                              <th>مبحث</th>
                              <th>مدت مطالعه</th>
                              <th>تست</th>
                              <th>صحیح</th>
                            </tr>
                          </thead>
                          <tbody>
                            {report.entries.map((entry) => (
                              <tr key={entry.id}>
                                <td><strong>{entry.bookName}</strong></td>
                                <td>{entry.chapter || "—"}</td>
                                <td>{entry.lesson || "—"}</td>
                                <td>{formatDuration(entry.studyDurationMinutes)}</td>
                                <td>{entry.testsCount}</td>
                                <td>{entry.correctAnswers}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>

                        {report.adminFeedback && (
                          <div style={{ marginTop: "1rem", padding: "0.85rem 1rem", background: "rgba(197,165,90,0.08)", borderRadius: 10, border: "1px solid rgba(197,165,90,0.2)" }}>
                            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--color-gold-dark)", marginBottom: "0.35rem" }}>
                              <i className="fa fa-comment" style={{ marginLeft: "0.4rem" }} />
                              نظر مشاور:
                            </div>
                            <div style={{ fontSize: "0.875rem", color: "var(--color-text-primary)" }}>{report.adminFeedback}</div>
                          </div>
                        )}

                        {!report.adminReaction && !report.adminFeedback && (
                          <div style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "var(--color-text-muted)", fontStyle: "italic" }}>
                            در انتظار بررسی مشاور...
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  <div className="pagination">
                    <button
                      className="page-btn"
                      disabled={reportsPage <= 1}
                      onClick={() => setReportsPage((p) => p - 1)}
                    >
                      <i className="fa fa-chevron-right" />
                    </button>
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", padding: "0 1rem" }}>
                      صفحه {reportsPage}
                    </span>
                    <button
                      className="page-btn"
                      disabled={reports.length < 5}
                      onClick={() => setReportsPage((p) => p + 1)}
                    >
                      <i className="fa fa-chevron-left" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ====== NOTIFICATIONS ====== */}
          {activeSection === "notifications" && (
            <div>
              <div className="dashboard-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div>
                  <h1>اعلان‌ها</h1>
                  <p>پیام‌ها و اعلان‌های دریافتی از مشاور</p>
                </div>
                {notifications.some((n) => !n.isRead) && (
                  <button onClick={markAllRead} className="btn btn-outline btn-sm">
                    <i className="fa fa-check-double" />
                    علامت‌گذاری همه
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🔔</div>
                  <div className="empty-state-title">اعلان جدیدی وجود ندارد</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      style={{
                        background: notif.isRead ? "white" : "rgba(197,165,90,0.06)",
                        border: `1px solid ${notif.isRead ? "var(--color-border)" : "rgba(197,165,90,0.25)"}`,
                        borderRadius: 12, padding: "1rem 1.25rem",
                        display: "flex", alignItems: "flex-start", gap: "1rem",
                        cursor: notif.isRead ? "default" : "pointer",
                        transition: "all 0.2s"
                      }}
                      onClick={() => !notif.isRead && markNotifRead(notif.id)}
                    >
                      <div style={{
                        width: 10, height: 10, borderRadius: "50%",
                        background: notif.isRead ? "transparent" : "var(--color-gold)",
                        marginTop: 4, flexShrink: 0
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: "0.9rem", color: "var(--color-text-primary)", lineHeight: 1.6 }}>
                          {notif.message}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.4rem" }}>
                          {toJalaliDate(notif.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ====== PROFILE ====== */}
          {activeSection === "profile" && (
            <div>
              <div className="dashboard-header">
                <h1>پروفایل من</h1>
                <p>اطلاعات حساب کاربری خود را مدیریت کنید</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                {/* Profile info */}
                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-navy)", marginBottom: "1.5rem" }}>
                    <i className="fa fa-user" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                    اطلاعات شخصی
                  </h3>
                  {profileMsg && (
                    <div style={{
                      padding: "0.75rem 1rem", borderRadius: 8, marginBottom: "1rem",
                      background: profileMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${profileMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                      color: profileMsg.type === "success" ? "#065f46" : "#991b1b",
                      fontSize: "0.85rem"
                    }}>
                      {profileMsg.text}
                    </div>
                  )}
                  <form onSubmit={handleProfileUpdate}>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">نام</label>
                        <input type="text" className="form-input" value={profileData.firstName} onChange={(e) => setProfileData((p) => ({ ...p, firstName: e.target.value }))} maxLength={100} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">نام خانوادگی</label>
                        <input type="text" className="form-input" value={profileData.lastName} onChange={(e) => setProfileData((p) => ({ ...p, lastName: e.target.value }))} maxLength={100} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">شماره تماس</label>
                      <input type="tel" className="form-input" value={profileData.phone} onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))} dir="ltr" style={{ textAlign: "right" }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">پایه تحصیلی</label>
                      <select className="form-select" value={profileData.grade} onChange={(e) => setProfileData((p) => ({ ...p, grade: e.target.value }))}>
                        <option value="">انتخاب کنید...</option>
                        {GRADES_LIST.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">رشته تحصیلی</label>
                      <input type="text" className="form-input" value={profileData.fieldOfStudy} onChange={(e) => setProfileData((p) => ({ ...p, fieldOfStudy: e.target.value }))} maxLength={100} />
                    </div>
                    <button type="submit" className="btn btn-gold btn-full" disabled={profileLoading}>
                      {profileLoading ? "در حال ذخیره..." : <><i className="fa fa-save" />ذخیره تغییرات</>}
                    </button>
                  </form>
                </div>

                {/* Change password */}
                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-navy)", marginBottom: "1.5rem" }}>
                    <i className="fa fa-lock" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                    تغییر رمز عبور
                  </h3>
                  {pwMsg && (
                    <div style={{
                      padding: "0.75rem 1rem", borderRadius: 8, marginBottom: "1rem",
                      background: pwMsg.type === "success" ? "#ecfdf5" : "#fef2f2",
                      border: `1px solid ${pwMsg.type === "success" ? "#a7f3d0" : "#fecaca"}`,
                      color: pwMsg.type === "success" ? "#065f46" : "#991b1b",
                      fontSize: "0.85rem"
                    }}>
                      {pwMsg.text}
                    </div>
                  )}
                  <form onSubmit={handlePasswordChange}>
                    <div className="form-group">
                      <label className="form-label">رمز عبور فعلی</label>
                      <input type="password" className="form-input" value={pwData.currentPassword} onChange={(e) => setPwData((p) => ({ ...p, currentPassword: e.target.value }))} dir="ltr" style={{ textAlign: "right" }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">رمز عبور جدید</label>
                      <input type="password" className="form-input" value={pwData.newPassword} onChange={(e) => setPwData((p) => ({ ...p, newPassword: e.target.value }))} dir="ltr" style={{ textAlign: "right" }} />
                      <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginTop: "0.35rem" }}>
                        حداقل ۸ کاراکتر و شامل یک عدد
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">تکرار رمز عبور جدید</label>
                      <input type="password" className="form-input" value={pwData.confirmPassword} onChange={(e) => setPwData((p) => ({ ...p, confirmPassword: e.target.value }))} dir="ltr" style={{ textAlign: "right" }} />
                    </div>
                    <button type="submit" className="btn btn-navy btn-full" disabled={pwLoading}>
                      {pwLoading ? "در حال تغییر..." : <><i className="fa fa-key" />تغییر رمز عبور</>}
                    </button>
                  </form>

                  {/* Account info */}
                  <div style={{ marginTop: "2rem", padding: "1rem", background: "var(--color-pearl)", borderRadius: 10, fontSize: "0.85rem" }}>
                    <div style={{ fontWeight: 700, color: "var(--color-navy)", marginBottom: "0.75rem" }}>اطلاعات حساب</div>
                    <div style={{ color: "var(--color-text-secondary)", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      <div><strong>ایمیل:</strong> {user.email}</div>
                      <div><strong>وضعیت:</strong> <span className="badge badge-approved">تأیید شده</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
