"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const FEATURES = [
  { icon: "📋", title: "Track Applications", desc: "Log every application with status, notes, salary, and links — all in one place." },
  { icon: "🎯", title: "ATS Checker", desc: "Score your resume against any job description and find missing keywords." },
  { icon: "📄", title: "Resume Optimizer", desc: "Get targeted AI suggestions to improve your resume for specific roles." },
  { icon: "✉️", title: "Cover Letter AI", desc: "Generate tailored cover letters in seconds, then download as PDF." },
  { icon: "📧", title: "Gmail Sync", desc: "Auto-detect application emails and keep your tracker up to date." },
  { icon: "📱", title: "Mobile App", desc: "iOS and Android app — same account, same data, works offline." },
];

export default function LandingPage() {
  const router = useRouter();
  // Start false — show the landing page immediately.
  // If a session is found, redirect to dashboard.
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setRedirecting(true);
        router.replace("/dashboard");
      }
    });
  }, [router]);

  if (redirecting) {
    return (
      <main className="route-loader">
        <div className="route-loader__pulse" />
        <p>Loading dashboard…</p>
      </main>
    );
  }

  return (
    <main className="landing">
      {/* ── Nav ── */}
      <nav className="landing-nav">
        <span className="landing-nav__brand">Trackr</span>
        <div className="landing-nav__actions">
          <Link href="/login" className="landing-nav__link">Sign in</Link>
          <Link href="/register" className="landing-nav__cta">Get started free</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="landing-hero">
        <div className="landing-hero__badge">Job search, organised</div>
        <h1 className="landing-hero__title">
          Stop losing track of<br />
          <span className="landing-hero__accent">your applications</span>
        </h1>
        <p className="landing-hero__sub">
          Trackr keeps every application, interview, and offer in one place —
          with AI tools to sharpen your resume and cover letters, and Gmail sync
          that updates your tracker automatically.
        </p>

        <div className="landing-hero__buttons">
          <Link href="/register" className="primary-button landing-hero__btn">
            Create free account
          </Link>
          <Link href="/login" className="landing-hero__outline-btn">
            Sign in
          </Link>
        </div>

        <p className="landing-hero__note">Free to use · No credit card needed</p>

        {/* Stats */}
        <div className="landing-stats">
          <div className="landing-stat">
            <strong>7</strong>
            <span>Application statuses</span>
          </div>
          <div className="landing-stat">
            <strong>3</strong>
            <span>AI-powered tools</span>
          </div>
          <div className="landing-stat">
            <strong>iOS + Android</strong>
            <span>Mobile app included</span>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="landing-features">
        <h2 className="landing-section-title">Everything you need</h2>
        <p className="landing-section-sub">From first application to signed offer.</p>
        <div className="landing-features__grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="landing-feature-card">
              <span className="landing-feature-card__icon">{f.icon}</span>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="landing-cta">
        <h2>Ready to take control?</h2>
        <p>Sign up in under a minute — no credit card required.</p>
        <div className="landing-hero__buttons">
          <Link href="/register" className="primary-button landing-hero__btn">
            Get started free
          </Link>
          <Link href="/login" className="landing-hero__outline-btn">
            I already have an account
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <span className="landing-nav__brand">Trackr</span>
        <p>© {new Date().getFullYear()} trackr.saiteja.cloud</p>
      </footer>
    </main>
  );
}
