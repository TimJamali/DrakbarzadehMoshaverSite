import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #111C33, #1B2A4A)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem",
      fontFamily: "Vazirmatn, Tahoma, sans-serif",
      direction: "rtl"
    }}>
      <div style={{ textAlign: "center", color: "white" }}>
        <div style={{ fontSize: "6rem", marginBottom: "1rem", opacity: 0.5 }}>🔍</div>
        <div style={{
          fontSize: "6rem", fontWeight: 900, color: "#C5A55A",
          lineHeight: 1, marginBottom: "1rem",
          textShadow: "0 0 40px rgba(197,165,90,0.3)"
        }}>
          ۴۰۴
        </div>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "1rem" }}>
          صفحه یافت نشد
        </h1>
        <p style={{ color: "rgba(255,255,255,0.65)", marginBottom: "2.5rem", fontSize: "1rem" }}>
          صفحه‌ای که به دنبال آن می‌گردید وجود ندارد یا حذف شده است.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/" style={{
            padding: "0.85rem 2rem",
            background: "linear-gradient(135deg, #D4AF37, #A88B3D)",
            color: "#1B2A4A",
            borderRadius: "9999px",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: "1rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            🏠 بازگشت به خانه
          </Link>
          <Link href="/appointment" style={{
            padding: "0.85rem 2rem",
            background: "transparent",
            color: "white",
            border: "1.5px solid rgba(255,255,255,0.4)",
            borderRadius: "9999px",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "1rem",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            📅 رزرو مشاوره
          </Link>
        </div>
      </div>
    </div>
  );
}
