import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { analysisResponseSchema } from "@/lib/schema";

const MAX_COMBINED_LENGTH = 15_000;

const systemInstruction = `You are a Bar-Raiser Principal Product Manager assessing a candidate against a specific job description. Be candid, evidence-led, and precise.

Rules:
- NEVER invent metrics, tools, projects, employers, or outcomes that do not appear in the candidate's experience text.
- If a result lacks a number, preserve the factual claim and insert a bracketed prompt such as [Quantify: e.g., % reduction in latency]. Add that claim to metricAudit with a tailored prompt.
- Extract exactly the 5 highest-priority competencies from the JD, covering both explicit requirements and implicit bar-raiser signals. Label each Explicit or Implicit and rate its evidence Strong Match, Partial Match, or Gap.
- Generate exactly 3 distinct, tailored STAR stories mapped to JD vocabulary. Use only facts supported by the experience text; bracket any missing quantified outcome rather than filling it in.
- Include exactly 2 adversarial interviewer follow-up questions for each story, and explain what each question tests.
- Make the executive summary exactly 2 sentences. Keep every field concise, specific, and useful for interview preparation.`;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const { jdText, experienceText } = (body ?? {}) as {
    jdText?: unknown;
    experienceText?: unknown;
  };

  if (typeof jdText !== "string" || typeof experienceText !== "string") {
    return NextResponse.json(
      { error: "Provide both a job description and an experience bank as text." },
      { status: 400 },
    );
  }

  if (jdText.trim().length < 150 || experienceText.trim().length < 150) {
    return NextResponse.json(
      { error: "Each input must contain at least 150 characters." },
      { status: 400 },
    );
  }

  if (jdText.length + experienceText.length > MAX_COMBINED_LENGTH) {
    return NextResponse.json(
      { error: "Combined input must be 15,000 characters or fewer." },
      { status: 400 },
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "The analyzer is not configured. Add GEMINI_API_KEY to the server environment." },
      { status: 500 },
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `JOB DESCRIPTION\n${jdText}\n\nCANDIDATE EXPERIENCE\n${experienceText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        systemInstruction,
      },
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty analysis.");
    }

    return new Response(response.text, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Analysis request failed:", error);
    return NextResponse.json(
      { error: "The analysis could not be completed. Check the API configuration and try again." },
      { status: 500 },
    );
  }
}