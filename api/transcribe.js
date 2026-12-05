import { transcribeAudioWithGroq } from './_lib/scamDetector.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { audioBase64, mimeType, fileName } = req.body || {};
  if (!audioBase64) {
    return res.status(400).json({ error: 'No audio payload received.' });
  }

  try {
    const data = await transcribeAudioWithGroq({ audioBase64, mimeType, fileName });
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.statusCode || 500).json({ error: err.message || 'Transcription failed' });
  }
}
