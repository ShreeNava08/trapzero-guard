const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

const HOOK_RULES = [
  {
    id: 'isolation',
    tactic: 'Isolation & Secrecy Trap',
    severity: 'critical',
    explanation:
      'Scammers demand secrecy and force you to stay on video/phone so you cannot check with family or real police.',
    patterns: [
      /don'?t\s+(?:tell|inform|call)\s+(?:anyone|family|relatives|friends|police)/i,
      /keep\s+(?:this|it)\s+(?:a\s+)?(?:secret|confidential)/i,
      /stay\s+on\s+(?:the\s+)?(?:call|line|video|skype|whatsapp)/i,
      /do\s+not\s+(?:hang\s+up|disconnect|leave|end\s+the\s+call)/i,
      /digital\s+arrest/i,
      /under\s+(?:virtual|digital|house|video)\s+arrest/i,
      /lock\s+(?:the\s+)?door/i,
      /be\s+alone|nobody\s+around/i,
    ],
  },
  {
    id: 'fake_authority',
    tactic: 'Fake Police / Government Authority',
    severity: 'critical',
    explanation:
      'Indian Police, CBI, NCB, RBI, and Courts NEVER conduct investigations, arrests, or hearings over WhatsApp, Skype, or phone calls.',
    patterns: [
      /\b(?:cbi|ncb|enforcement\s+directorate|crime\s+branch|cyber\s+crime|cyber\s+cell)\b/i,
      /\b(?:mumbai|delhi|bangalore|bengaluru|hyderabad)\s+police\b/i,
      /\b(?:trai|rbi|reserve\s+bank|supreme\s+court|high\s+court)\b/i,
      /\b(?:arrest\s+warrant|non[- ]bailable|money\s+laundering|pmla|fir\s+registered)\b/i,
      /\b(?:ips\s+officer|inspector|superintendent|magistrate)\b/i,
    ],
  },
  {
    id: 'urgency_fear',
    tactic: 'Fake Parcel / Identity Misuse Panic',
    severity: 'high',
    explanation:
      'Creating sudden panic about illegal parcels, drugs, or SIM blocking stops you from thinking clearly.',
    patterns: [
      /\b(?:fedex|dhl|blue\s*dart|customs|narcotics)\b/i,
      /\b(?:illegal\s+parcel|drugs|mdma|passports?|fake\s+sim)\b/i,
      /\baadhaar\s+(?:linked|misused|blocked|suspended)\b/i,
      /\b(?:sim|number|bank\s+account)\s+(?:will\s+be\s+)?(?:blocked|disconnected|frozen|seized)\b/i,
      /\bwithin\s+(?:\d+\s+)?(?:minutes?|hours?)\b|\bimmediately\b|\bright\s+now\b/i,
    ],
  },
  {
    id: 'coerced_money',
    tactic: 'Coerced Money Transfer or Screen Sharing',
    severity: 'critical',
    explanation:
      'No real officer or bank ever asks you to transfer money for "RBI verification", pay bail on UPI, or install screen-sharing apps.',
    patterns: [
      /\b(?:verification\s+account|rbi\s+verification|safe\s+account|escrow|security\s+deposit)\b/i,
      /\b(?:transfer|send|deposit|pay)\s+(?:money|funds|amount|fine|bail|rs\.?|inr|₹)/i,
      /\b(?:upi|neft|rtgs|imps|qr\s+code)\b/i,
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(?:e|ing))\b/i,
      /\b(?:share|tell|read)\s+(?:your\s+)?(?:otp|pin|cvv|password)\b/i,
    ],
  },
];

const SAFE_CONTROL_PATTERNS = [
  /if\s+not\s+(?:you|done\s+by\s+you),?\s+(?:call|block|report|visit)\s+(?:official|bank|1800|app)/i,
  /never\s+share\s+(?:your\s+)?otp/i,
  /do\s+not\s+share\s+pin\/otp/i,
];

