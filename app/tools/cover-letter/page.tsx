"use client";

import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type FormEvent, useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { DashboardHeader } from "@/components/dashboard-header";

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

export default function CoverLetterPage() {
  const router = useRouter();
  const [supabase] = useState<SupabaseClient | null>(() =>
    typeof window !== "undefined" ? createBrowserSupabaseClient() : null
  );

  useEffect(() => {
    const saved = window.localStorage.getItem("trackr-theme");
    document.documentElement.dataset.theme = saved === "light" ? "light" : "dark";
  }, []);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [copied, setCopied] = useState(false);
  const [userInfo, setUserInfo] = useState({ fullName: "", email: "", phone: "" });
  const [userLabel, setUserLabel] = useState("Guest");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data: { session }, error: sessionError }) => {
      if (sessionError || !session?.user) { router.replace("/login"); return; }
      const { data } = await supabase.from("user_profiles").select("*").eq("id", session.user.id).single();
      const fullName = data?.full_name || session.user.user_metadata?.full_name || "";
      setUserLabel(fullName || session.user.email || "User");
      setUserInfo({ fullName, email: session.user.email || "", phone: data?.phone_number || "" });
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
    setGenerating(true); setError(null); setCoverLetter("");
    try {
      const { data: { session } } = await supabase!.auth.getSession();
      if (!session) { router.replace("/login"); return; }
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ tool: "cover-letter", cvText, jobDescription, userInfo }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      setCoverLetter(data.coverLetter);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed. Please try again.");
    } finally { setGenerating(false); }
  }

  function handleCopy() {
    navigator.clipboard.writeText(coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadTxt() {
    const blob = new Blob([coverLetter], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cover_Letter_${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  async function handleDownloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const mL = 20, mR = 20, mT = 18;
    const contentW = pageW - mL - mR;
    const lineH = 5.5;
    let y = mT;

    function writeLine(text: string, opts: { bold?: boolean; size?: number; align?: "left" | "right" | "center" } = {}) {
      const { bold = false, size = 10.5, align = "left" } = opts;
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const maxW = align === "right" ? contentW : contentW - 0;
      const lines = doc.splitTextToSize(text, maxW);
      for (const line of lines) {
        if (y + lineH > pageH - 15) { doc.addPage(); y = mT; }
        const x = align === "right" ? pageW - mR : mL;
        doc.text(line, x, y, { align });
        y += lineH;
      }
    }

    function gap(mm = 4) { y += mm; }

    // Parse letter into sections
    const lines = coverLetter.split("\n").map(l => l.trim());
    let headerLines: string[] = [];
    let dateStr = "";
    let recipientLines: string[] = [];
    let subjectLine = "";
    let salutation = "";
    const bodyParas: string[] = [];
    let signOff = "";
    let signerName = "";
    let phase = "header";
    let buf = "";

    for (const line of lines) {
      if (!line) {
        if (phase === "body" && buf) { bodyParas.push(buf.trim()); buf = ""; }
        continue;
      }
      if (/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(line) && line.length < 60) {
        dateStr = line; if (phase === "header") phase = "recipient"; continue;
      }
      if (/^(subject|re:|application for)/i.test(line)) { subjectLine = line; phase = "body"; continue; }
      if (/^dear\b/i.test(line)) { salutation = line; phase = "body"; continue; }
      if (/^(kind regards|yours sincerely|sincerely|best regards)/i.test(line)) {
        if (buf) { bodyParas.push(buf.trim()); buf = ""; }
        signOff = line; phase = "signoff"; continue;
      }
      if (phase === "signoff") { signerName = line; continue; }
      if (phase === "header") { headerLines.push(line); continue; }
      if (phase === "recipient") { recipientLines.push(line); continue; }
      if (phase === "body") { buf += (buf ? " " : "") + line; }
    }
    if (buf) bodyParas.push(buf.trim());

    // Name bold top-right
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(userInfo.fullName || headerLines[0] || "", pageW - mR, y, { align: "right" });
    y += 6;
    doc.setDrawColor(80, 80, 80);
    doc.setLineWidth(0.3);
    doc.line(mL, y, pageW - mR, y);
    y += 5;

    // Sender contact info (right)
    const contactLines = headerLines.filter(l => l !== userInfo.fullName);
    for (const cl of contactLines) writeLine(cl, { align: "right", size: 10 });
    gap(4);

    // Recipient left + date right
    const recStartY = y;
    for (const rl of recipientLines) writeLine(rl, { size: 10 });
    if (dateStr) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(dateStr, pageW - mR, recStartY + 4, { align: "right" });
    }
    gap(5);

    // Subject
    if (subjectLine) {
      writeLine(subjectLine, { bold: true, size: 10.5 });
      gap(2);
    }

    // Salutation
    if (salutation) { writeLine(salutation); gap(3); }

    // Body
    for (const para of bodyParas) { writeLine(para); gap(3); }

    // Sign-off
    if (signOff) { writeLine(signOff); writeLine(signerName || userInfo.fullName); }

    doc.save(`Cover_Letter_${new Date().toISOString().split("T")[0]}.pdf`);
  }

  if (loading) return <main className="route-loader"><div className="route-loader__pulse" /><p>Loading...</p></main>;

  return (
    <div className="dashboard-shell">
      <DashboardHeader userLabel={userLabel} onSignOut={handleSignOut} />
      <main className="dashboard-main">
        <div className="tool-split-layout">

          {/* ── LEFT: Input ── */}
          <section className="tool-panel tool-panel--input">
            <div className="tool-header">
              <span className="tool-emoji">✉️</span>
              <div>
                <h2 className="tool-title">Cover Letter Generator</h2>
                <p className="tool-description">Generate a tailored, professional cover letter and download it as PDF.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="tool-form">
              {/* CV Upload */}
              <div className="tool-field">
                <label className="tool-label">Your CV (PDF) <span className="required-star">*</span></label>
                <input type="file" accept=".pdf" onChange={handleCVUpload} id="cl-cv" className="file-input-hidden" />
                <label htmlFor="cl-cv" className="file-upload-zone">
                  {extracting
                    ? <><span className="upload-icon">⏳</span><span>Extracting text…</span></>
                    : cvFile
                    ? <><span className="upload-icon">✅</span><span><strong>{cvFile.name}</strong><br /><small>{cvText.length.toLocaleString()} characters extracted</small></span></>
                    : <><span className="upload-icon">📄</span><span><strong>Click to upload your CV</strong><br /><small>PDF only · Max 10 MB</small></span></>}
                </label>
              </div>

              {/* Job description */}
              <div className="tool-field">
                <label className="tool-label">Job Description <span className="required-star">*</span></label>
                <textarea className="tool-textarea" value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description including company name, role title, and requirements…"
                  rows={12} />
                <span className="tool-hint">{jobDescription.length.toLocaleString()} characters</span>
              </div>

              {error && <div className="auth-banner auth-banner--error">{error}</div>}

              <button className="primary-button tool-submit-btn" type="submit"
                disabled={generating || extracting || !cvText || !jobDescription}>
                {generating ? <><span className="btn-spinner" /> Generating with AI…</> : "Generate Cover Letter"}
              </button>
            </form>
          </section>

          {/* ── RIGHT: Results ── */}
          <section className="tool-panel tool-panel--results">
            {!coverLetter && !generating && (
              <div className="results-empty">
                <span className="results-empty-icon">✉️</span>
                <h3>Your cover letter will appear here</h3>
                <p>Upload your CV and paste the job description, then click Generate. The letter will be ready to copy or download as PDF.</p>
              </div>
            )}

            {generating && (
              <div className="results-loading">
                <div className="loading-pulse" />
                <p>Writing your personalised cover letter…</p>
                <span className="loading-hint">This takes 10–20 seconds</span>
              </div>
            )}

            {coverLetter && (
              <div className="cover-letter-result">
                <div className="result-header">
                  <h3>Your Cover Letter</h3>
                  <div className="result-actions">
                    <button className="secondary-button" onClick={handleCopy} type="button">
                      {copied ? "✓ Copied!" : "📋 Copy"}
                    </button>
                    <button className="secondary-button" onClick={handleDownloadTxt} type="button">
                      ↓ TXT
                    </button>
                    <button className="primary-button" onClick={handleDownloadPdf} type="button">
                      ↓ PDF
                    </button>
                  </div>
                </div>
                <div className="cover-letter-preview">
                  <pre>{coverLetter}</pre>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
