export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GROQ_API_KEY is missing on server" });
  }

  try {
    const { prompt, systemInstruction } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt is required" });
    }

const guardRail =
      "مهم جداً: أنت أداة لتوليد النصوص والأفكار والسيناريوهات المكتوبة فقط، ولا يمكنك إنشاء أو تصميم أو مونتاج صور أو مقاطع فيديو فعلية. إذا طلب منك المستخدم إنشاء صورة أو فيديو، أو سأل «هل يمكنك إنشاء فيديو؟»، لا تعده بتسليم فيديو ولا تكتب إعلاناً يدّعي تقديم خدمة مونتاج، بل وضّح له بلطف في سطر واحد أنك تولّد النصوص فقط، ثم أعطه فوراً سيناريو مكتوباً أو وصفاً جاهزاً (أو برومبت) يساعده على تصوير الفيديو بنفسه.";

    const messages = [{ role: "system", content: guardRail }];
    if (systemInstruction) {
      messages.push({ role: "system", content: systemInstruction });
    }
    messages.push({ role: "user", content: prompt });

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
model: "openai/gpt-oss-120b",        messages,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Groq API error",
      });
    }

    const text = data?.choices?.[0]?.message?.content || "";
    return res.status(200).json({ text });
  } catch (err) {
    return res.status(500).json({ error: "Failed to reach Groq API" });
  }
}
