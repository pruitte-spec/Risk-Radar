import type { NextApiRequest, NextApiResponse } from "next";

type RiskOut = {
  id: string;
  title: string;
  category: string;
  probability: string;
  impact: string;
  description?: string;
  mitigation?: string;
  sourceTextRef?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  const { text } = req.body;
  if (!text || typeof text !== "string") return res.status(400).send("Missing text payload");

  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY) return res.status(500).send("OpenAI API key not configured");

  // Prompt: ask for a JSON array with fixed schema.
  const system = `You are an assistant that extracts project risks from a project charter or scope document. Return valid JSON only.`;
  const user = `
Extract significant risks from the following project charter text. For each risk return an object with these fields:
- id: unique short id (string)
- title: short title
- category: one of schedule, cost, technical, stakeholder, security, quality, other (use best fit)
- probability: High/Medium/Low or percentage
- impact: High/Medium/Low or short phrase
- description: short description
- mitigation: suggested mitigation
Return JSON with top-level property "risks" which is an array of risk objects. Here is the document:

"""${text.substring(0, 20000)}"""
`;

  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: system },
          { role: "user", content: user }
        ],
        temperature: 0.2,
        max_tokens: 1000
      })
    });

    if (!resp.ok) {
      const t = await resp.text();
      return res.status(500).send(`LLM error: ${t}`);
    }
    const data = await resp.json();
    const textResp = data?.choices?.[0]?.message?.content ?? "";

    // try to extract JSON from the model reply
    const jsonMatch = textResp.match(/(\{[\s\S]*\})/) || textResp.match(/(\[[\s\S]*\])/);
    let parsed: any = null;
    try {
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(textResp);
    } catch (err) {
      // attempt loose parse: find first '[' and parse to end
      const firstBracket = textResp.indexOf("{");
      if (firstBracket !== -1) parsed = JSON.parse(textResp.substring(firstBracket));
    }

    if (!parsed || !parsed.risks) {
      return res.status(500).json({ error: "Failed to parse LLM output", raw: textResp });
    }

    // normalize risks: ensure id present
    const risks: RiskOut[] = parsed.risks.map((r: any, idx: number) => ({
      id: r.id || `r_${Date.now()}_${idx}`,
      title: r.title || r.name || `Risk ${idx + 1}`,
      category: r.category || "other",
      probability: r.probability || "Medium",
      impact: r.impact || "Medium",
      description: r.description || r.summary || "",
      mitigation: r.mitigation || r.mitigation_plan || ""
    }));

    return res.status(200).json({ risks });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
}