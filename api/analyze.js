import { analyzeTextWithGroq } from './_lib/scamDetector.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { text = '', chips = [] } = req.body || {};
  const combined = [
    Array.isArray(chips) && chips.length > 0 ? `Reported caller demands: ${chips.join('; ')}.` : '',
    String(text || '').trim(),
  ]
    .filter(Boolean)
    .join('\n\n');

  if (!combined) {
    return res.status(400).json({ error: 'Please paste what the caller said, select a tactic, or upload audio/screenshot.' });
  }

  const result = await analyzeTextWithGroq({ text: combined, scenariosSelected: chips });
  return res.status(200).json(result);
}
