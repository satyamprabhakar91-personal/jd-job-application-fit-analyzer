import { Type, Schema } from "@google/genai";

// 1. TypeScript interface for frontend & API type safety
export interface AnalysisResult {
  fitScore: number;
  executiveSummary: string;
  competencies: {
    name: string;
    type: "Explicit" | "Implicit";
    status: "Strong Match" | "Partial Match" | "Gap";
    evidence: string;
  }[];
  metricAudit: {
    weakClaim: string;
    missingSignal: string;
    suggestedMetricPrompt: string;
  }[];
  starStories: {
    title: string;
    targetCompetency: string;
    situation: string;
    task: string;
    action: string;
    result: string;
    stressTestQuestions: {
      question: string;
      whatInterviewerTests: string;
    }[];
  }[];
}

// 2. Gemini SDK Structured Output Schema
export const analysisResponseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fitScore: {
      type: Type.INTEGER,
      description: "Overall alignment score from 0 to 100 based on the scoring rubric.",
    },
    executiveSummary: {
      type: Type.STRING,
      description: "2-sentence candid assessment of the candidate's positioning for this specific role.",
    },
    competencies: {
      type: Type.ARRAY,
      description: "Top 5 explicit and implicit competencies extracted from the JD.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["Explicit", "Implicit"] },
          status: { type: Type.STRING, enum: ["Strong Match", "Partial Match", "Gap"] },
          evidence: {
            type: Type.STRING,
            description: "Specific proof from candidate text or explanation of what is missing.",
          },
        },
        required: ["name", "type", "status", "evidence"],
      },
    },
    metricAudit: {
      type: Type.ARRAY,
      description: "Up to 4 specific experience claims that lack strong quantitative impact.",
      items: {
        type: Type.OBJECT,
        properties: {
          weakClaim: { type: Type.STRING },
          missingSignal: { type: Type.STRING },
          suggestedMetricPrompt: {
            type: Type.STRING,
            description: "Concrete example of how to quantify this bullet truthfully.",
          },
        },
        required: ["weakClaim", "missingSignal", "suggestedMetricPrompt"],
      },
    },
    starStories: {
      type: Type.ARRAY,
      description: "Top 3 tailored STAR stories mapped to the highest-priority JD competencies.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          targetCompetency: { type: Type.STRING },
          situation: { type: Type.STRING },
          task: { type: Type.STRING },
          action: { type: Type.STRING },
          result: { type: Type.STRING },
          stressTestQuestions: {
            type: Type.ARRAY,
            description: "2 tough follow-up drill-down questions an interviewer will ask on this story.",
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                whatInterviewerTests: { type: Type.STRING },
              },
              required: ["question", "whatInterviewerTests"],
            },
          },
        },
        required: [
          "title",
          "targetCompetency",
          "situation",
          "task",
          "action",
          "result",
          "stressTestQuestions",
        ],
      },
    },
  },
  required: [
    "fitScore",
    "executiveSummary",
    "competencies",
    "metricAudit",
    "starStories",
  ],
};