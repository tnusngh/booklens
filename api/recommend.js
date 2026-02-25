import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  const ocrText = (req.body?.ocrText || "").toString().trim();

  if (!ocrText) {
    return res.status(400).json({ message: "Missing ocrText in request body." });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res
      .status(500)
      .json({ message: "OPENAI_API_KEY is not configured in the environment." });
  }

  try {
    const prompt = `
You are a helpful reading companion. A user has shared text extracted from a photograph
of their bookshelf. The text may be noisy and imperfect OCR, but it usually contains book
titles and sometimes author names.

1. Infer a list of the main books they already own/read.
2. Suggest 5 new book recommendations that this reader is likely to enjoy.
3. For each recommendation, include:
   - title
   - author (if known)
   - a one-sentence reason that connects it to the inferred tastes.

Return ONLY a valid JSON object with this shape:
{
  "recommendations": [
    { "title": "string", "author": "string", "reason": "string" }
  ]
}

Extracted text from the photo:
"""${ocrText.slice(0, 5000)}"""
    `.trim();

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert literary recommender. You speak concisely and stay within the requested JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7
    });

    const content = completion.choices[0]?.message?.content ?? "";

    let parsed = { recommendations: [] };
    try {
      parsed = JSON.parse(content);
      if (!Array.isArray(parsed.recommendations)) {
        parsed.recommendations = [];
      }
    } catch {
      // If the model responds with non-JSON text, fall back to a single generic recommendation.
      parsed.recommendations = [
        {
          title: "Ask the AI for recommendations again",
          author: "",
          reason:
            "The AI could not reliably format its answer as JSON. Try another photo or a slightly different prompt."
        }
      ];
    }

    return res.status(200).json({
      recommendations: parsed.recommendations
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Failed to fetch recommendations from OpenAI."
    });
  }
}

