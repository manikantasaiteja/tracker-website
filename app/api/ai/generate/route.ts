/**
 * POST /api/ai/generate
 *
 * Shared AI endpoint for all tools — powered by Groq.
 *
 * Tool types:
 *  - "ats"          → ATS score + matched/missing keywords + suggestions
 *  - "resume"       → Optimisation suggestions + missing keywords + match score
 *  - "cover-letter" → Full personalised cover letter text
 */
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

type ToolType = "ats" | "resume" | "cover-letter";

type RequestBody = {
  tool: ToolType;
  cvText: string;
  jobDescription: string;
  userInfo?: { fullName: string; email: string; phone: string };
};

// ── Prompt builders ───────────────────────────────────────────────────────────

function buildATSPrompt(cvText: string, jobDescription: string): string {
  return `You are an expert ATS (Applicant Tracking System) analyst with 10+ years experience reviewing resumes.

Analyse the CV against the job description carefully. Return ONLY a valid JSON object — no markdown, no code fences, no explanation text before or after.

CV:
"""
${cvText.slice(0, 6000)}
"""

Job Description:
"""
${jobDescription.slice(0, 4000)}
"""

Return exactly this JSON structure:
{
  "score": <integer 0-100 representing ATS compatibility>,
  "matchedKeywords": [<up to 20 specific keywords/skills/tools found in both CV and JD>],
  "missingKeywords": [<up to 20 specific keywords/skills/tools in JD but missing from CV>],
  "suggestions": [<6-8 specific, actionable improvement suggestions as plain strings>],
  "summary": "<2-3 sentence honest overall assessment of how well the CV matches this role>"
}

Scoring guide: 90-100 = excellent match, 70-89 = good match, 50-69 = moderate match, below 50 = poor match.`;
}

function buildResumePrompt(cvText: string, jobDescription: string): string {
  return `You are a professional resume coach and ATS optimisation expert.

Analyse the CV against the job description in detail. Return ONLY a valid JSON object — no markdown, no code fences, no explanation text before or after.

CV:
"""
${cvText.slice(0, 6000)}
"""

Job Description:
"""
${jobDescription.slice(0, 4000)}
"""

Return exactly this JSON structure:
{
  "matchScore": <integer 0-100 representing how well CV matches the role>,
  "missingKeywords": [<up to 20 specific keywords, skills, tools, or qualifications in JD but absent from CV>],
  "suggestions": [
    {
      "section": "<CV section: Summary | Experience | Skills | Education | Projects | Other>",
      "type": "<add | improve | remove | reorder>",
      "priority": "<high | medium | low>",
      "suggested": "<specific, concrete suggestion — what to write or change>",
      "reason": "<clear reason why this will improve ATS score or recruiter appeal>"
    }
  ],
  "summary": "<2-3 sentence honest overall assessment with main strengths and gaps>"
}

Requirements:
- Provide 7-10 suggestions ordered by priority (high first)
- Make suggestions specific, not generic — reference actual content from the CV and JD
- Focus on what will have the biggest impact on getting past ATS filters`;
}

function buildCoverLetterPrompt(
  cvText: string,
  jobDescription: string,
  userInfo: { fullName: string; email: string; phone: string }
): string {
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return `You are an expert career coach and professional writer. Write a complete, ready-to-send cover letter.

Candidate details:
- Full Name: ${userInfo.fullName || "The Candidate"}
- Email: ${userInfo.email}
- Phone: ${userInfo.phone}
- Today's Date: ${today}

CV / Work Experience:
"""
${cvText.slice(0, 5000)}
"""

Job Description:
"""
${jobDescription.slice(0, 3000)}
"""

Instructions:
1. Extract the company name and exact job title from the job description
2. Write a formal cover letter with this exact structure:
   - Header: Candidate name, email, phone (right-aligned style)
   - Date: ${today}
   - Recipient block: "Hiring Manager" and company name
   - Subject line: "Application for [Job Title] — [Candidate Name]"
   - Salutation: "Dear Hiring Manager,"
   - Opening paragraph: Strong hook mentioning the specific role and company
   - Body paragraph 1: 2-3 specific achievements/skills from CV that match the JD requirements
   - Body paragraph 2: Why this specific company and role — show genuine interest
   - Closing paragraph: Clear call to action, availability for interview
   - Sign-off: "Kind regards," followed by candidate full name
3. Keep total length to 300-380 words
4. Use professional but warm, confident tone — not stiff or generic
5. Never use placeholder text like [Company Name] — always use the real name from the JD
6. Return ONLY the cover letter text — no JSON, no markdown, no commentary`;
}

