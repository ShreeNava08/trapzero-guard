const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const AI_TIMEOUT_MS = 8000;

const HOOK_RULES = [
  {
    id: 'isolation',
    tactic: 'Isolation & Secrecy Trap',
    severity: 'critical',
    explanation:
      'Scammers demand secrecy and force you to stay on video/phone so you cannot check with family or real police.',
    patterns: [
      /do\s+not\s+(?:tell|inform|call)\s+(?:anyone|family|relatives|friends|police)/i,
      /don'?t\s+(?:tell|inform|call)\s+(?:anyone|family|relatives|friends|police)/i,
      /keep\s+(?:this|it)\s+(?:a\s+)?(?:secret|confidential)/i,
      /stay\s+on\s+(?:the\s+)?(?:video\s+call|call|line|video|skype|whatsapp)/i,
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
      /\bwithin\s+(?:\d+\s+)?(?:minutes?|hours?)\b/i,
      /\b(?:transfer|pay|send|deposit|arrest|seize|block)\b[^.!?\n]{0,40}\bimmediately\b|\bimmediately\b[^.!?\n]{0,40}\b(?:transfer|pay|send|deposit|arrest|clear)\b/i,
    ],
  },
  {
    id: 'coerced_money',
    tactic: 'Coerced Money Transfer or Screen Sharing',
    severity: 'critical',
    explanation:
      'No real officer or bank ever asks you to transfer money for "RBI verification", pay bail on UPI, or install screen-sharing apps.',
    patterns: [
      /\b(?:rbi\s+verification\s+account|verification\s+account|rbi\s+verification|safe\s+account|escrow|security\s+deposit)\b/i,
      /\b(?:transfer|send|deposit|pay)\s+(?:any\s+)?(?:money|funds|amount|fine|bail|rs\.?|inr|₹)/i,
      /\b(?:upi|neft|rtgs|imps|qr\s+code)\b/i,
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(?:e|ing))\b/i,
      /\b(?:otp|pin|cvv)\b/i,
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
  const start = Math.max(0, match.index - 24);
  const end = Math.min(text.length, match.index + match[0].length + 36);
  const prefix = start > 0 ? '...' : '';
  const suffix = end < text.length ? '...' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

function inferClaimedIdentity(text) {
  if (/\bcbi\b/i.test(text)) return 'CBI / Cyber Crime Officer';
  if (/\bncb\b|narcotics/i.test(text)) return 'Narcotics Control Bureau (NCB)';
  if (/\bfedex|dhl|customs/i.test(text)) return 'Courier / Customs Officer';
  if (/\b(?:mumbai|delhi|bangalore|bengaluru|hyderabad)?\s*police|crime\s+branch|cyber\s+crime/i.test(text)) {
    return 'Police / Cyber Crime Department';
  }
  if (/\brbi|reserve\s+bank/i.test(text)) return 'Reserve Bank of India (RBI)';
  if (/\btrai\b/i.test(text)) return 'TRAI / Telecom Authority';
  if (/\bhdfc|sbi|icici|axis|bank\b/i.test(text)) return 'Bank Official / Alert';
  return 'Unknown Authority Caller';
}

function buildLocalNextMoves(text, hooksSpotted, verdict) {
  if (verdict === 'LIKELY_SAFE') return [];

  const moves = [];
  const hasVideo = /video|skype|whatsapp\s+video|stay\s+on/i.test(text);
  const hasPayment = /transfer|money|upi|verification\s+account|deposit|bail|fine/i.test(text);
  const hasSecrecy = /secret|confidential|do\s+not\s+tell|don'?t\s+tell|lock/i.test(text);
  const hasScreenShare = /anydesk|teamviewer|quicksupport|otp|screen/i.test(text);

  if (!hasVideo) {
    moves.push({
      prediction: 'Next they will tell you to switch to a private WhatsApp or Skype video call and stay on camera.',
      counter: 'Real police never hold video-call interrogations or "digital arrests".',
    });
  } else {
    moves.push({
      prediction: 'Next they will show a fake police uniform, ID badge, or "Supreme Court" seal on video to scare you.',
      counter: 'AI deepfakes and printed backdrops are easy to fake—hang up immediately.',
    });
  }

  if (!hasSecrecy) {
    moves.push({
      prediction: 'Next they will warn you not to tell your family or local police because it is a "secret case".',
      counter: 'Only scammers force secrecy—real officers allow you to speak to family and a lawyer.',
    });
  }

  if (!hasPayment) {
    moves.push({
      prediction: 'Next they will demand money for an "RBI verification account" or "refundable security deposit".',
      counter: 'No Indian court, police station, or RBI desk ever asks citizens to transfer money for verification.',
    });
  } else if (!hasScreenShare) {
    moves.push({
      prediction: 'Next they will ask you to share your OTP or install AnyDesk/TeamViewer to "check your account".',
      counter: 'Screen-sharing apps let fraudsters empty your bank account without asking again.',
    });
  }

  if (moves.length < 2) {
    moves.push({
      prediction: 'Next they will threaten an immediate arrest team at your doorstep within 15–30 minutes.',
      counter: 'This countdown is fake panic—disconnect and call 1930 or a family member.',
    });
  }

  return moves.slice(0, 3);
}

async function fetchWithTimeout(url, options, timeoutMs = AI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function analyzeWithLocalGuard(rawText = '') {
  const text = String(rawText || '').trim();
  // Strip legitimate protective bank disclaimers (e.g., "never asks for OTP or PIN")
  // before keyword scanning so real bank alerts don't trigger false positives.
  const sanitizedText = text.replace(
    /\b(?:never|do\s+not|don'?t)\s+(?:asks?\s+for|share|disclose|reveal)\s+[^.!?\n]*(?:otp|pin|cvv|password)[^.!?\n]*/gi,
    ''
  );
  const hooksSpotted = [];
  let score = 0;

  for (const rule of HOOK_RULES) {
    let matchedPhrase = '';
    for (const pattern of rule.patterns) {
      if (pattern.test(sanitizedText)) {
        matchedPhrase = extractMatchingSnippet(sanitizedText, pattern);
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

  const confidence = Math.min(
    98,
    Math.max(12, hooksSpotted.length > 0 ? Math.min(98, 45 + score * 0.55) : 85)
  );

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

  const roundedConfidence = Math.round(confidence);
  const riskScore =
    verdict === 'LIKELY_SAFE' ? Math.max(5, 100 - roundedConfidence) : roundedConfidence;

  return {
    verdict,
    confidence: roundedConfidence,
    risk_score: riskScore,
    scam_pattern: scamPattern,
    claimed_identity: inferClaimedIdentity(text),
    stage_detected:
      verdict === 'LIKELY_SAFE'
        ? 'No Coercive Hook Detected'
        : 'Stage 02: The Hook (Trust & Panic Manipulation)',
    one_line_truth: oneLineTruth,
    hooks_spotted: hooksSpotted,
    next_moves: buildLocalNextMoves(text, hooksSpotted, verdict),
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
      notice: 'Checked using built-in Fraud Guard rules (AI key not configured).',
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
1. Write in calm, crystal-clear, simple English that a panicked 65-year-old can understand in 5 seconds.
2. Never scream "SCAM" blindly at legitimate alerts (like a real bank SMS saying "if not you, call the number on the back of your card" with zero secrecy/payment/arrest threats). Evaluate fairly.
3. Return ONLY valid JSON matching this exact schema:
{
  "verdict": "HIGH_RISK_SCAM" | "SUSPICIOUS" | "LIKELY_SAFE",
  "confidence": number (0 to 100),
  "scam_pattern": string (short plain title),
  "claimed_identity": string (who the caller claims to be, e.g., "CBI Officer", "FedEx / Customs", or "Bank Alert"),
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
  "next_moves": [
    {
      "prediction": string (1 short sentence predicting the scammer's next pressure move; MUST include 2 to 3 distinct items when verdict is HIGH_RISK_SCAM or SUSPICIOUS, or empty array [] if LIKELY_SAFE),
      "counter": string (1 plain-English reassurance explaining why it is fake or what to do)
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

  const deadline = Date.now() + AI_TIMEOUT_MS;
  let fallbackReason = 'AI service unavailable';

  for (const model of candidateModels) {
    const remaining = deadline - Date.now();
    if (remaining <= 500) {
      fallbackReason = 'AI check timed out (over 8 seconds)';
      break;
    }

    try {
      const response = await fetchWithTimeout(
        `${GROQ_BASE_URL}/chat/completions`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            temperature: 0.1,
            max_tokens: 1000,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userContent },
            ],
          }),
        },
        remaining
      );

      if (!response.ok) {
        fallbackReason = `AI service unavailable (${response.status})`;
        continue;
      }

      const data = await response.json();
      const rawContent = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonSafely(rawContent);
      if (!parsed) {
        fallbackReason = 'AI returned an unreadable response';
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

      const finalConfidence =
        typeof parsed.confidence === 'number'
          ? Math.max(0, Math.min(100, Math.round(parsed.confidence)))
          : localBaseline.confidence;

      const parsedNextMoves = Array.isArray(parsed.next_moves)
        ? parsed.next_moves
            .filter((m) => m && typeof m.prediction === 'string' && typeof m.counter === 'string')
            .slice(0, 3)
        : [];

      let finalNextMoves = [];
      if (finalVerdict !== 'LIKELY_SAFE') {
        finalNextMoves = [...parsedNextMoves];
        for (const fallbackMove of localBaseline.next_moves) {
          if (finalNextMoves.length >= 3) break;
          if (!finalNextMoves.some((m) => m.prediction === fallbackMove.prediction)) {
            finalNextMoves.push(fallbackMove);
          }
        }
        finalNextMoves = finalNextMoves.slice(0, 3);
      }

      const finalRiskScore =
        finalVerdict === 'LIKELY_SAFE'
          ? Math.max(5, 100 - finalConfidence)
          : finalConfidence;

      return {
        verdict: finalVerdict,
        confidence: finalConfidence,
        risk_score: finalRiskScore,
        scam_pattern: parsed.scam_pattern || localBaseline.scam_pattern,
        claimed_identity: parsed.claimed_identity || localBaseline.claimed_identity,
        stage_detected: parsed.stage_detected || localBaseline.stage_detected,
        one_line_truth: parsed.one_line_truth || localBaseline.one_line_truth,
        hooks_spotted: mergedHooks,
        next_moves: finalNextMoves,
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
      fallbackReason =
        err?.name === 'AbortError'
          ? 'AI check timed out (over 8 seconds)'
          : 'Network hiccup reaching AI';
    }
  }

  return {
    ...localBaseline,
    engine: 'local-guard',
    notice: `${fallbackReason}; switched to instant local Fraud Guard so you are still protected.`,
  };
}

export async function transcribeAudioWithGroq({
  audioBase64,
  mimeType = 'audio/webm',
  fileName = 'call.webm',
}) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    const err = new Error(
      'Voice transcription requires GROQ_API_KEY. Please type what they said or tap the quick boxes.'
    );
    err.statusCode = 400;
    throw err;
  }

  const buffer = Buffer.from(audioBase64, 'base64');
  const blob = new Blob([buffer], { type: mimeType });
  const formData = new FormData();
  formData.append('file', blob, fileName);
  formData.append('model', process.env.GROQ_WHISPER_MODEL?.trim() || 'whisper-large-v3-turbo');
  formData.append('response_format', 'json');

  const response = await fetchWithTimeout(
    `${GROQ_BASE_URL}/audio/transcriptions`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
    },
    12000
  );

  if (!response.ok) {
    const err = new Error(`Could not transcribe audio right now (error ${response.status}).`);
    err.statusCode = response.status;
    throw err;
  }

  const data = await response.json();
  return {
    transcript: (data?.text || '').trim(),
    model: process.env.GROQ_WHISPER_MODEL?.trim() || 'whisper-large-v3-turbo',
  };
}

export async function extractScreenshotWithGroq({
  imageBase64,
  mimeType = 'image/jpeg',
  contextText = '',
}) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    const err = new Error(
      'Screenshot scanning requires GROQ_API_KEY. Please type what the image says or tap the quick boxes.'
    );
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

  const deadline = Date.now() + 12000;
  for (const model of candidateModels) {
    const remaining = deadline - Date.now();
    if (remaining <= 500) break;

    try {
      const response = await fetchWithTimeout(
        `${GROQ_BASE_URL}/chat/completions`,
        {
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
                  {
                    type: 'text',
                    text: contextText ? `${prompt}\nUser note: ${contextText}` : prompt,
                  },
                  { type: 'image_url', image_url: { url: dataUrl } },
                ],
              },
            ],
          }),
        },
        remaining
      );

      if (!response.ok) continue;

      const data = await response.json();
      const raw = data?.choices?.[0]?.message?.content;
      const parsed = parseJsonSafely(raw);
      if (!parsed) continue;
      return {
        extractedText: parsed.extracted_text || '',
        visualRedFlags: Array.isArray(parsed.visual_red_flags) ? parsed.visual_red_flags : [],
        model,
      };
    } catch {
      // Try next candidate or fall through
    }
  }

  const err = new Error(
    'Could not read the screenshot right now. Please type or tap what the message says instead.'
  );
  err.statusCode = 502;
  throw err;
}
