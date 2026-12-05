export default async function handler(req, res) {
  const hasGroqKey = Boolean(
    process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim() !== 'your_groq_api_key_here'
  );
  return res.status(200).json({
    ok: true,
    groqConfigured: hasGroqKey,
    fallbackReady: true,
  });
}
