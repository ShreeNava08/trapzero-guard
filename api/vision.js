import { analyzeTextWithGroq, extractScreenshotWithGroq } from './_lib/scamDetector.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { imageBase64, mimeType, contextText = '', chips = [] } = req.body || {};
  if (!imageBase64) {
    return res.status(400).json({ error: 'No screenshot image provided.' });
  }

  try {
    const vision = await extractScreenshotWithGroq({ imageBase64, mimeType, contextText });
    const combinedText = [
      Array.isArray(chips) && chips.length > 0 ? `Reported caller demands: ${chips.join('; ')}.` : '',
      contextText ? `User note: ${contextText}` : '',
      vision.extractedText ? `Screenshot text:\n${vision.extractedText}` : '',
      vision.visualRedFlags.length > 0
        ? `Visual signs in screenshot:\n- ${vision.visualRedFlags.join('\n- ')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const analysis = await analyzeTextWithGroq({
      text: combinedText || 'Screenshot uploaded for scam inspection.',
      scenariosSelected: chips,
    });

    return res.status(200).json({
      ...analysis,
      extractedText: vision.extractedText,
      visualRedFlags: vision.visualRedFlags,
      visionModel: vision.model,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Screenshot scan failed' });
  }
}
