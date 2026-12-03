Before generating code, define: Problem Statement, Target User, Core User Flow (3 steps max), Success Metrics (e.g., latency < 2s, 0 unhandled empty states), and Out of Scope (v1).

# Product Requirements Document (PRD): STAR Story & JD Fit Analyzer

**Author:** Satyam Prabhakar  
**Status:** v1.0 (MVP)  
**Target Release:** December 2026  

---

## 1. Problem Statement
Mid-to-senior Product Managers applying across diverse domains (Consumer, BFSI, Enterprise Data/AI) struggle to quickly map their master career history against the implicit expectations of a target Job Description (JD). Specifically:
1. **Hidden Competency Blindness:** JDs list surface-level responsibilities while screening for deeper underlying signals (e.g., *0-to-1 ambiguity handling*, *cross-functional influence without authority*, *metric ownership*).
2. **Unquantified Impact:** Candidates frequently submit or rehearse stories lacking clear baseline-to-outcome metrics.
3. **Shallow Interview Prep:** Standard AI wrappers rewrite bullets generically without preparing candidates for the tough "drill-down" follow-up questions interviewers ask to test ownership and trade-offs.

## 2. Target User & Persona
* **Primary Persona:** Practicing Product Managers (3–10+ years of experience) actively interviewing who maintain a master resume or raw STAR story bank and want rapid, structured gap analysis per application.
* **Secondary Persona (Portfolio Evaluator):** Hiring Managers and Recruiters evaluating this repository who want to test the product's intelligence in under 15 seconds without creating an account or preparing test files.

## 3. Core User Flow & Functional Requirements

### FR-1: Zero-Friction Input & Sample Mode
* **Dual Input Pane:** Side-by-side text areas for `Target Job Description` and `Master Experience / STAR Bank`.
* **One-Click Sample Mode (`Load Sample PM Data`):** Pre-populates realistic PM inputs (a Senior AI/Platform PM JD and a multi-project experience bank) so first-time visitors can execute an end-to-end analysis immediately.
* **Input Guardrails:** Enforce minimum character thresholds (`>= 150 chars` per field) and maximum token bounds (`<= 15,000 chars` combined) with clear inline validation messages.

### FR-2: Structured Fit & Gap Analysis
Upon clicking **Analyze Fit & Generate STAR Angles**, the system executes a structured LLM pipeline and renders four distinct modules:
1. **Overall Fit Score (0–100) & Competency Matrix:** Extracts top 5 explicit and implicit competencies from the JD, tagging each as `Strong Match`, `Partial Match`, or `Gap` with concrete evidence from the user's text.
2. **Metric & Quantification Audit:** Identifies specific experience claims that lack hard numbers and suggests exact metric archetypes to add (e.g., *latency reduction %, adoption rate, cost savings*).
3. **Top 3 Tailored STAR Story Angles:** Maps the candidate's strongest experiences to the target JD's exact vocabulary, broken down cleanly into **Situation, Task, Action, and Result**, with a one-click **Copy to Clipboard** action.
4. **Interviewer Stress-Test Questions:** Generates 2 adversarial/drill-down follow-up questions per STAR story designed to probe trade-offs, failure modes, and individual vs. team contribution.

## 4. Product Trade-offs & v1 Non-Goals
To optimize for speed-to-value and minimal bounce rate in v1, the following deliberate product trade-offs were made:

| Decision | Choice Made in v1 | Rationale |
| :--- | :--- | :--- |
| **Authentication & Persistence** | Stateless client-side session (No login/DB) | Eliminates signup friction for recruiters and privacy concerns around uploading personal career history. |
| **Output Format** | Strict JSON Schema enforcement over streaming prose | Guarantees deterministic UI card rendering and prevents broken layouts on long JDs. |
| **File Parsing** | Plain-text paste over PDF/DOCX upload | Avoids client-side OCR/parsing edge cases in v1 while preserving formatting control. |

**Explicit Non-Goals (Out of Scope for v1):**
* Multi-turn conversational chat coaching.
* Automated resume PDF generation or LaTeX export.
* User accounts or saved application history across sessions.

## 5. Success Metrics (Instrumented via Analytics)
* **Activation Rate:** `% of page visitors who trigger an analysis` (Target: `> 60%`, driven by Sample Mode).
* **Utility / Engagement Rate:** `% of completed analyses where the user copies at least one STAR story or stress-test prompt` (Target: `> 35%`).
* **System Reliability:** `API structured-output parse success rate` (Target: `> 99.5%`) and `P95 end-to-end latency` (Target: `< 6.0 seconds`).