let pausedUntil = 0; // back off background calls after a quota error
exports.generate = async (system, prompt, { json = false, background = false } = {}) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key || (background && Date.now() < pausedUntil)) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', signal: AbortSignal.timeout(6000),
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        ...(json && { generationConfig: { responseMimeType: 'application/json' } }),
      }),
    });
    if (res.status === 429) pausedUntil = Date.now() + 60000;
    if (!res.ok) throw new Error(`Gemini returned ${res.status}`);
    const parts = (await res.json()).candidates?.[0]?.content?.parts || [];
    return parts.filter((p) => !p.thought).map((p) => p.text || '').join('').trim() || null;
  } catch (e) { console.error('AI:', e.message); return null; }
};