function extractMatchingSnippet(text, regex) {
  const match = text.match(regex);
  if (!match || match.index === undefined) return '';
  const start = Math.max(0, match.index - 28);
  const end = Math.min(text.length, match.index + match[0].length + 40);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

export function analyzeWithLocalGuard(rawText = '') {
  const text = String(rawText || '').trim();
  const hooksSpotted = [];
  let score = 0;

  for (const rule of HOOK_RULES) {
    let matchedPhrase = '';
    for (const pattern of rule.patterns) {
      if (pattern.test(text)) {
        matchedPhrase = extractMatchingSnippet(text, pattern);
        break;
      }
    }
    if (matchedPhrase) {
      hooksSpotted.push({
        id: rule.id,
        tactic: rule.tactic,
        severity: rule.severity,
        quoted_phrase: matchedPhrase,
        why_it_is_a_trap: rule.explanation,
      });
      score += rule.severity === 'critical' ? 35 : 22;
    }
  }

  const hasSafeControlSignal = SAFE_CONTROL_PATTERNS.some((p) => p.test(text));
  if (hasSafeControlSignal && hooksSpotted.length === 0) {
    score = Math.max(5, score);
  }

  const confidence = Math.min(98, Math.max(12, hooksSpotted.length > 0 ? Math.min(98, 45 + score * 0.55) : 85));

  let verdict = 'LIKELY_SAFE';
  let scamPattern = 'No Coercive Authority Hook Detected';
  let oneLineTruth =
    'This message does not show classic Digital Arrest or panic-hook demands. Still, verify any bank alert using the official number on the back of your card.';
  let sayThisNow =
    'Thank you. I will verify this independently through the official app or helpline on the back of my bank card.';
  let nextSteps = [
    'Do not call back unknown mobile numbers inside messages—use only the official number on your bank card or website.',
    'Never share an OTP, PIN, or screen-sharing code with anyone.',
    'If you still feel uneasy, ask a trusted family member to double-check with you.',
  ];

  if (score >= 45 || hooksSpotted.some((h) => h.severity === 'critical')) {
    verdict = 'HIGH_RISK_SCAM';
    scamPattern = hooksSpotted.some((h) => h.id === 'isolation' || /arrest|cbi|police/i.test(text))
      ? 'Digital Arrest & Fake Authority Coercion'
      : 'High-Pressure Authority / Financial Impersonation Scam';
    oneLineTruth =
      'Stop and take a breath—you are NOT under arrest. Real Indian Police, CBI, RBI, and Courts NEVER conduct arrests on video calls or ask for money to "verify" your innocence.';
    sayThisNow =
      'I am disconnecting this call right now to verify directly at my nearest police station and with my family.';
    nextSteps = [
      'Hang up or leave the video call immediately—even if they shout, threaten, or show a uniform.',
      'Do NOT transfer money, share OTP/Aadhaar, or install screen-sharing apps (AnyDesk / TeamViewer).',
      'Call a trusted family member right now, then report the number at 1930 or cybercrime.gov.in.',
    ];
  } else if (hooksSpotted.length >= 1) {
    verdict = 'SUSPICIOUS';
    scamPattern = 'Suspicious Urgency or Unverified Authority Claim';
    oneLineTruth =
      'This shows pressure tactics commonly used in scams. Pause for 2 minutes—real officials do not force instant decisions over a phone call.';
    sayThisNow =
      'I never handle official or financial matters over an unexpected call. Please send an official notice by post.';
    nextSteps = [
      'Hang up and wait—do not act under a countdown or threat.',
      'Tell a family member or friend what the caller claimed before doing anything else.',
      'Verify independently via an official website or helpline (1930 for cyber fraud).',
    ];
  }

  return {
    verdict,
    confidence: Math.round(confidence),
    scam_pattern: scamPattern,
    stage_detected: 'Stage 02: The Hook (Trust & Panic Manipulation)',
    one_line_truth: oneLineTruth,
    hooks_spotted: hooksSpotted,
    say_this_now: sayThisNow,
    next_steps: nextSteps,
    reality_checks: [
      'Indian law has NO concept of "Digital Arrest" over WhatsApp, Skype, or phone.',
      'Police, CBI, and RBI NEVER ask citizens to transfer funds to a "verification account".',
      'Real authorities NEVER demand that you keep an investigation secret from your family.',
    ],
  };
}

function parseJsonSafely(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function analyzeTextWithGroq({ text, scenariosSelected = [] }) {
  const localBaseline = analyzeWithLocalGuard(text);
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    return {
      ...localBaseline,
      engine: 'local-guard',
      notice: 'Running on built-in Fraud Guard rules (GROQ_API_KEY not configured).',
    };
  }

  const candidateModels = [
    process.env.GROQ_TEXT_MODEL?.trim(),
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b',
    'qwen/qwen3.8-27b',
  ].filter(Boolean);
  const systemPrompt = `You are Fraud Shield, an emergency AI protector helping scared, non-tech-savvy people in India (elderly parents, students, first-time smartphone users) spot Stage 02 ("The Hook") of scams BEFORE they lose money or data.

Focus especially on: Digital Arrest, Fake Police/CBI/NCB/ED/TRAI/RBI/Customs/FedEx calls, cloned-voice emergencies, and high-pressure secrecy/urgency tactics.

CRITICAL RULES:
1. Write in calm, crystal-clear, jargon-free English that a panicked 65-year-old can understand in 5 seconds.
2. Never scream "SCAM" blindly at legitimate alerts (like a real bank SMS saying "if not you, call the number on the back of your card" with zero secrecy/payment/arrest threats). Evaluate fairly.
3. Return ONLY valid JSON matching this exact schema:
{
  "verdict": "HIGH_RISK_SCAM" | "SUSPICIOUS" | "LIKELY_SAFE",
  "confidence": number (0 to 100),
  "scam_pattern": string (short plain title),
  "stage_detected": string (e.g., "Stage 02: The Hook (Panic & Isolation)" or "No Coercive Hook Detected"),
  "one_line_truth": string (1-2 calm, reassuring sentences giving the immediate reality check),
  "hooks_spotted": [
    {
      "tactic": string,
      "severity": "critical" | "high" | "medium",
      "quoted_phrase": string (exact short phrase from input),
      "why_it_is_a_trap": string (1 plain sentence)
    }
  ],
  "say_this_now": string (exact 1-sentence calm script the user can read out loud before hanging up),
  "next_steps": [string, string, string],
  "reality_checks": [string, string, string]
}`;

  const userContent = [
    scenariosSelected.length > 0
      ? `Selected pressure tactics by user: ${scenariosSelected.join(', ')}`
      : null,
    `Caller / message / transcript text:\n"""\n${text}\n"""`,
  ]
    .filter(Boolean)
    .join('\n\n');

  let lastStatus = null;
  for (const model of candidateModels) {
    try {
      const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 900,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
        }),
      });

      if (!response.ok) {
        lastStatus = response.status;
        const errBody = await response.text();
        console.error(`Groq analyze HTTP error (${model}):`, response.status, errBody);
        continue;
      }

      const data = await response.json();
      const rawContent = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonSafely(rawContent);
      if (!parsed) {
        console.error(`Groq analyze parse error (${model}):`, rawContent);
        continue;
      }

      const mergedHooks =
        Array.isArray(parsed.hooks_spotted) && parsed.hooks_spotted.length > 0
          ? parsed.hooks_spotted
          : localBaseline.hooks_spotted;

      // Safety guard: if local deterministic rules found critical Digital Arrest / secrecy / payment coercion
      // never allow an LLM to accidentally mark it LIKELY_SAFE.
      let finalVerdict = ['HIGH_RISK_SCAM', 'SUSPICIOUS', 'LIKELY_SAFE'].includes(parsed.verdict)
        ? parsed.verdict
        : localBaseline.verdict;
      if (localBaseline.verdict === 'HIGH_RISK_SCAM' && finalVerdict === 'LIKELY_SAFE') {
        finalVerdict = 'HIGH_RISK_SCAM';
      }

      return {
        verdict: finalVerdict,
        confidence:
          typeof parsed.confidence === 'number'
            ? Math.max(0, Math.min(100, Math.round(parsed.confidence)))
            : localBaseline.confidence,
        scam_pattern: parsed.scam_pattern || localBaseline.scam_pattern,
        stage_detected: parsed.stage_detected || localBaseline.stage_detected,
        one_line_truth: parsed.one_line_truth || localBaseline.one_line_truth,
        hooks_spotted: mergedHooks,
        say_this_now: parsed.say_this_now || localBaseline.say_this_now,
        next_steps:
          Array.isArray(parsed.next_steps) && parsed.next_steps.length > 0
            ? parsed.next_steps.slice(0, 4)
            : localBaseline.next_steps,
        reality_checks:
          Array.isArray(parsed.reality_checks) && parsed.reality_checks.length > 0
            ? parsed.reality_checks.slice(0, 4)
            : localBaseline.reality_checks,
        engine: 'groq',
        model,
      };
    } catch (err) {
      console.error(`Groq analyze exception (${model}):`, err);
    }
  }

  return {
    ...localBaseline,
    engine: 'local-guard',
    notice: lastStatus
      ? `Groq API unavailable (${lastStatus}); switched to instant local Fraud Guard so you are still protected.`
      : 'Network hiccup reaching Groq; switched to instant local Fraud Guard.',
  };
}

