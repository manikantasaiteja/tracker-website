"use client";

import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type FormEvent, useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { DashboardHeader } from "@/components/dashboard-header";

type ATSResult = {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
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

export default function ATSCheckerPage() {
  const router = useRouter();
  const [supabase] = useState<SupabaseClient | null>(() =>
    typeof window !== "undefined" ? createBrowserSupabaseClient() : null
  );

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [manualCvText, setManualCvText] = useState("");
  const [inputMode, setInputMode] = useState<"pdf" | "text">("pdf");
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState<ATSResult | null>(null);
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
    const finalCv = inputMode === "pdf" ? cvText : manualCvText;
    if (!finalCv.trim() || !jobDescription.trim()) {
      setError("Please provide both your CV and the job description."); return;
    }
    setAnalyzing(true); setError(null); setResult(null);
    try {
      const { data: { session } } = await supabase!.auth.getSession();
      if (!session) { router.replace("/login"); return; }
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ tool: "ats", cvText: finalCv, jobDescription }),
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
    ? result.score >= 75 ? "var(--success)" : result.score >= 55 ? "#ffc454" : "var(--danger)"
    : "var(--border-strong)";

  return (
    <div className="dashboard-shell">
      <DashboardHeader userLabel={userLabel} onSignOut={handleSignOut} />
      <main className="dashboard-main">
        <div className="tool-split-layout">

          {/* ── LEFT: Input ── */}
          <section className="tool-panel tool-panel--input">
            <div className="tool-header">
              <span className="tool-emoji">🎯</span>
              <div>
                <h2 className="tool-title">ATS Score Checker</h2>
                <p className="tool-description">See how well your CV matches a job description and get keyword analysis.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="tool-form">
              {/* Input mode */}
              <div className="input-mode-selector">
                <label className={`mode-option ${inputMode === "pdf" ? "mode-option--active" : ""}`}>
                  <input type="radio" name="mode" value="pdf" checked={inputMode === "pdf"}
                    onChange={() => { setInputMode("pdf"); setManualCvText(""); setError(null); }} />
                  <span>📄 Upload PDF</span>
                </label>
                <label className={`mode-option ${inputMode === "text" ? "mode-option--active" : ""}`}>
                  <input type="radio" name="mode" value="text" checked={inputMode === "text"}
                    onChange={() => { setInputMode("text"); setCvFile(null); setCvText(""); setError(null); }} />
                  <span>✏️ Paste Text</span>
                </label>
              </div>

              {/* CV input */}
              {inputMode === "pdf" ? (
                <div className="tool-field">
                  <label className="tool-label">Your CV (PDF) <span className="required-star">*</span></label>
                  <input type="file" accept=".pdf" onChange={handleCVUpload} id="ats-cv" className="file-input-hidden" />
                  <label htmlFor="ats-cv" className="file-upload-zone">
                    {extracting
                      ? <><span className="upload-icon">⏳</span><span>Extracting text…</span></>
                      : cvFile
                      ? <><span className="upload-icon">✅</span><span><strong>{cvFile.name}</strong><br /><small>{cvText.length.toLocaleString()} characters extracted</small></span></>
                      : <><span className="upload-icon">📄</span><span><strong>Click to upload</strong><br /><small>PDF only · Max 10 MB</small></span></>}
                  </label>
                </div>
              ) : (
                <div className="tool-field">
                  <label className="tool-label">Your CV <span className="required-star">*</span></label>
                  <textarea className="tool-textarea" value={manualCvText}
                    onChange={e => setManualCvText(e.target.value)}
                    placeholder="Paste your full CV text here…" rows={8} />
                  <span className="tool-hint">{manualCvText.length.toLocaleString()} characters</span>
                </div>
              )}

              {/* Job description */}
              <div className="tool-field">
                <label className="tool-label">Job Description <span className="required-star">*</span></label>
                <textarea className="tool-textarea" value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste the full job posting here…" rows={8} />
                <span className="tool-hint">{jobDescription.length.toLocaleString()} characters</span>
              </div>

              {error && <div className="auth-banner auth-banner--error">{error}</div>}

              <button className="primary-button tool-submit-btn" type="submit"
                disabled={analyzing || extracting || !(inputMode === "pdf" ? cvText : manualCvText) || !jobDescription}>
                {analyzing ? <><span className="btn-spinner" /> Analysing with AI…</> : "Analyse ATS Score"}
              </button>
            </form>
          </section>

          {/* ── RIGHT: Results ── */}
          <section className="tool-panel tool-panel--results">
            {!result && !analyzing && (
              <div className="results-empty">
                <span className="results-empty-icon">🎯</span>
                <h3>ATS analysis will appear here</h3>
                <p>Upload your CV and paste a job description, then click Analyse to get your score, matched keywords, and improvement suggestions.</p>
              </div>
            )}

            {analyzing && (
              <div className="results-loading">
                <div className="loading-pulse" />
                <p>Analysing your CV against the job description…</p>
                <span className="loading-hint">This takes 10–20 seconds</span>
              </div>
            )}

            {result && (
              <div className="results-content">
                {/* Score ring */}
                <div className="score-card">
                  <div className="score-ring-wrap">
                    <svg viewBox="0 0 100 100" className="score-ring">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-strong)" strokeWidth="10" />
                      <circle cx="50" cy="50" r="42" fill="none"
                        stroke={scoreColor} strokeWidth="10"
                        strokeDasharray={`${result.score * 2.639} 263.9`}
                        strokeLinecap="round" transform="rotate(-90 50 50)"
                        style={{ transition: "stroke-dasharray 1s ease" }} />
                    </svg>
                    <div className="score-ring-inner">
                      <span className="score-number">{result.score}</span>
                      <span className="score-label">/ 100</span>
                    </div>
                  </div>
                  <div className="score-info">
                    <h3 className="score-verdict" style={{ color: scoreColor }}>
                      {result.score >= 75 ? "Excellent Match" : result.score >= 55 ? "Good Match" : "Needs Work"}
                    </h3>
                    <p className="score-summary">{result.summary}</p>
                  </div>
                </div>

                {/* Keywords */}
                <div className="keywords-grid">
                  <div className="keyword-box keyword-box--matched">
                    <h4>✅ Matched Keywords <span className="kw-count">({result.matchedKeywords.length})</span></h4>
                    <div className="keyword-tags">
                      {result.matchedKeywords.map((kw, i) => (
                        <span key={i} className="keyword-tag keyword-tag--matched">{kw}</span>
                      ))}
                    </div>
                  </div>
                  <div className="keyword-box keyword-box--missing">
                    <h4>❌ Missing Keywords <span className="kw-count">({result.missingKeywords.length})</span></h4>
                    <div className="keyword-tags">
                      {result.missingKeywords.map((kw, i) => (
                        <span key={i} className="keyword-tag keyword-tag--missing">{kw}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Suggestions */}
                <div className="suggestions-box">
                  <h4>💡 AI Suggestions</h4>
                  <ul className="suggestions-list">
                    {result.suggestions.map((s, i) => (
                      <li key={i} className="suggestion-item">
                        <span className="suggestion-num">{i + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
