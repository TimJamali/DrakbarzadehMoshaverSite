"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toJalaliDate, formatDuration, ADMIN_REACTIONS, GRADE_LABELS, APPOINTMENT_STATUS_LABELS, USER_STATUS_LABELS } from "@/lib/utils";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  grade: string | null;
  fieldOfStudy: string | null;
  role: string | null;
  status: string | null;
  createdAt: string | null;
}

interface ReportEntry {
  id: number;
  bookName: string;
  chapter: string | null;
  lesson: string | null;
  studyDurationMinutes: number;
  testsCount: number | null;
  correctAnswers: number | null;
}

interface Report {
  id: number;
  userId: number | null;
  reportDate: string;
  adminReaction: string | null;
  adminFeedback: string | null;
  createdAt: string | null;
  userFirstName: string | null;
  userLastName: string | null;
  userPhone: string | null;
  userGrade: string | null;
  entries: ReportEntry[];
}

interface Appointment {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  grade: string | null;
  fieldOfStudy: string | null;
  description: string | null;
  status: string | null;
  createdAt: string | null;
}

interface Stats {
  totalUsers: number;
  pendingUsers: number;
  approvedUsers: number;
  totalAppointments: number;
  pendingAppointments: number;
  todayReports: number;
}

type AdminSection = "overview" | "pending-users" | "approved-users" | "all-users" | "reports" | "appointments" | "settings";