// ── Groq API call ─────────────────────────────────────────────────────────────

const GROQ_MODELS = [
  "meta-llama/llama-4-scout-17b-16e-instruct",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

async function callGroq(prompt: string, apiKey: string): Promise<string> {
  let lastError: Error | null = null;

  for (const model of GROQ_MODELS) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: "You are a helpful career assistant. Follow all instructions precisely and completely.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 2500,
        }),
      });

      if (res.status === 404 || res.status === 400) {
        // Model not available — try next
        console.warn(`[callGroq] Model ${model} not available (${res.status}), trying next...`);
        continue;
      }

      if (!res.ok) {
        const errText = await res.text();
        console.error(`[callGroq] ${model} error:`, res.status, errText);
        if (res.status === 401 || res.status === 403) throw new Error("API_KEY_INVALID");
        if (res.status === 429) throw new Error("QUOTA_EXCEEDED");
        throw new Error(`Groq API returned ${res.status}`);
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (!text) throw new Error("Empty response from AI.");
      console.log(`[callGroq] Success with model: ${model}`);
      return text.trim();
    } catch (err) {
      if (err instanceof Error && (err.message === "API_KEY_INVALID" || err.message === "QUOTA_EXCEEDED")) {
        throw err;
      }
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`[callGroq] Model ${model} failed:`, lastError.message);
    }
  }

  throw lastError ?? new Error("All AI models failed.");
}

// ── Safe JSON parse with cleanup ──────────────────────────────────────────────

function safeParseJSON(text: string): unknown {
  // Strip markdown code fences
  let cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  // Find first { and last }
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1) {
    cleaned = cleaned.slice(start, end + 1);
  }

  return JSON.parse(cleaned);
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // Authenticate Supabase user
    const authHeader = request.headers.get("authorization");
    if (!authHeader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Parse body
    const body: RequestBody = await request.json();
    const { tool, cvText, jobDescription, userInfo } = body;

    if (!tool || !cvText?.trim() || !jobDescription?.trim()) {
      return NextResponse.json(
        { error: "Missing required fields: tool, cvText, jobDescription" },
        { status: 400 }
      );
    }

    // Check API key
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === "your-groq-api-key-here") {
      return NextResponse.json(
        { error: "AI not configured. Add GROQ_API_KEY to your environment variables." },
        { status: 503 }
      );
    }

    // Build prompt
    let prompt: string;
    if (tool === "ats") {
      prompt = buildATSPrompt(cvText, jobDescription);
    } else if (tool === "resume") {
      prompt = buildResumePrompt(cvText, jobDescription);
    } else if (tool === "cover-letter") {
      prompt = buildCoverLetterPrompt(
        cvText,
        jobDescription,
        userInfo ?? { fullName: "", email: "", phone: "" }
      );
    } else {
      return NextResponse.json({ error: `Unknown tool: ${tool}` }, { status: 400 });
    }

    // Call Groq (with model fallback)
    const responseText = await callGroq(prompt, apiKey);

    // Return result
    if (tool === "cover-letter") {
      return NextResponse.json({ coverLetter: responseText });
    }

    // Parse JSON response for ATS / Resume tools
    try {
      const parsed = safeParseJSON(responseText);
      return NextResponse.json(parsed);
    } catch (parseErr) {
      console.error("[/api/ai/generate] JSON parse failed:", parseErr);
      console.error("[/api/ai/generate] Raw response:", responseText.slice(0, 500));
      return NextResponse.json(
        { error: "AI returned an unexpected format. Please try again." },
        { status: 500 }
      );
    }

  } catch (err) {
    console.error("[/api/ai/generate] Error:", err);
    const message = err instanceof Error ? err.message : "";
    if (message === "QUOTA_EXCEEDED") {
      return NextResponse.json(
        { error: "AI quota exceeded. Please wait a moment and try again." },
        { status: 429 }
      );
    }
    if (message === "API_KEY_INVALID") {
      return NextResponse.json(
        { error: "Invalid Groq API key. Check GROQ_API_KEY in your environment variables." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: `AI generation failed: ${message}` }, { status: 500 });
  }
}
