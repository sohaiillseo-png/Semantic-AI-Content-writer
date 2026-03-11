import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface CompetitorReport {
  keyTopics: string[];
  entities: string[];
  contentGaps: string[];
  competitorStructures: Array<{
    url: string;
    title: string;
    headings: string[];
  }>;
}

export async function analyzeCompetitors(urls: string[]): Promise<CompetitorReport> {
  const prompt = `Analyze the following competitor URLs for SEO purposes:
${urls.join("\n")}

Extract:
1. Page titles and heading structures (H1, H2, H3).
2. Important topics covered across all pages.
3. Semantic entities (organizations, concepts, products, people, technologies).
4. Frequently asked questions found.
5. Key statistics or data mentioned.
6. Content depth and structure.

Perform a Content Gap Analysis to identify:
- Topics competitors missed.
- Unanswered questions.
- Missing entities.
- Opportunities to improve topical depth.

Return the result in JSON format.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ urlContext: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          keyTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
          entities: { type: Type.ARRAY, items: { type: Type.STRING } },
          contentGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          competitorStructures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                url: { type: Type.STRING },
                title: { type: Type.STRING },
                headings: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ["url", "title", "headings"],
            },
          },
        },
        required: ["keyTopics", "entities", "contentGaps", "competitorStructures"],
      },
    },
  });

  return JSON.parse(response.text);
}

export interface SEOArticle {
  seoTitle: string;
  metaDescription: string;
  urlSlug: string;
  targetKeyword: string;
  searchIntent: string;
  entityList: string[];
  gapOpportunities: string[];
  outline: string;
  fullArticle: string;
  faq: Array<{ question: string; answer: string }>;
}

export async function generateSEOArticle(
  keyword: string,
  report: CompetitorReport
): Promise<SEOArticle> {
  const prompt = `Generate a comprehensive SEO optimized article for the target keyword: "${keyword}".

Use the following competitor insights for context:
Topics Covered: ${report.keyTopics.join(", ")}
Entities: ${report.entities.join(", ")}
Content Gaps: ${report.contentGaps.join(", ")}

Follow semantic SEO principles inspired by Koray Tugberk GUBUR's topical authority framework:
- Cover the full topical map.
- Use entity-rich language.
- Include related concepts and semantic connections.
- Fully satisfy user intent.
- Provide deeper explanations than competitors.

Structure the response as a JSON object with:
1. seoTitle (High CTR)
2. metaDescription (150-160 chars)
3. urlSlug
4. targetKeyword
5. searchIntent
6. entityList (Extracted entities used)
7. gapOpportunities (How gaps were addressed)
8. outline (Detailed structure)
9. fullArticle (Markdown formatted, comprehensive, more helpful than competitors)
10. faq (People Also Ask style)`;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          seoTitle: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          urlSlug: { type: Type.STRING },
          targetKeyword: { type: Type.STRING },
          searchIntent: { type: Type.STRING },
          entityList: { type: Type.ARRAY, items: { type: Type.STRING } },
          gapOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
          outline: { type: Type.STRING },
          fullArticle: { type: Type.STRING },
          faq: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
              },
              required: ["question", "answer"],
            },
          },
        },
        required: [
          "seoTitle",
          "metaDescription",
          "urlSlug",
          "targetKeyword",
          "searchIntent",
          "entityList",
          "gapOpportunities",
          "outline",
          "fullArticle",
          "faq",
        ],
      },
    },
  });

  return JSON.parse(response.text);
}