export default function AdminPage() {
  const router = useRouter();
  const [adminName, setAdminName] = useState("ادمین");
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data states
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Filters
  const [userFilter, setUserFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [reportsUserFilter, setReportsUserFilter] = useState("");
  const [reportsFrom, setReportsFrom] = useState("");
  const [reportsTo, setReportsTo] = useState("");
  const [apptFilter, setApptFilter] = useState("all");
  const [apptSearch, setApptSearch] = useState("");

  // Pagination
  const [usersPage, setUsersPage] = useState(1);
  const [reportsPage, setReportsPage] = useState(1);
  const [apptPage, setApptPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);

  // Feedback
  const [feedbackDraft, setFeedbackDraft] = useState<Record<number, string>>({});
  const [feedbackSaving, setFeedbackSaving] = useState<Record<number, boolean>>({});

  // Toast
  const [toast, setToast] = useState<{ type: string; text: string } | null>(null);

  const showToast = (type: string, text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) { router.push("/auth"); return; }
      const user = await res.json();
      if (user.role !== "admin") { router.push("/dashboard"); return; }
      setAdminName(`${user.firstName} ${user.lastName}`);
    } catch {
      router.push("/auth");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = useCallback(async () => {
    const res = await fetch("/api/admin/stats");
    if (res.ok) setStats(await res.json());
  }, []);

  const fetchUsers = useCallback(async (status = userFilter, search = userSearch, page = usersPage) => {
    const params = new URLSearchParams({ status, page: String(page), limit: "15" });
    if (search) params.append("search", search);
    const res = await fetch(`/api/admin/users?${params}`);
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users);
      setUsersTotalPages(data.pages || 1);
    }
  }, [userFilter, userSearch, usersPage]);

  const fetchReports = useCallback(async () => {
    const params = new URLSearchParams({ page: String(reportsPage), limit: "10" });
    if (reportsUserFilter) params.append("userId", reportsUserFilter);
    if (reportsFrom) params.append("from", reportsFrom);
    if (reportsTo) params.append("to", reportsTo);
    const res = await fetch(`/api/reports?${params}`);
    if (res.ok) {
      const data = await res.json();
      setReports(data.reports || []);
      // Initialize feedback drafts
      const drafts: Record<number, string> = {};
      (data.reports || []).forEach((r: Report) => {
        if (r.adminFeedback) drafts[r.id] = r.adminFeedback;
      });
      setFeedbackDraft((prev) => ({ ...drafts, ...prev }));
    }
  }, [reportsPage, reportsUserFilter, reportsFrom, reportsTo]);

  const fetchAppointments = useCallback(async () => {
    const params = new URLSearchParams({ page: String(apptPage), limit: "15", status: apptFilter });
    if (apptSearch) params.append("search", apptSearch);
    const res = await fetch(`/api/appointments?${params}`);
    if (res.ok) {
      const data = await res.json();
      setAppointments(data.appointments || []);
    }
  }, [apptPage, apptFilter, apptSearch]);

  useEffect(() => {
    if (!loading) fetchStats();
  }, [loading, fetchStats]);

  useEffect(() => {
    if (!loading && (activeSection === "pending-users" || activeSection === "approved-users" || activeSection === "all-users")) {
      const statusMap: Record<string, string> = { "pending-users": "pending", "approved-users": "approved", "all-users": "all" };
      fetchUsers(statusMap[activeSection] || userFilter);
    }
    if (!loading && activeSection === "reports") fetchReports();
    if (!loading && activeSection === "appointments") fetchAppointments();
  }, [activeSection, loading, fetchUsers, fetchReports, fetchAppointments]);

  const handleUserStatus = async (userId: number, status: string) => {
    if (!confirm(`آیا مطمئن هستید؟`)) return;
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast("success", "وضعیت کاربر با موفقیت تغییر کرد.");
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, status } : u));
      fetchStats();
    } else {
      showToast("error", "خطا در تغییر وضعیت.");
    }
  };

  const handleReactionUpdate = async (reportId: number, reaction: string | null) => {
    const currentReport = reports.find((r) => r.id === reportId);
    const newReaction = currentReport?.adminReaction === reaction ? null : reaction;
    const res = await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminReaction: newReaction }),
    });
    if (res.ok) {
      setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, adminReaction: newReaction } : r));
      showToast("success", "بازخورد ثبت شد.");
    } else {
      showToast("error", "خطا در ثبت بازخورد.");
    }
  };

  const handleFeedbackSave = async (reportId: number) => {
    setFeedbackSaving((prev) => ({ ...prev, [reportId]: true }));
    const res = await fetch(`/api/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminFeedback: feedbackDraft[reportId] || "" }),
    });
    if (res.ok) {
      setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, adminFeedback: feedbackDraft[reportId] || null } : r));
      showToast("success", "بازخورد متنی ذخیره شد.");
    } else {
      showToast("error", "خطا در ذخیره بازخورد.");
    }
    setFeedbackSaving((prev) => ({ ...prev, [reportId]: false }));
  };

  const handleApptStatus = async (id: number, status: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
      showToast("success", "وضعیت درخواست تغییر کرد.");
    } else {
      showToast("error", "خطا در تغییر وضعیت.");
    }
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (reportsFrom) params.append("from", reportsFrom);
    if (reportsTo) params.append("to", reportsTo);
    if (reportsUserFilter) params.append("userId", reportsUserFilter);
    window.open(`/api/admin/export?${params}`, "_blank");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/auth");
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <div className="loading-spinner" style={{ margin: "0 auto 1rem" }} />
          <p>در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminSection; icon: string; label: string }[] = [
    { id: "overview", icon: "fa-chart-bar", label: "داشبورد" },
    { id: "pending-users", icon: "fa-user-clock", label: "کاربران در انتظار" },
    { id: "approved-users", icon: "fa-user-check", label: "کاربران تأیید شده" },
    { id: "all-users", icon: "fa-users", label: "همه کاربران" },
    { id: "reports", icon: "fa-file-alt", label: "گزارش کارها" },
    { id: "appointments", icon: "fa-calendar-check", label: "درخواست‌های مشاوره" },
    { id: "settings", icon: "fa-cog", label: "تنظیمات" },
  ];

  const StatusBadge = ({ status }: { status: string | null }) => {
    const cls: Record<string, string> = {
      pending: "badge-pending", approved: "badge-approved",
      rejected: "badge-rejected", suspended: "badge-suspended",
      contacted: "badge-contacted", completed: "badge-completed",
    };
    return (
      <span className={`badge ${cls[status || ""] || "badge-pending"}`}>
        {USER_STATUS_LABELS[status || ""] || APPOINTMENT_STATUS_LABELS[status || ""] || status}
      </span>
    );
  };

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`} style={{
          position: "fixed", top: "1.5rem", left: "1.5rem", zIndex: 9999,
          animation: "slideIn 0.3s ease"
        }}>
          <i className={`fa ${toast.type === "success" ? "fa-check-circle" : "fa-exclamation-circle"}`} />
          {toast.text}
        </div>
      )}

      {/* Navbar */}
      <nav style={{
        position: "fixed", top: 0, right: 0, left: 0, zIndex: 200,
        background: "rgba(27,42,74,0.98)", backdropFilter: "blur(20px)",
        padding: "0.8rem 1.5rem", display: "flex", alignItems: "center",
        justifyContent: "space-between", boxShadow: "0 2px 10px rgba(0,0,0,0.2)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "white" }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#D4AF37,#A88B3D)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>🎓</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>پنل مدیریت</div>
            <div style={{ fontSize: "0.7rem", opacity: 0.65 }}>مرکز مشاوره تحصیلی</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.875rem" }}>
            <i className="fa fa-user-shield" style={{ marginLeft: "0.4rem", color: "var(--color-gold)" }} />
            {adminName}
          </span>
          <Link href="/" style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "0.85rem" }}>
            <i className="fa fa-home" />
          </Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "none", border: "none", color: "white", cursor: "pointer", fontSize: "1.1rem" }}>
            <i className="fa fa-bars" />
          </button>
        </div>
      </nav>

      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
          <div className="sidebar-user" style={{ padding: "1.25rem" }}>
            <div className="sidebar-user-avatar" style={{ fontSize: "1.2rem" }}>🛡️</div>
            <div className="sidebar-user-name">{adminName}</div>
            <div className="sidebar-user-role">مدیر سیستم</div>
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
                {item.id === "pending-users" && stats && stats.pendingUsers > 0 && (
                  <span className="badge">{stats.pendingUsers}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-logout">
            <button onClick={handleLogout} className="btn btn-danger btn-full btn-sm">
              <i className="fa fa-sign-out-alt" />
              خروج
            </button>
          </div>
        </aside>

        {sidebarOpen && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 150 }} onClick={() => setSidebarOpen(false)} />
        )}

        <main className="dashboard-main">

          {/* ====== OVERVIEW ====== */}
          {activeSection === "overview" && (
            <div>
              <div className="dashboard-header">
                <h1>داشبورد مدیریت</h1>
                <p>خلاصه وضعیت سیستم و آمار کلی</p>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                {[
                  { icon: "fa-users", label: "کل کاربران", value: stats?.totalUsers || 0, color: "navy" },
                  { icon: "fa-user-clock", label: "در انتظار تأیید", value: stats?.pendingUsers || 0, color: "red" },
                  { icon: "fa-user-check", label: "تأیید شده", value: stats?.approvedUsers || 0, color: "green" },
                  { icon: "fa-calendar", label: "کل درخواست‌های مشاوره", value: stats?.totalAppointments || 0, color: "gold" },
                  { icon: "fa-clock", label: "درخواست‌های در انتظار", value: stats?.pendingAppointments || 0, color: "red" },
                  { icon: "fa-file-alt", label: "گزارش‌های امروز", value: stats?.todayReports || 0, color: "blue" },
                ].map((s, i) => (
                  <div key={i} className="stat-dash-card">
                    <div className={`stat-dash-icon ${s.color}`}>
                      <i className={`fa ${s.icon}`} />
                    </div>
                    <div>
                      <div className="stat-dash-number">{s.value}</div>
                      <div className="stat-dash-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick actions */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginTop: "1rem" }}>
                {[
                  { id: "pending-users" as AdminSection, icon: "fa-user-clock", label: "بررسی کاربران در انتظار", count: stats?.pendingUsers, color: "#fef3c7", border: "#fde68a" },
                  { id: "reports" as AdminSection, icon: "fa-file-alt", label: "مشاهده گزارش‌های امروز", count: stats?.todayReports, color: "#dbeafe", border: "#bfdbfe" },
                  { id: "appointments" as AdminSection, icon: "fa-calendar-check", label: "درخواست‌های مشاوره جدید", count: stats?.pendingAppointments, color: "#d1fae5", border: "#a7f3d0" },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSection(action.id)}
                    style={{
                      background: action.color, border: `1px solid ${action.border}`,
                      borderRadius: 12, padding: "1.5rem",
                      cursor: "pointer", textAlign: "right", width: "100%",
                      fontFamily: "var(--font-main)", transition: "all 0.2s"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                      <i className={`fa ${action.icon}`} style={{ fontSize: "1.25rem", opacity: 0.7 }} />
                      {action.count !== undefined && (
                        <span style={{ fontWeight: 900, fontSize: "1.5rem", color: "var(--color-navy)" }}>{action.count}</span>
                      )}
                    </div>
                    <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--color-navy)" }}>{action.label}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ====== USER SECTIONS ====== */}
          {(activeSection === "pending-users" || activeSection === "approved-users" || activeSection === "all-users") && (
            <div>
              <div className="dashboard-header">
                <h1>
                  {activeSection === "pending-users" && "کاربران در انتظار تأیید"}
                  {activeSection === "approved-users" && "کاربران تأیید شده"}
                  {activeSection === "all-users" && "همه کاربران"}
                </h1>
              </div>

              {/* Search & Filter */}
              <div className="table-card" style={{ marginBottom: "1.25rem" }}>
                <div className="table-card-header">
                  <div className="search-bar">
                    <input
                      type="text"
                      className="search-input"
                      placeholder="جستجو: نام، تلفن، ایمیل..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                    />
                    <button onClick={() => fetchUsers()} className="btn btn-navy btn-sm">
                      <i className="fa fa-search" />
                    </button>
                  </div>
                  {activeSection === "all-users" && (
                    <select className="filter-select" value={userFilter} onChange={(e) => { setUserFilter(e.target.value); fetchUsers(e.target.value); }}>
                      <option value="all">همه وضعیت‌ها</option>
                      <option value="pending">در انتظار</option>
                      <option value="approved">تأیید شده</option>
                      <option value="rejected">رد شده</option>
                      <option value="suspended">معلق</option>
                    </select>
                  )}
                </div>
              </div>

              <div className="table-card">
                <div className="table-wrapper">
                  {users.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">👥</div>
                      <div className="empty-state-title">کاربری یافت نشد</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>نام</th>
                          <th>شماره تماس</th>
                          <th>ایمیل</th>
                          <th>پایه</th>
                          <th>رشته</th>
                          <th>تاریخ ثبت</th>
                          <th>وضعیت</th>
                          <th>عملیات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>{u.id}</td>
                            <td><strong>{u.firstName} {u.lastName}</strong></td>
                            <td dir="ltr" style={{ textAlign: "right" }}>{u.phone}</td>
                            <td dir="ltr" style={{ textAlign: "right", fontSize: "0.8rem" }}>{u.email}</td>
                            <td>{u.grade ? (GRADE_LABELS[u.grade] || u.grade) : "—"}</td>
                            <td>{u.fieldOfStudy || "—"}</td>
                            <td style={{ fontSize: "0.8rem" }}>{u.createdAt ? toJalaliDate(u.createdAt) : "—"}</td>
                            <td><StatusBadge status={u.status} /></td>
                            <td>
                              <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                                {u.status === "pending" && (
                                  <>
                                    <button onClick={() => handleUserStatus(u.id, "approved")} className="btn btn-success btn-sm">
                                      <i className="fa fa-check" /> تأیید
                                    </button>
                                    <button onClick={() => handleUserStatus(u.id, "rejected")} className="btn btn-danger btn-sm">
                                      <i className="fa fa-times" /> رد
                                    </button>
                                  </>
                                )}
                                {u.status === "approved" && (
                                  <button onClick={() => handleUserStatus(u.id, "suspended")} className="btn btn-outline btn-sm">
                                    <i className="fa fa-ban" /> معلق
                                  </button>
                                )}
                                {(u.status === "suspended" || u.status === "rejected") && (
                                  <button onClick={() => handleUserStatus(u.id, "approved")} className="btn btn-success btn-sm">
                                    <i className="fa fa-check" /> فعال
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                {usersTotalPages > 1 && (
                  <div className="pagination">
                    <button className="page-btn" disabled={usersPage <= 1} onClick={() => setUsersPage((p) => p - 1)}>
                      <i className="fa fa-chevron-right" />
                    </button>
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", padding: "0 1rem" }}>
                      صفحه {usersPage} از {usersTotalPages}
                    </span>
                    <button className="page-btn" disabled={usersPage >= usersTotalPages} onClick={() => setUsersPage((p) => p + 1)}>
                      <i className="fa fa-chevron-left" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ====== REPORTS ====== */}
          {activeSection === "reports" && (
            <div>
              <div className="dashboard-header">
                <h1>گزارش کارها</h1>
                <p>مشاهده و ارزیابی گزارش‌های مطالعاتی دانش‌آموزان</p>
              </div>

              {/* Filters */}
              <div style={{ background: "white", borderRadius: 12, padding: "1.25rem", marginBottom: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>از تاریخ</label>
                    <input type="date" className="search-input" value={reportsFrom} onChange={(e) => setReportsFrom(e.target.value)} dir="ltr" />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)", marginBottom: "0.4rem" }}>تا تاریخ</label>
                    <input type="date" className="search-input" value={reportsTo} onChange={(e) => setReportsTo(e.target.value)} dir="ltr" />
                  </div>
                  <button onClick={fetchReports} className="btn btn-navy btn-sm">
                    <i className="fa fa-filter" /> اعمال فیلتر
                  </button>
                  <button onClick={() => { setReportsFrom(""); setReportsTo(""); setReportsUserFilter(""); setReportsPage(1); }} className="btn btn-outline btn-sm">
                    <i className="fa fa-times" /> پاک کردن
                  </button>
                  <button onClick={handleExport} className="btn btn-gold btn-sm" style={{ marginRight: "auto" }}>
                    <i className="fa fa-download" /> خروجی CSV
                  </button>
                </div>
              </div>

              {reports.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📋</div>
                  <div className="empty-state-title">گزارشی یافت نشد</div>
                </div>
              ) : (
                <>
                  {reports.map((report) => (
                    <div key={report.id} className="report-card">
                      <div className="report-card-header">
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-navy)", fontSize: "1rem" }}>
                            <i className="fa fa-user" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                            {report.userFirstName} {report.userLastName}
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", marginTop: "0.25rem" }}>
                            <span dir="ltr">{report.userPhone}</span>
                            {report.userGrade && ` — ${GRADE_LABELS[report.userGrade] || report.userGrade}`}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                          <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                            <i className="fa fa-calendar" style={{ marginLeft: "0.4rem" }} />
                            {toJalaliDate(report.reportDate)}
                          </div>
                          {report.adminReaction && (
                            <span className="badge badge-gold">
                              {ADMIN_REACTIONS[report.adminReaction]?.emoji} {ADMIN_REACTIONS[report.adminReaction]?.label}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="report-card-body">
                        <div className="table-wrapper">
                          <table className="report-entries-table">
                            <thead>
                              <tr>
                                <th>کتاب / درس</th>
                                <th>فصل</th>
                                <th>مبحث</th>
                                <th>مدت مطالعه</th>
                                <th>تعداد تست</th>
                                <th>تعداد صحیح</th>
                              </tr>
                            </thead>
                            <tbody>
                              {report.entries.map((entry) => (
                                <tr key={entry.id}>
                                  <td><strong>{entry.bookName}</strong></td>
                                  <td>{entry.chapter || "—"}</td>
                                  <td>{entry.lesson || "—"}</td>
                                  <td>{formatDuration(entry.studyDurationMinutes)}</td>
                                  <td>{entry.testsCount ?? 0}</td>
                                  <td>{entry.correctAnswers ?? 0}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Reactions */}
                      <div className="feedback-section">
                        <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--color-navy)", marginBottom: "0.75rem" }}>
                          <i className="fa fa-thumbs-up" style={{ color: "var(--color-gold)", marginLeft: "0.4rem" }} />
                          بازخورد ادمین:
                        </div>
                        <div className="reaction-buttons">
                          {Object.entries(ADMIN_REACTIONS).map(([key, val]) => (
                            <button
                              key={key}
                              className={`reaction-btn ${report.adminReaction === key ? "selected" : ""}`}
                              onClick={() => handleReactionUpdate(report.id, key)}
                            >
                              {val.emoji} {val.label}
                            </button>
                          ))}
                        </div>

                        <div style={{ marginTop: "0.85rem" }}>
                          <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--color-text-muted)", display: "block", marginBottom: "0.4rem" }}>
                            نظر متنی (اختیاری):
                          </label>
                          <textarea
                            placeholder="نظر یا راهنمایی خود را بنویسید..."
                            value={feedbackDraft[report.id] || ""}
                            onChange={(e) => setFeedbackDraft((prev) => ({ ...prev, [report.id]: e.target.value }))}
                            rows={2}
                          />
                          <button
                            onClick={() => handleFeedbackSave(report.id)}
                            className="btn btn-navy btn-sm"
                            disabled={feedbackSaving[report.id]}
                            style={{ marginTop: "0.5rem" }}
                          >
                            {feedbackSaving[report.id] ? "در حال ذخیره..." : <><i className="fa fa-save" />ذخیره نظر</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pagination">
                    <button className="page-btn" disabled={reportsPage <= 1} onClick={() => setReportsPage((p) => p - 1)}>
                      <i className="fa fa-chevron-right" />
                    </button>
                    <span style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", padding: "0 1rem" }}>
                      صفحه {reportsPage}
                    </span>
                    <button className="page-btn" disabled={reports.length < 10} onClick={() => setReportsPage((p) => p + 1)}>
                      <i className="fa fa-chevron-left" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ====== APPOINTMENTS ====== */}
          {activeSection === "appointments" && (
            <div>
              <div className="dashboard-header">
                <h1>درخواست‌های مشاوره</h1>
                <p>مدیریت درخواست‌های رزرو وقت مشاوره</p>
              </div>

              <div style={{ background: "white", borderRadius: 12, padding: "1rem 1.25rem", marginBottom: "1.25rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
                  <input type="text" className="search-input" placeholder="جستجو: نام، تلفن..." value={apptSearch} onChange={(e) => setApptSearch(e.target.value)} />
                  <select className="filter-select" value={apptFilter} onChange={(e) => setApptFilter(e.target.value)}>
                    <option value="all">همه</option>
                    <option value="pending">در انتظار</option>
                    <option value="contacted">تماس گرفته شد</option>
                    <option value="completed">تکمیل شده</option>
                  </select>
                  <button onClick={fetchAppointments} className="btn btn-navy btn-sm">
                    <i className="fa fa-search" /> جستجو
                  </button>
                </div>
              </div>

              <div className="table-card">
                <div className="table-wrapper">
                  {appointments.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">📅</div>
                      <div className="empty-state-title">درخواستی یافت نشد</div>
                    </div>
                  ) : (
                    <table>
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>نام</th>
                          <th>شماره تماس</th>
                          <th>ایمیل</th>
                          <th>پایه</th>
                          <th>رشته</th>
                          <th>توضیحات</th>
                          <th>تاریخ</th>
                          <th>وضعیت</th>
                          <th>عملیات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((a) => (
                          <tr key={a.id}>
                            <td style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>{a.id}</td>
                            <td><strong>{a.firstName} {a.lastName}</strong></td>
                            <td dir="ltr" style={{ textAlign: "right" }}>{a.phone}</td>
                            <td dir="ltr" style={{ textAlign: "right", fontSize: "0.8rem" }}>{a.email || "—"}</td>
                            <td>{a.grade ? (GRADE_LABELS[a.grade] || a.grade) : "—"}</td>
                            <td>{a.fieldOfStudy || "—"}</td>
                            <td style={{ maxWidth: 200, fontSize: "0.8rem" }}>
                              {a.description ? a.description.substring(0, 80) + (a.description.length > 80 ? "..." : "") : "—"}
                            </td>
                            <td style={{ fontSize: "0.8rem" }}>{a.createdAt ? toJalaliDate(a.createdAt) : "—"}</td>
                            <td><StatusBadge status={a.status} /></td>
                            <td>
                              <select
                                className="filter-select"
                                style={{ fontSize: "0.8rem", padding: "0.35rem 0.6rem" }}
                                value={a.status || "pending"}
                                onChange={(e) => handleApptStatus(a.id, e.target.value)}
                              >
                                <option value="pending">در انتظار</option>
                                <option value="contacted">تماس گرفته شد</option>
                                <option value="completed">تکمیل شده</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ====== SETTINGS ====== */}
          {activeSection === "settings" && (
            <div>
              <div className="dashboard-header">
                <h1>تنظیمات</h1>
                <p>اطلاعات تنظیمات سیستم</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-navy)", marginBottom: "1.5rem" }}>
                    <i className="fa fa-cog" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                    تنظیمات فعلی
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.875rem" }}>
                    {[
                      { label: "نام سایت", value: process.env.NEXT_PUBLIC_SITE_NAME || "مرکز مشاوره تحصیلی دکتر اکبرزاده سقای" },
                      { label: "سرویس پیامک", value: "طبق تنظیمات .env" },
                      { label: "احراز هویت JWT", value: "فعال" },
                      { label: "رمزنگاری رمز عبور", value: "bcrypt (12 rounds)" },
                      { label: "پایگاه داده", value: "PostgreSQL" },
                    ].map((item, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "0.6rem 0", borderBottom: "1px solid var(--color-border)" }}>
                        <span style={{ color: "var(--color-text-muted)" }}>{item.label}</span>
                        <span style={{ fontWeight: 600, color: "var(--color-navy)" }}>{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: "white", borderRadius: 16, padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--color-navy)", marginBottom: "1.5rem" }}>
                    <i className="fa fa-info-circle" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                    راهنمای تنظیمات
                  </h3>
                  <div style={{ background: "var(--color-pearl)", borderRadius: 10, padding: "1rem", fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: 1.7 }}>
                    <p style={{ marginBottom: "0.75rem" }}>برای تغییر تنظیمات، فایل <code style={{ background: "rgba(0,0,0,0.06)", padding: "0.15rem 0.4rem", borderRadius: 4 }}>.env</code> را ویرایش کنید:</p>
                    <ul style={{ paddingRight: "1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                      <li><strong>ADMIN_EMAIL</strong> — ایمیل ادمین</li>
                      <li><strong>ADMIN_PASSWORD</strong> — رمز ادمین</li>
                      <li><strong>SMS_ENABLED</strong> — فعال/غیرفعال کردن پیامک</li>
                      <li><strong>SMS_API_KEY</strong> — کلید API سرویس پیامک</li>
                      <li><strong>JWT_SECRET</strong> — کلید امنیتی JWT</li>
                    </ul>
                  </div>
                  <div style={{ marginTop: "1rem", padding: "0.85rem", background: "#fef3c7", border: "1px solid #fde68a", borderRadius: 8, fontSize: "0.8rem", color: "#92400e" }}>
                    <i className="fa fa-exclamation-triangle" style={{ marginLeft: "0.4rem" }} />
                    اطلاعات محرمانه مانند رمز عبور و کلیدهای API از طریق رابط کاربری نمایش داده نمی‌شوند.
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
