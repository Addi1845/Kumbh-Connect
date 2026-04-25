import { ai } from "@workspace/integrations-gemini-ai";

export interface SosContext {
  zone?: string | null;
  gate?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  userName?: string | null;
}

export interface SosAiBrief {
  urgency: string;
  incidentType: string;
  recommendedResponse: string;
  respondersNeeded: number;
  estimatedResponseTime: string;
  priorityInstruction: string;
}

const FALLBACK_BRIEF: SosAiBrief = {
  urgency: "HIGH",
  incidentType: "Unknown — assess on arrival",
  recommendedResponse: "Dispatch nearest responder team for welfare check.",
  respondersNeeded: 2,
  estimatedResponseTime: "10-15 minutes",
  priorityInstruction: "Approach calmly, identify pilgrim, escort to nearest help desk.",
};

export async function generateSosAiBrief(ctx: SosContext): Promise<SosAiBrief> {
  const prompt = `You are an incident commander for the Mahakumbh 2027 pilgrimage in Prayagraj, India.
A pilgrim has triggered an SOS alert.

Context:
- Pilgrim: ${ctx.userName || "Unknown"}
- Zone: ${ctx.zone || "unknown"}
- Gate: ${ctx.gate || "unknown"}
- Coordinates: ${ctx.latitude ?? "n/a"}, ${ctx.longitude ?? "n/a"}

Reply with ONLY a compact JSON object in this exact shape (no markdown, no commentary):
{
  "urgency": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "incidentType": "short 2-4 word category",
  "recommendedResponse": "one sentence",
  "respondersNeeded": <integer 1-10>,
  "estimatedResponseTime": "e.g. 5-10 minutes",
  "priorityInstruction": "one short sentence for the responder"
}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    const text = response.text || "";
    const cleaned = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
      urgency: String(parsed.urgency || FALLBACK_BRIEF.urgency),
      incidentType: String(parsed.incidentType || FALLBACK_BRIEF.incidentType),
      recommendedResponse: String(parsed.recommendedResponse || FALLBACK_BRIEF.recommendedResponse),
      respondersNeeded: Number(parsed.respondersNeeded) || FALLBACK_BRIEF.respondersNeeded,
      estimatedResponseTime: String(parsed.estimatedResponseTime || FALLBACK_BRIEF.estimatedResponseTime),
      priorityInstruction: String(parsed.priorityInstruction || FALLBACK_BRIEF.priorityInstruction),
    };
  } catch {
    return FALLBACK_BRIEF;
  }
}

export async function translateText(text: string, targetLang: "hi" | "mr" | "en"): Promise<string> {
  if (targetLang === "en") return text;
  const langName = targetLang === "hi" ? "Hindi" : "Marathi";
  const prompt = `Translate the following text to ${langName}. Reply with ONLY the translation, no commentary, no quotes:\n\n${text}`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    return (response.text || text).trim();
  } catch {
    return text;
  }
}
