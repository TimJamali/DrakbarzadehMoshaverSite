"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

export default function HomePage() {
  const countersRef = useRef<NodeJS.Timeout[]>([]);

  useEffect(() => {
    // Loading screen
    const loadingScreen = document.getElementById("loading-screen");
    if (loadingScreen) {
      setTimeout(() => {
        loadingScreen.classList.add("hidden");
      }, 1200);
    }

    // Navbar scroll effect
    const navbar = document.getElementById("main-navbar");
    const handleScroll = () => {
      if (navbar) {
        navbar.classList.toggle("scrolled", window.scrollY > 50);
      }
      // Scroll to top button
      const scrollBtn = document.getElementById("scroll-top-btn");
      if (scrollBtn) {
        scrollBtn.classList.toggle("visible", window.scrollY > 300);
      }
    };
    window.addEventListener("scroll", handleScroll);

    // Mobile menu
    const hamburger = document.getElementById("hamburger");
    const mobileNav = document.getElementById("mobile-nav");
    const mobileNavClose = document.getElementById("mobile-nav-close");
    const mobileNavLinks = document.querySelectorAll(".mobile-nav a");

    hamburger?.addEventListener("click", () => {
      mobileNav?.classList.add("open");
      document.body.style.overflow = "hidden";
    });

    const closeMobileNav = () => {
      mobileNav?.classList.remove("open");
      document.body.style.overflow = "";
    };

    mobileNavClose?.addEventListener("click", closeMobileNav);
    mobileNavLinks.forEach((link) => link.addEventListener("click", closeMobileNav));

    // Counter animation
    const animateCounter = (element: Element, target: number, duration: number) => {
      const start = Date.now();
      const update = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        element.textContent = current.toLocaleString("fa-IR") + (target > 100 ? "+" : "+");
        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          element.textContent = target.toLocaleString("fa-IR") + "+";
        }
      };
      requestAnimationFrame(update);
    };

    // Intersection Observer for animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animated");

            // Handle counters
            if (entry.target.classList.contains("stat-number")) {
              const target = parseInt(entry.target.getAttribute("data-target") || "0");
              animateCounter(entry.target, target, 2000);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(".animate-on-scroll, .stat-number").forEach((el) => {
      observer.observe(el);
    });

    // Generate particles
    const particlesContainer = document.getElementById("particles");
    if (particlesContainer) {
      for (let i = 0; i < 20; i++) {
        const particle = document.createElement("div");
        particle.className = "particle";
        const size = Math.random() * 80 + 20;
        const colors = ["#C5A55A", "#D4AF37", "#FAF9F6", "#1B2A4A"];
        const color = colors[Math.floor(Math.random() * colors.length)];
        particle.style.cssText = `
          width: ${size}px;
          height: ${size}px;
          background: ${color};
          right: ${Math.random() * 100}%;
          animation-duration: ${Math.random() * 15 + 10}s;
          animation-delay: ${Math.random() * 10}s;
          border-radius: 50%;
        `;
        particlesContainer.appendChild(particle);
      }
    }

    // Scroll to top
    const scrollTopBtn = document.getElementById("scroll-top-btn");
    scrollTopBtn?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
      countersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <>
      {/* Loading Screen */}
      <div id="loading-screen">
        <div className="loading-logo">
          <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🎓</div>
          <div>مرکز مشاوره تحصیلی</div>
          <div style={{ fontSize: "1rem", fontWeight: 400, opacity: 0.7, marginTop: "0.25rem" }}>دکتر اکبرزاده سقای</div>
        </div>
        <div className="loading-spinner" />
      </div>

      {/* Toast Container */}
      <div className="toast-container" id="toast-container" />

      {/* Navbar */}
      <nav className="navbar" id="main-navbar">
        <div className="navbar-inner">
          <Link href="/" className="navbar-brand">
            <div className="navbar-logo-icon">🎓</div>
            <div>
              <div className="navbar-title">دکتر اکبرزاده سقای</div>
              <div className="navbar-subtitle">مرکز مشاوره تحصیلی</div>
            </div>
          </Link>

          <ul className="navbar-links">
            <li><a href="#about" className="active">خانه</a></li>
            <li><a href="#about">درباره ما</a></li>
            <li><a href="#services">خدمات</a></li>
            <li><a href="#achievements">افتخارات</a></li>
            <li><a href="#team">تیم ما</a></li>
            <li><a href="#contact">تماس</a></li>
          </ul>

          <div className="navbar-actions">
            <Link href="/auth" className="btn-nav btn-nav-outline">
              <i className="fa fa-user" /> ورود
            </Link>
            <Link href="/appointment" className="btn-nav btn-nav-gold">
              <i className="fa fa-calendar" /> رزرو مشاوره
            </Link>
          </div>

          <button className="hamburger" id="hamburger" aria-label="منو">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile Nav */}
      <div className="mobile-nav" id="mobile-nav">
        <button className="mobile-nav-close" id="mobile-nav-close" aria-label="بستن">
          <i className="fa fa-times" />
        </button>
        <a href="#about">درباره ما</a>
        <a href="#services">خدمات</a>
        <a href="#achievements">افتخارات</a>
        <a href="#team">تیم ما</a>
        <a href="#contact">تماس</a>
        <Link href="/auth">ورود / ثبت‌نام</Link>
        <Link href="/appointment" style={{ color: "var(--color-gold)" }}>رزرو مشاوره</Link>
      </div>

      {/* ============ HERO ============ */}
      <section className="hero">
        <div className="hero-particles" id="particles" />

        <div style={{ width: "100%" }}>
          <div className="hero-inner">
            <div className="hero-content">
              <div className="hero-badge">
                <i className="fa fa-star" />
                مشاور برتر تحصیلی کشور
              </div>
              <h1 className="hero-title">
                دکتر مهدی
                <span className="gold">اکبرزاده سقای</span>
              </h1>
              <p className="hero-tagline">نزدیک به دو دهه تجربه در مشاوره تحصیلی</p>
              <p className="hero-subtitle">از ابتدایی تا دکترای تخصصی</p>
              <div className="hero-cta">
                <Link href="/appointment" className="btn-primary">
                  <i className="fa fa-calendar-check" />
                  رزرو وقت مشاوره
                </Link>
                <a href="#about" className="btn-secondary">
                  <i className="fa fa-arrow-down" />
                  بیشتر بدانید
                </a>
              </div>
            </div>
            <div className="hero-image-side">
              <div className="hero-photo-frame">
                <div className="hero-photo-placeholder">👨‍🏫</div>
                <div className="hero-photo-text">تصویر مشاور</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-card animate-on-scroll">
              <div className="stat-number" data-target="126">۰+</div>
              <div className="stat-label">رتبه زیر ۱۰۰ کنکور</div>
            </div>
            <div className="stat-card animate-on-scroll delay-1">
              <div className="stat-number" data-target="32">۰+</div>
              <div className="stat-label">جلد کتاب تألیف و ترجمه</div>
            </div>
            <div className="stat-card animate-on-scroll delay-2">
              <div className="stat-number" data-target="20">۰+</div>
              <div className="stat-label">سال تجربه مشاوره</div>
            </div>
            <div className="stat-card animate-on-scroll delay-3">
              <div className="stat-number" data-target="1000">۰+</div>
              <div className="stat-label">دانش‌آموز موفق</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section className="about-section" id="about">
        <div className="container">
          <div className="about-grid">
            <div className="animate-on-scroll">
              <div className="about-photo">
                <div className="about-photo-icon">👨‍🏫</div>
                <div className="about-photo-text">تصویر دکتر اکبرزاده</div>
              </div>
            </div>

            <div className="animate-on-scroll delay-1">
              <div className="section-badge">
                <i className="fa fa-graduation-cap" /> درباره مشاور
              </div>
              <h3>دکتر مهدی اکبرزاده سقای</h3>
              <div className="title-role">
                <i className="fa fa-award" />
                دکترای برنامه‌ریزی درسی — مشاور برتر تحصیلی
              </div>
              <p className="about-text">
                دکتر مهدی اکبرزاده سقای با نزدیک به دو دهه تجربه در حوزه مشاوره تحصیلی،
                یکی از برجسته‌ترین متخصصان این حوزه در کشور است. ایشان با ترکیب دانش
                آکادمیک در حوزه برنامه‌ریزی درسی و تجربه عملی گسترده، توانسته‌اند مسیر
                تحصیلی هزاران دانش‌آموز را از مقطع ابتدایی تا دکترای تخصصی هدایت کنند.
              </p>

              <div className="credentials-list">
                {[
                  { icon: "fa-graduation-cap", text: "دکترای برنامه‌ریزی درسی" },
                  { icon: "fa-university", text: "عضو هیئت علمی دانشگاه فرهنگیان، آزاد و پیام نور" },
                  { icon: "fa-book", text: "مولف برتر کشوری با بیش از ۳۲ جلد تألیف و ترجمه" },
                  { icon: "fa-trophy", text: "دارای ۱۲۶ رتبه زیر ۱۰۰ کنکور سراسری" },
                  { icon: "fa-star", text: "مشاور رتبه ۲۲ کنکور سراسری" },
                  { icon: "fa-clock", text: "نزدیک به دو دهه مشاوره از ابتدایی تا دکتری" },
                ].map((item, i) => (
                  <div className="credential-item" key={i}>
                    <div className="credential-icon">
                      <i className={`fa ${item.icon}`} />
                    </div>
                    <div className="credential-text">{item.text}</div>
                  </div>
                ))}
              </div>

              {/* Timeline */}
              <div className="section-badge" style={{ marginBottom: "1.5rem" }}>
                <i className="fa fa-timeline" /> مسیر حرفه‌ای
              </div>
              <div className="timeline">
                {[
                  { year: "ابتدا", text: "شروع فعالیت مشاوره تحصیلی در مقطع متوسطه" },
                  { year: "دهه اول", text: "تألیف و ترجمه کتب تخصصی تعلیم و تربیت" },
                  { year: "دهه دوم", text: "عضویت هیئت علمی دانشگاه‌های معتبر کشور" },
                  { year: "افتخار", text: "مشاوره رتبه ۲۲ کنکور سراسری کشور" },
                  { year: "کنون", text: "راه‌اندازی مرکز تخصصی مشاوره تحصیلی" },
                ].map((item, i) => (
                  <div className="timeline-item" key={i}>
                    <div className="timeline-dot">
                      <i className="fa fa-check" style={{ fontSize: "0.65rem" }} />
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-year">{item.year}</div>
                      <div className="timeline-text">{item.text}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ CENTER / SERVICES ============ */}
      <section className="center-section" id="services">
        <div className="container">
          <div className="section-header">
            <div className="section-badge animate-on-scroll">
              <i className="fa fa-building" /> مرکز مشاوره
            </div>
            <h2 className="section-title animate-on-scroll">خدمات مرکز مشاوره تحصیلی</h2>
            <p className="section-desc animate-on-scroll delay-1">
              تیم متخصص ما با ترکیب متنوعی از متخصصان، آماده ارائه بهترین خدمات مشاوره‌ای به دانش‌آموزان در تمامی مقاطع تحصیلی است.
            </p>
          </div>

          <div className="services-grid">
            {[
              { icon: "📚", title: "مشاوره کنکور سراسری", desc: "برنامه‌ریزی تخصصی و هدفمند برای قبولی در رشته و دانشگاه دلخواه" },
              { icon: "🏫", title: "مشاوره مقطع ابتدایی", desc: "پایه‌ریزی صحیح عادات مطالعه و تقویت توانایی‌های یادگیری از دوران کودکی" },
              { icon: "📖", title: "مشاوره متوسطه اول", desc: "هدایت تحصیلی در دوران حساس راهنمایی برای انتخاب مسیر درست" },
              { icon: "🎯", title: "مشاوره متوسطه دوم", desc: "آمادگی جدی برای کنکور و انتخاب رشته مناسب در دبیرستان" },
              { icon: "📋", title: "برنامه‌ریزی درسی اختصاصی", desc: "طراحی برنامه مطالعاتی کاملاً شخصی‌سازی شده متناسب با توانایی‌های هر دانش‌آموز" },
              { icon: "🔍", title: "مشاوره انتخاب رشته", desc: "راهنمایی هوشمندانه در انتخاب رشته تحصیلی مبتنی بر علاقه و توانایی" },
              { icon: "🎓", title: "تحصیلات تکمیلی", desc: "مشاوره ورود به کارشناسی ارشد و دکتری، آمادگی آزمون‌های تخصصی" },
            ].map((service, i) => (
              <div className={`service-card animate-on-scroll delay-${(i % 3) + 1}`} key={i}>
                <div className="service-icon">{service.icon}</div>
                <div className="service-title">{service.title}</div>
                <div className="service-desc">{service.desc}</div>
              </div>
            ))}
          </div>

          {/* Team Composition */}
          <div className="team-stats animate-on-scroll" style={{ marginTop: "3rem" }}>
            <div className="team-stat">
              <div className="team-stat-number">۸</div>
              <div className="team-stat-label">🩺 پزشک عمومی</div>
            </div>
            <div className="team-stat">
              <div className="team-stat-number">۳</div>
              <div className="team-stat-label">⚙️ مهندس متخصص</div>
            </div>
            <div className="team-stat">
              <div className="team-stat-number">✓</div>
              <div className="team-stat-label">📐 دبیران و آموزگاران سطح یک استان</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ ACHIEVEMENTS ============ */}
      <section className="achievements-section" id="achievements">
        <div className="container">
          <div className="section-header">
            <div className="section-badge animate-on-scroll" style={{ background: "rgba(197,165,90,0.15)", color: "var(--color-gold)" }}>
              <i className="fa fa-trophy" /> افتخارات
            </div>
            <h2 className="section-title animate-on-scroll">افتخارات و دستاوردها</h2>
            <p className="section-desc animate-on-scroll delay-1" style={{ color: "rgba(255,255,255,0.7)" }}>
              نمونه‌هایی از موفقیت‌های دانش‌آموزان تحت مشاوره مرکز ما
            </p>
          </div>

          <div className="achievements-grid animate-on-scroll">
            {[
              { rank: "رتبه ۲۲", title: "کنکور سراسری کشور", desc: "یکی از افتخارآمیزترین دستاوردهای مرکز مشاوره - کسب رتبه ۲۲ کشوری در کنکور سراسری" },
              { rank: "۱۲۶+", title: "رتبه زیر ۱۰۰ کنکور", desc: "تا کنون ۱۲۶ دانش‌آموز تحت مشاوره این مرکز موفق به کسب رتبه زیر ۱۰۰ در کنکور سراسری شده‌اند" },
              { rank: "۳۲+", title: "کتاب منتشر شده", desc: "بیش از ۳۲ جلد کتاب تألیف و ترجمه در حوزه‌های مختلف تعلیم و تربیت" },
              { rank: "۲۰+", title: "سال تجربه", desc: "نزدیک به دو دهه فعالیت مستمر در حوزه مشاوره تحصیلی از مقطع ابتدایی تا دکتری" },
            ].map((item, i) => (
              <div className={`achievement-card animate-on-scroll delay-${i + 1}`} key={i}>
                <div className="achievement-rank">{item.rank}</div>
                <div className="achievement-title">{item.title}</div>
                <div className="achievement-desc">{item.desc}</div>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div style={{ marginTop: "4rem" }}>
            <div className="section-header" style={{ marginBottom: "2rem" }}>
              <h3 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>نظرات دانش‌آموزان موفق</h3>
            </div>
            <div className="testimonials-track">
              {[
                { text: "با راهنمایی‌های دقیق دکتر اکبرزاده توانستم در رشته پزشکی دانشگاه تهران قبول شوم. برنامه‌ریزی درسی ایشان واقعاً فوق‌العاده است.", name: "دانش‌آموز موفق", rank: "پذیرفته شده در پزشکی" },
                { text: "قبل از مشاوره با این مرکز هیچ برنامه مشخصی نداشتم. با کمک تیم مشاوره توانستم رتبه ۸۵ کشوری را کسب کنم.", name: "دانش‌آموز موفق", rank: "رتبه ۸۵ کنکور" },
                { text: "دکتر اکبرزاده نه تنها برنامه درسی بلکه مدیریت استرس و اعتماد به نفس را هم به من آموخت. سپاسگزارم.", name: "دانش‌آموز موفق", rank: "پذیرفته شده در مهندسی" },
              ].map((t, i) => (
                <div className={`testimonial-card animate-on-scroll delay-${i + 1}`} key={i}>
                  <div className="testimonial-quote">&ldquo;</div>
                  <p className="testimonial-text">{t.text}</p>
                  <div className="testimonial-author">
                    <div className="testimonial-avatar">
                      {i === 0 ? "م" : i === 1 ? "ع" : "ف"}
                    </div>
                    <div>
                      <div className="testimonial-name">{t.name}</div>
                      <div className="testimonial-rank">{t.rank}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ TEAM ============ */}
      <section className="team-section" id="team">
        <div className="container">
          <div className="section-header">
            <div className="section-badge animate-on-scroll">
              <i className="fa fa-users" /> تیم مشاوره
            </div>
            <h2 className="section-title animate-on-scroll">تیم متخصص مشاوره</h2>
            <p className="section-desc animate-on-scroll delay-1">
              متخصصان ما از رشته‌های مختلف، آماده خدمت‌رسانی به دانش‌آموزان هستند
            </p>
          </div>

          <div className="team-grid">
            {[
              { role: "سرپرست مرکز", specialty: "دکترای برنامه‌ریزی درسی", label: "مهدی اکبرزاده سقای" },
              { role: "مشاور پزشکی", specialty: "پزشک عمومی", label: "عضو تیم پزشکی" },
              { role: "مشاور پزشکی", specialty: "پزشک عمومی", label: "عضو تیم پزشکی" },
              { role: "مشاور مهندسی", specialty: "مهندس متخصص", label: "عضو تیم مهندسی" },
              { role: "دبیر ریاضی", specialty: "دبیر سطح یک استان", label: "عضو تیم آموزشی" },
              { role: "دبیر علوم", specialty: "دبیر سطح یک استان", label: "عضو تیم آموزشی" },
              { role: "دبیر ادبیات", specialty: "دبیر سطح یک استان", label: "عضو تیم آموزشی" },
              { role: "مشاور تکمیلی", specialty: "کارشناس ارشد", label: "عضو تیم مشاوره" },
            ].map((member, i) => (
              <div className={`team-card animate-on-scroll delay-${(i % 4) + 1}`} key={i}>
                <div className="team-avatar">👤</div>
                <div className="team-name">{member.label}</div>
                <div className="team-role">{member.role}</div>
                <div className="team-specialty">{member.specialty}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CONTACT ============ */}
      <section className="contact-section" id="contact">
        <div className="container">
          <div className="section-header">
            <div className="section-badge animate-on-scroll">
              <i className="fa fa-envelope" /> تماس با ما
            </div>
            <h2 className="section-title animate-on-scroll">ارتباط با مرکز مشاوره</h2>
          </div>

          <div className="contact-grid">
            <div className="contact-info animate-on-scroll">
              {[
                { icon: "fa-phone", label: "شماره تماس", value: "۰۹۱۲۳۴۵۶۷۸۹" },
                { icon: "fa-envelope", label: "ایمیل", value: "info@akbarzadeh.ir" },
                { icon: "fa-map-marker", label: "آدرس", value: "ایران — آدرس دفتر مشاوره" },
                { icon: "fa-clock", label: "ساعت کاری", value: "شنبه تا چهارشنبه: ۹ الی ۱۸" },
              ].map((item, i) => (
                <div className="contact-item" key={i}>
                  <div className="contact-item-icon">
                    <i className={`fa ${item.icon}`} />
                  </div>
                  <div>
                    <div className="contact-item-label">{item.label}</div>
                    <div className="contact-item-value">{item.value}</div>
                  </div>
                </div>
              ))}

              <div>
                <div style={{ fontWeight: 600, marginBottom: "0.75rem", color: "var(--color-navy)" }}>شبکه‌های اجتماعی</div>
                <div className="social-links">
                  {[
                    { icon: "fa-instagram", label: "اینستاگرام" },
                    { icon: "fa-telegram", label: "تلگرام" },
                    { icon: "fa-whatsapp", label: "واتساپ" },
                    { icon: "fa-linkedin", label: "لینکدین" },
                  ].map((s, i) => (
                    <a key={i} href="#" className="social-link" title={s.label} aria-label={s.label}>
                      <i className={`fab ${s.icon}`} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="animate-on-scroll delay-1">
              <div className="contact-form-card">
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--color-navy)", marginBottom: "1.5rem" }}>
                  <i className="fa fa-paper-plane" style={{ color: "var(--color-gold)", marginLeft: "0.5rem" }} />
                  ارسال پیام
                </h3>
                <ContactForm />
              </div>

              <div className="map-placeholder">
                <i className="fa fa-map-marker-alt" />
                <span>نقشه دفتر مشاوره — به زودی</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo">
                <div className="footer-logo-icon">🎓</div>
                <div className="footer-logo-title">مرکز مشاوره تحصیلی<br />دکتر اکبرزاده سقای</div>
              </div>
              <p>مرکز تخصصی مشاوره تحصیلی با نزدیک به دو دهه تجربه در راهنمایی دانش‌آموزان از مقطع ابتدایی تا دکترای تخصصی</p>
              <div className="social-links">
                <a href="#" className="social-link" aria-label="اینستاگرام"><i className="fab fa-instagram" /></a>
                <a href="#" className="social-link" aria-label="تلگرام"><i className="fab fa-telegram" /></a>
                <a href="#" className="social-link" aria-label="واتساپ"><i className="fab fa-whatsapp" /></a>
              </div>
            </div>

            <div className="footer-col">
              <h4>دسترسی سریع</h4>
              <ul className="footer-links">
                <li><a href="#about"><i className="fa fa-chevron-left" /> درباره مشاور</a></li>
                <li><a href="#services"><i className="fa fa-chevron-left" /> خدمات ما</a></li>
                <li><a href="#achievements"><i className="fa fa-chevron-left" /> افتخارات</a></li>
                <li><a href="#team"><i className="fa fa-chevron-left" /> تیم مشاوره</a></li>
                <li><a href="#contact"><i className="fa fa-chevron-left" /> تماس با ما</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>خدمات</h4>
              <ul className="footer-links">
                <li><Link href="/appointment"><i className="fa fa-chevron-left" /> رزرو مشاوره</Link></li>
                <li><Link href="/auth"><i className="fa fa-chevron-left" /> پنل کاربری</Link></li>
                <li><a href="#services"><i className="fa fa-chevron-left" /> مشاوره کنکور</a></li>
                <li><a href="#services"><i className="fa fa-chevron-left" /> برنامه‌ریزی درسی</a></li>
                <li><a href="#services"><i className="fa fa-chevron-left" /> تحصیلات تکمیلی</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>تماس</h4>
              <div className="footer-contact-item">
                <i className="fa fa-phone footer-contact-icon" />
                <div className="footer-contact-text">۰۹۱۲۳۴۵۶۷۸۹</div>
              </div>
              <div className="footer-contact-item">
                <i className="fa fa-envelope footer-contact-icon" />
                <div className="footer-contact-text">info@akbarzadeh.ir</div>
              </div>
              <div className="footer-contact-item">
                <i className="fa fa-map-marker footer-contact-icon" />
                <div className="footer-contact-text">آدرس دفتر مشاوره</div>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          © تمامی حقوق برای مرکز مشاوره تحصیلی دکتر اکبرزاده سقای محفوظ است — {new Date().getFullYear()}
        </div>
      </footer>

      {/* Scroll to Top */}
      <button className="scroll-to-top" id="scroll-top-btn" aria-label="بازگشت به بالا">
        <i className="fa fa-arrow-up" />
      </button>
    </>
  );
}

function ContactForm() {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const btn = form.querySelector("button[type=submit]") as HTMLButtonElement;
    const msgEl = document.getElementById("contact-msg");
    if (!btn || !msgEl) return;

    btn.disabled = true;
    btn.textContent = "در حال ارسال...";

    const data = {
      firstName: (form.querySelector("#contact-name") as HTMLInputElement)?.value || "پیام‌دهنده",
      lastName: "",
      phone: (form.querySelector("#contact-phone") as HTMLInputElement)?.value || "0910000000",
      description: (form.querySelector("#contact-msg-text") as HTMLTextAreaElement)?.value || "",
    };

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        msgEl.style.display = "block";
        msgEl.style.color = "var(--color-success)";
        msgEl.textContent = "✓ پیام شما با موفقیت ارسال شد. به زودی با شما تماس خواهیم گرفت.";
        form.reset();
      } else {
        msgEl.style.display = "block";
        msgEl.style.color = "var(--color-error)";
        msgEl.textContent = "خطا در ارسال. لطفاً دوباره تلاش کنید.";
      }
    } catch {
      msgEl.style.display = "block";
      msgEl.style.color = "var(--color-error)";
      msgEl.textContent = "خطا در اتصال. لطفاً دوباره تلاش کنید.";
    } finally {
      btn.disabled = false;
      btn.textContent = "ارسال پیام";
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label" htmlFor="contact-name">نام شما</label>
          <input type="text" id="contact-name" className="form-input" placeholder="نام و نام خانوادگی" required />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact-phone">شماره تماس</label>
          <input type="tel" id="contact-phone" className="form-input" placeholder="09XXXXXXXXX" required />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="contact-msg-text">پیام</label>
        <textarea id="contact-msg-text" className="form-textarea" placeholder="پیام خود را بنویسید..." rows={4} required />
      </div>
      <div id="contact-msg" style={{ display: "none", fontSize: "0.875rem", marginBottom: "1rem", padding: "0.75rem", borderRadius: "8px", background: "#f0fdf4" }} />
      <button type="submit" className="btn btn-navy btn-full">
        <i className="fa fa-paper-plane" />
        ارسال پیام
      </button>
    </form>
  );
}
