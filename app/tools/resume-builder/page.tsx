"use client";

import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type FormEvent, useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { DashboardHeader } from "@/components/dashboard-header";

type Suggestion = {
  section: string;
  type: "add" | "improve" | "remove" | "reorder";
  priority: "high" | "medium" | "low";
  suggested: string;
  reason: string;
};

type ResumeResult = {
  matchScore: number;
  missingKeywords: string[];
  suggestions: Suggestion[];
  summary: string;
};

async function extractTextFromPDF(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer(), useWorkerFetch: false }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item: any) => item.str || "").join(" ") + "\n";
  }
  if (!text.trim()) throw new Error("No text could be extracted. The PDF may be image-based.");
  return text.trim();
}

const PRIORITY_COLOR: Record<string, string> = {
  high: "var(--danger)",
  medium: "#ffc454",
  low: "var(--success)",
};

const TYPE_LABEL: Record<string, string> = {
  add: "➕ Add",
  improve: "✏️ Improve",
  remove: "🗑️ Remove",
  reorder: "🔀 Reorder",
};

export default function ResumeBuilderPage() {
  const router = useRouter();
  const [supabase] = useState<SupabaseClient | null>(() =>
    typeof window !== "undefined" ? createBrowserSupabaseClient() : null
  );

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<ResumeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userLabel, setUserLabel] = useState("Guest");

  useEffect(() => {
    const saved = window.localStorage.getItem("trackr-theme");
    document.documentElement.dataset.theme = saved === "light" ? "light" : "dark";
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data: { session }, error: sessionError }) => {
      if (sessionError || !session?.user) { router.replace("/login"); return; }
      const { data } = await supabase.from("user_profiles").select("full_name").eq("id", session.user.id).single();
      setUserLabel(data?.full_name || session.user.email || "User");
      setLoading(false);
    });
  }, [supabase, router]);

  async function handleSignOut() {
    await supabase?.auth.signOut();
    router.replace("/login");
  }

  async function handleCVUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") { setError("Please upload a PDF file."); return; }
    setCvFile(file); setError(null); setExtracting(true);
    try { setCvText(await extractTextFromPDF(file)); }
    catch (err) { setError(err instanceof Error ? err.message : "Failed to read PDF."); setCvFile(null); setCvText(""); }
    finally { setExtracting(false); }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!cvText.trim() || !jobDescription.trim()) {
      setError("Please upload your CV and provide the job description."); return;
    }
    setAnalyzing(true); setError(null); setResult(null);
    try {
      const { data: { session } } = await supabase!.auth.getSession();
      if (!session) { router.replace("/login"); return; }
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ tool: "resume", cvText, jobDescription }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analysis failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
    } finally { setAnalyzing(false); }
  }

  if (loading) return <main className="route-loader"><div className="route-loader__pulse" /><p>Loading...</p></main>;

  const scoreColor = result
    ? result.matchScore >= 75 ? "var(--success)" : result.matchScore >= 55 ? "#ffc454" : "var(--danger)"
    : "var(--border-strong)";

  return (
    <div className="dashboard-shell">
      <DashboardHeader userLabel={userLabel} onSignOut={handleSignOut} />
      <main className="dashboard-main">
        <div className="tool-split-layout">

          {/* ── LEFT: Input ── */}
          <section className="tool-panel tool-panel--input">
            <div className="tool-header">
              <span className="tool-emoji">📄</span>
              <div>
                <h2 className="tool-title">Resume Optimizer</h2>
                <p className="tool-description">Get AI-powered suggestions to improve your resume for a specific role.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="tool-form">
              <div className="tool-field">
                <label className="tool-label">Your CV (PDF) <span className="required-star">*</span></label>
                <input type="file" accept=".pdf" onChange={handleCVUpload} id="resume-cv" className="file-input-hidden" />
                <label htmlFor="resume-cv" className="file-upload-zone">
                  {extracting
                    ? <><span className="upload-icon">⏳</span><span>Extracting text…</span></>
                    : cvFile
                    ? <><span className="upload-icon">✅</span><span><strong>{cvFile.name}</strong><br /><small>{cvText.length.toLocaleString()} characters extracted</small></span></>
                    : <><span className="upload-icon">📄</span><span><strong>Click to upload your CV</strong><br /><small>PDF only · Max 10 MB</small></span></>}
                </label>
              </div>

              <div className="tool-field">
                <label className="tool-label">Job Description <span className="required-star">*</span></label>
                <textarea className="tool-textarea" value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description here — include requirements, responsibilities, and company info…"
                  rows={10} />
                <span className="tool-hint">{jobDescription.length.toLocaleString()} characters</span>
              </div>

              {error && <div className="auth-banner auth-banner--error">{error}</div>}

              <button className="primary-button tool-submit-btn" type="submit"
                disabled={analyzing || extracting || !cvText || !jobDescription}>
                {analyzing ? <><span className="btn-spinner" /> Optimising with AI…</> : "Optimise My Resume"}
              </button>
            </form>
          </section>

          {/* ── RIGHT: Results ── */}
          <section className="tool-panel tool-panel--results">
            {!result && !analyzing && (
              <div className="results-empty">
                <span className="results-empty-icon">📄</span>
                <h3>Optimisation suggestions will appear here</h3>
                <p>Upload your CV and paste a job description, then click Optimise to get your match score, missing keywords, and prioritised suggestions.</p>
              </div>
            )}

            {analyzing && (
              <div className="results-loading">
                <div className="loading-pulse" />
                <p>Optimising your resume…</p>
                <span className="loading-hint">This takes 10–20 seconds</span>
              </div>
            )}

            {result && (
              <div className="results-content">
                {/* Score */}
                <div className="score-card">
                  <div className="score-ring-wrap">
                    <svg viewBox="0 0 100 100" className="score-ring">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-strong)" strokeWidth="10" />
                      <circle cx="50" cy="50" r="42" fill="none"
                        stroke={scoreColor} strokeWidth="10"
                        strokeDasharray={`${result.matchScore * 2.639} 263.9`}
                        strokeLinecap="round" transform="rotate(-90 50 50)"
                        style={{ transition: "stroke-dasharray 1s ease" }} />
                    </svg>
                    <div className="score-ring-inner">
                      <span className="score-number">{result.matchScore}</span>
                      <span className="score-label">/ 100</span>
                    </div>
                  </div>
                  <div className="score-info">
                    <h3 className="score-verdict" style={{ color: scoreColor }}>
                      {result.matchScore >= 75 ? "Strong Match" : result.matchScore >= 55 ? "Good Foundation" : "Needs Optimisation"}
                    </h3>
                    <p className="score-summary">{result.summary}</p>
                  </div>
                </div>

                {/* Missing keywords */}
                {result.missingKeywords.length > 0 && (
                  <div className="keyword-box keyword-box--missing">
                    <h4>❌ Missing Keywords <span className="kw-count">({result.missingKeywords.length})</span></h4>
                    <p className="kw-hint">Add these to your CV where relevant:</p>
                    <div className="keyword-tags">
                      {result.missingKeywords.map((kw, i) => (
                        <span key={i} className="keyword-tag keyword-tag--missing">{kw}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                <div className="suggestions-box">
                  <h4>💡 AI Optimisation Suggestions</h4>
                  <div className="suggestion-cards">
                    {result.suggestions.map((s, i) => (
                      <div key={i} className="suggestion-card-new">
                        <div className="suggestion-card-top">
                          <span className="suggestion-priority-dot" style={{ background: PRIORITY_COLOR[s.priority] }} />
                          <span className="suggestion-section">{s.section}</span>
                          <span className="suggestion-type">{TYPE_LABEL[s.type] ?? s.type}</span>
                          <span className="suggestion-priority-label" style={{ color: PRIORITY_COLOR[s.priority] }}>
                            {s.priority.charAt(0).toUpperCase() + s.priority.slice(1)} priority
                          </span>
                        </div>
                        <p className="suggestion-text-new">{s.suggested}</p>
                        <p className="suggestion-reason-new"><strong>Why:</strong> {s.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
