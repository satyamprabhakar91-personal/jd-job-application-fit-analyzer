"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Clipboard,
  FileText,
  LoaderCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { SAMPLE_EXPERIENCE, SAMPLE_JD } from "@/data/sampleData";
import type { AnalysisResult, StarStoryItem } from "@/lib/schema";

const MIN_LENGTH = 150;
const MAX_COMBINED_LENGTH = 15_000;

function storyToText(story: StarStoryItem) {
  return `${story.title}\nTarget competency: ${story.targetCompetency}\n\nSITUATION\n${story.situation}\n\nTASK\n${story.task}\n\nACTION\n${story.action}\n\nRESULT\n${story.result}\n\nINTERVIEWER STRESS-TEST\n${story.stressTestQuestions
    .map((item) => `- ${item.question}\n  Tests: ${item.whatInterviewerTests}`)
    .join("\n")}`;
}

function statusStyle(status: string) {
  if (status === "Strong Match") return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  if (status === "Partial Match") return "bg-amber-50 text-amber-800 ring-amber-200";
  return "bg-rose-50 text-rose-800 ring-rose-200";
}

export default function Home() {
  const [jdText, setJdText] = useState("");
  const [experienceText, setExperienceText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedStory, setCopiedStory] = useState<string | null>(null);

  const inputsValid = jdText.trim().length >= MIN_LENGTH && experienceText.trim().length >= MIN_LENGTH;
  const combinedLength = jdText.length + experienceText.length;
  const lengthExceeded = combinedLength > MAX_COMBINED_LENGTH;

  function loadSample() {
    setJdText(SAMPLE_JD);
    setExperienceText(SAMPLE_EXPERIENCE);
    setError("");
  }

  function clearInputs() {
    setJdText("");
    setExperienceText("");
    setResult(null);
    setError("");
  }

  async function analyze() {
    setError("");
    if (!inputsValid) {
      setError("Add at least 150 characters to both fields before analyzing.");
      return;
    }
    if (lengthExceeded) {
      setError("Keep the combined input to 15,000 characters or fewer.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jdText, experienceText }),
      });
      const payload = (await response.json()) as AnalysisResult | { error?: string };
      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : "Analysis failed. Please try again.");
      }
      setResult(payload as AnalysisResult);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyStory(story: StarStoryItem) {
    try {
      await navigator.clipboard.writeText(storyToText(story));
      setCopiedStory(story.title);
      window.setTimeout(() => setCopiedStory(null), 1800);
    } catch {
      setError("Clipboard access was blocked by the browser. Select and copy the story text instead.");
    }
  }

  const scoreTone = result
    ? result.fitScore >= 75
      ? "text-emerald-700 ring-emerald-200"
      : result.fitScore >= 50
        ? "text-amber-700 ring-amber-200"
        : "text-rose-700 ring-rose-200"
    : "";
  const scoreLabel = result
    ? result.fitScore >= 75
      ? "Strong alignment"
      : result.fitScore >= 50
        ? "Some alignment"
        : "Significant gaps"
    : "";

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-4 pb-20 pt-6 sm:px-7 lg:px-10 lg:pt-10">
      <header className="mb-8 flex flex-col gap-6 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-indigo-700">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-100">
              <Sparkles size={15} aria-hidden="true" />
            </span>
            Interview preparation studio
          </div>
          <h1 className="font-display text-3xl leading-tight text-slate-950 sm:text-4xl">
            STAR Story &amp; JD Fit Analyzer
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Find the evidence behind your fit, sharpen the numbers, and walk into the interview with stories ready.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
          >
            <FileText size={16} aria-hidden="true" />
            Load Sample PM Data
          </button>
          <button
            type="button"
            onClick={clearInputs}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
          >
            <RotateCcw size={15} aria-hidden="true" />
            Clear
          </button>
        </div>
      </header>

      <section aria-labelledby="inputs-heading" className="mb-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">01 / Your materials</p>
            <h2 id="inputs-heading" className="mt-1 text-xl font-bold text-slate-900">Start with the source material</h2>
          </div>
          <p className="text-xs text-slate-500">Minimum 150 characters per field · 15,000 combined maximum</p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block rounded-xl border border-slate-200 bg-white p-4 shadow-panel sm:p-5">
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold text-slate-900">Target Job Description</span>
              <span className={`text-xs tabular-nums ${jdText.length >= MIN_LENGTH ? "text-emerald-700" : "text-slate-500"}`}>
                {jdText.length.toLocaleString()} characters
              </span>
            </span>
            <textarea
              value={jdText}
              onChange={(event) => setJdText(event.target.value)}
              placeholder="Paste the role description, responsibilities, and qualifications..."
              className="mt-3 min-h-[260px] w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              aria-label="Target Job Description"
            />
          </label>
          <label className="block rounded-xl border border-slate-200 bg-white p-4 shadow-panel sm:p-5">
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold text-slate-900">Master Experience / STAR Bank</span>
              <span className={`text-xs tabular-nums ${experienceText.length >= MIN_LENGTH ? "text-emerald-700" : "text-slate-500"}`}>
                {experienceText.length.toLocaleString()} characters
              </span>
            </span>
            <textarea
              value={experienceText}
              onChange={(event) => setExperienceText(event.target.value)}
              placeholder="Paste your project history, outcomes, and interview stories..."
              className="mt-3 min-h-[260px] w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              aria-label="Master Experience / STAR Bank"
            />
          </label>
        </div>
        {lengthExceeded && (
          <p className="mt-3 text-sm font-medium text-rose-700" role="status">
            Combined input is {combinedLength.toLocaleString()} characters. Remove {(
              combinedLength - MAX_COMBINED_LENGTH
            ).toLocaleString()} to continue.
          </p>
        )}
        <div className="mt-4 flex flex-col items-start justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">Your materials are sent for this analysis only; they are not saved by this app.</p>
          <button
            type="button"
            onClick={analyze}
            disabled={loading || lengthExceeded}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
          >
            {loading ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
            {loading ? "Analyzing your fit..." : "Analyze Fit & Generate STAR Angles"}
            {!loading && <ArrowUpRight size={16} aria-hidden="true" />}
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="mb-7 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-rose-700" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="space-y-4" role="status" aria-live="polite" aria-label="Generating fit analysis">
          <div className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />
          </div>
          <p className="text-center text-sm text-slate-500">Comparing evidence, finding gaps, and shaping story angles…</p>
        </div>
      )}

      {result && !loading && (
        <section aria-labelledby="results-heading" className="space-y-8">
          <div className="flex items-end justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">02 / Your readout</p>
              <h2 id="results-heading" className="mt-1 text-xl font-bold text-slate-900">Fit analysis</h2>
            </div>
            <span className="text-xs text-slate-500">Evidence-led · Use prompts to fill what is missing</span>
          </div>

          <article className="grid gap-6 rounded-xl border border-slate-200 bg-white p-5 shadow-panel sm:grid-cols-[150px_1fr] sm:items-center sm:p-7">
            <div className={`mx-auto grid h-32 w-32 place-items-center rounded-full bg-white ring-8 ${scoreTone}`}>
              <div className="text-center">
                <div className="font-display text-4xl leading-none">{result.fitScore}</div>
                <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">Fit score</div>
              </div>
            </div>
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${scoreTone} bg-white`}>{scoreLabel}</span>
                <span className="text-xs text-slate-500">Based on the evidence provided</span>
              </div>
              <h3 className="font-display text-2xl text-slate-950">Executive summary</h3>
              <p className="mt-2 max-w-4xl text-base leading-7 text-slate-700">{result.executiveSummary}</p>
            </div>
          </article>

          <section aria-labelledby="competencies-heading">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">01 / Role signals</p>
                <h3 id="competencies-heading" className="mt-1 text-lg font-bold text-slate-900">Competency matrix</h3>
              </div>
              <span className="text-xs text-slate-500">{result.competencies.length} priorities</span>
            </div>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-panel">
              {result.competencies.map((item, index) => (
                <article key={`${item.name}-${index}`} className="grid gap-2 p-4 sm:grid-cols-[minmax(180px,0.8fr)_minmax(0,2fr)] sm:gap-6 sm:px-5">
                  <div>
                    <h4 className="font-semibold text-slate-900">{item.name}</h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${item.type === "Explicit" ? "bg-indigo-50 text-indigo-800" : "bg-cyan-50 text-cyan-900"}`}>
                        {item.type}
                      </span>
                      <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${statusStyle(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-slate-600">{item.evidence}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="audit-heading">
            <div className="mb-3">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-amber-700">02 / Strengthen the proof</p>
              <h3 id="audit-heading" className="mt-1 text-lg font-bold text-slate-900">Metric &amp; quantification audit</h3>
            </div>
            {result.metricAudit.length ? (
              <div className="grid gap-3 lg:grid-cols-2">
                {result.metricAudit.map((item, index) => (
                  <article key={`${item.weakClaim}-${index}`} className="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
                    <div className="flex items-start gap-2">
                      <AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-900">{item.weakClaim}</h4>
                        <p className="mt-2 text-sm leading-5 text-slate-700"><span className="font-semibold">Missing signal:</span> {item.missingSignal}</p>
                        <p className="mt-2 border-l-2 border-amber-400 pl-3 text-sm leading-5 text-amber-950">{item.suggestedMetricPrompt}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">No specific unquantified claims were flagged in the submitted experience.</p>
            )}
          </section>

          <section aria-labelledby="stories-heading">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-indigo-700">03 / Interview practice</p>
                <h3 id="stories-heading" className="mt-1 text-lg font-bold text-slate-900">Tailored STAR stories</h3>
              </div>
              <span className="text-xs text-slate-500">Grounded in your experience bank</span>
            </div>
            <div className="space-y-4">
              {result.starStories.map((story, storyIndex) => (
                <article key={`${story.title}-${storyIndex}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-panel">
                  <header className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/80 p-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Story {String(storyIndex + 1).padStart(2, "0")}</span>
                      <h4 className="mt-1 font-display text-xl text-slate-950">{story.title}</h4>
                      <span className="mt-2 inline-flex rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-900">
                        {story.targetCompetency}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyStory(story)}
                      aria-label={copiedStory === story.title ? "Story copied" : `Copy ${story.title}`}
                      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                    >
                      {copiedStory === story.title ? <Check size={16} aria-hidden="true" /> : <Clipboard size={16} aria-hidden="true" />}
                      {copiedStory === story.title ? "Copied!" : "Copy Story"}
                    </button>
                  </header>
                  <div className="grid gap-x-8 gap-y-5 p-4 sm:grid-cols-2 sm:p-5">
                    {([
                      ["S", "Situation", story.situation],
                      ["T", "Task", story.task],
                      ["A", "Action", story.action],
                      ["R", "Result", story.result],
                    ] as const).map(([letter, label, content]) => (
                      <div key={letter} className="flex gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-slate-100 font-display text-lg text-indigo-800">{letter}</span>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</h5>
                          <p className="mt-1 text-sm leading-6 text-slate-700">{content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-indigo-100 bg-indigo-50/70 p-4 sm:px-5">
                    <h5 className="flex items-center gap-2 text-sm font-bold text-indigo-950">
                      <AlertTriangle size={16} aria-hidden="true" />
                      Interviewer Stress-Test Questions
                    </h5>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {story.stressTestQuestions.map((item, questionIndex) => (
                        <div key={`${item.question}-${questionIndex}`} className="rounded-lg border border-indigo-100 bg-white p-3">
                          <p className="text-sm font-semibold leading-5 text-slate-900">{item.question}</p>
                          <p className="mt-2 text-xs leading-5 text-slate-600"><span className="font-bold text-indigo-800">Tests:</span> {item.whatInterviewerTests}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </section>
      )}
    </main>
  );
}