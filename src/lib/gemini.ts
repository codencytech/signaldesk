import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Missing GEMINI_API_KEY");
}

const genAI = new GoogleGenerativeAI(apiKey);

export type ActionItem = {
  title: string;
  priority: "low" | "medium" | "high";
  completed?: boolean;
};

export type ExtractResult = {
  summary: string;
  actions: ActionItem[];
  urgencyScore: number;
  category: string;
  suggestedReply: string;
  keyInsights: string[];

  productivityScore: number;

  riskLevel: "low" | "medium" | "high";

  executiveRecommendation: string;
};

function safeJsonParse(raw: string) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function extractActionsFromText(
  text: string
): Promise<ExtractResult> {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
    });

    const prompt = `
You are an AI executive productivity assistant.

Analyze the user's text.

Return ONLY valid JSON.

Format:

{
  "summary": "short summary",

  "urgencyScore": 7,

  "category": "meeting",

  "productivityScore": 82,

  "riskLevel": "medium",

  "executiveRecommendation": "Follow up with stakeholders within 24 hours.",

  "suggestedReply": "short helpful reply user can send",

  "keyInsights": [
    "insight one",
    "insight two"
  ],

  "actions": [
    {
      "title": "task title",
      "priority": "high"
    }
  ]
}

Rules:

- summary must be concise

- urgencyScore between 1 and 10

- productivityScore between 0 and 100

- category one of:

meeting
follow-up
task
reminder
finance
personal
general

- riskLevel only:

low
medium
high

- executiveRecommendation should be one concise actionable recommendation

- suggestedReply should feel natural and useful

- keyInsights maximum 3 items

- actions must be practical and clear

- priority only:

low
medium
high

Return JSON only.

User text:

${text}
`;

    const result = await model.generateContent(prompt);

    const response = await result.response;

    const raw = response
      .text()
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = safeJsonParse(raw);

    if (!parsed) {
      throw new Error("Invalid JSON response");
    }

    return {
      summary:
        parsed.summary ||
        "User intent understood and converted into structured tasks.",

      actions: Array.isArray(parsed.actions)
        ? parsed.actions
        : [],

      urgencyScore:
        typeof parsed.urgencyScore === "number"
          ? parsed.urgencyScore
          : 5,

      category:
        parsed.category || "general",

      suggestedReply:
        parsed.suggestedReply ||
        "Thanks — noted. I’ll take care of it.",

      keyInsights: Array.isArray(parsed.keyInsights)
        ? parsed.keyInsights
        : [],

      productivityScore:
        typeof parsed.productivityScore === "number"
          ? parsed.productivityScore
          : 75,

      riskLevel:
        parsed.riskLevel === "high" ||
        parsed.riskLevel === "medium" ||
        parsed.riskLevel === "low"
          ? parsed.riskLevel
          : "medium",

      executiveRecommendation:
        parsed.executiveRecommendation ||
        "Review the extracted tasks and prioritize urgent actions.",
    };
  } catch (error) {
    console.error("Gemini error:", error);

    return {
      summary:
        "User intent understood and converted into structured tasks.",

      actions: [
        {
          title: text,
          priority: "medium",
          completed: false,
        },
      ],

      urgencyScore: 5,

      category: "general",

      suggestedReply:
        "Thanks — noted. I’ll follow up on this soon.",

      keyInsights: [
        "Conversation processed successfully.",
        "Fallback mode was used.",
      ],

      productivityScore: 70,

      riskLevel: "medium",

      executiveRecommendation:
        "Review the extracted task and schedule a follow-up if required.",
    };
  }
}