export async function transcribeAudioWithGroq({ audioBase64, mimeType = 'audio/webm', fileName = 'call.webm' }) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    const err = new Error('GROQ_API_KEY is missing. Add it in Vercel or .env.local to transcribe audio.');
    err.statusCode = 400;
    throw err;
  }

  const buffer = Buffer.from(audioBase64, 'base64');
  const blob = new Blob([buffer], { type: mimeType });
  const formData = new FormData();
  formData.append('file', blob, fileName);
  formData.append('model', process.env.GROQ_WHISPER_MODEL?.trim() || 'whisper-large-v3-turbo');
  formData.append('response_format', 'json');

  const response = await fetch(`${GROQ_BASE_URL}/audio/transcriptions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    const err = new Error(`Groq Whisper transcription failed (${response.status}): ${errText}`);
    err.statusCode = response.status;
    throw err;
  }

  const data = await response.json();
  return {
    transcript: (data?.text || '').trim(),
    model: process.env.GROQ_WHISPER_MODEL?.trim() || 'whisper-large-v3-turbo',
  };
}

export async function extractScreenshotWithGroq({ imageBase64, mimeType = 'image/jpeg', contextText = '' }) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    const err = new Error('GROQ_API_KEY is missing. Add it in Vercel or .env.local to scan screenshots.');
    err.statusCode = 400;
    throw err;
  }

  const candidateModels = [
    process.env.GROQ_VISION_MODEL?.trim(),
    'qwen/qwen3.8-27b',
  ].filter(Boolean);

  const dataUrl = imageBase64.startsWith('data:')
    ? imageBase64
    : `data:${mimeType};base64,${imageBase64}`;

  const prompt = `Look carefully at this screenshot (it may be a WhatsApp message, fake arrest warrant, fake CBI/Police/RBI letter, SMS, or video call screen).
Extract ALL visible text accurately and describe any suspicious visual signs (e.g., fake police uniform, pixelated government emblem, mismatched sender ID, urgency/payment QR/UPI demand).
Return ONLY valid JSON:
{
  "extracted_text": string,
  "visual_red_flags": [string]
}`;

  let lastErrorText = '';
  for (const model of candidateModels) {
    try {
      const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 700,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: contextText ? `${prompt}\nUser note: ${contextText}` : prompt },
                { type: 'image_url', image_url: { url: dataUrl } },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        lastErrorText = await response.text();
        continue;
      }

      const data = await response.json();
      const raw = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonSafely(raw);
      if (!parsed) continue;
      return {
        extractedText: parsed.extracted_text || '',
        visualRedFlags: Array.isArray(parsed.visual_red_flags) ? parsed.visual_red_flags : [],
        model,
      };
    } catch (err) {
      lastErrorText = err?.message || 'Vision call failed';
    }
  }

  const err = new Error(`Could not read screenshot via Groq Vision (${lastErrorText || 'model error'}).`);
  err.statusCode = 502;
  throw err;
}
