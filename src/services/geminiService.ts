import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisData, AccessibilityReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeAccessibility(data: AnalysisData): Promise<AccessibilityReport> {
  const prompt = `
    Analyze the following website data for accessibility (WCAG 2.1 compliance).
    
    CRITICAL REQUIREMENTS:
    1. IMAGE ALT TEXT: Identify images with MISSING, EMPTY, or NON-DESCRIPTIVE alt tags. For each problematic image, suggest a meaningful, concise alt description based on the context.
    2. FONT SIZING & SCALING: Review the tags and styles. Check if font sizes meet the minimum (e.g., 16px for body) and if the structure supports relative scaling. Suggest default sizes and scaling ranges (e.g., 1rem to 1.2rem) to improve readability.
    3. COLOR CONTRAST: Identify potential low-contrast areas between text and background.
    4. INTERACTIVE LABELS: Check if buttons/links have adequate aria-labels or descriptive text.

    Website Data:
    - Title: ${data.metadata.title}
    - Language: ${data.metadata.lang || 'Not set'}
    - Images: ${JSON.stringify(data.images)}
    - Headers: ${JSON.stringify(data.headers)}
    - Links: ${JSON.stringify(data.links)}
    - Buttons: ${JSON.stringify(data.buttons)}
    - Sample Texts: ${JSON.stringify(data.sampleTexts)}

    Respond in JSON format:
    {
      "score": number,
      "summary": string,
      "issues": [
        {
          "type": "contrast" | "font" | "alt" | "structure" | "interactive",
          "severity": "low" | "medium" | "high",
          "description": string,
          "recommendation": string
        }
      ],
      "positivePoints": [string]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    if (!response.text) {
      throw new Error("No response from AI");
    }

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini analysis error:", error);
    throw new Error("Failed to analyze website accessibility with AI.");
  }
}
