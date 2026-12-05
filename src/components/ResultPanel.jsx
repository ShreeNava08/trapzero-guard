import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Crosshair,
  ExternalLink,
  FileWarning,
  HelpCircle,
  ListChecks,
  OctagonAlert,
  Quote,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import EscapeKit from './EscapeKit.jsx';
import { COUNTER_QUESTIONS } from '../data/scenarios.js';

const VERDICT_THEMES = {
  HIGH_RISK_SCAM: {
    border: 'border-red-500/70',
    glow: 'shadow-[0_0_32px_rgba(239,68,68,0.16)]',
    badgeBg: 'bg-[#EF4444] text-white',
    stroke: '#EF4444',
    barBg: 'bg-[#EF4444]',
    label: 'STOP — LIKELY SCAM',
    whyTitle: "Why it's a scam",
    icon: OctagonAlert,
    iconColor: 'text-[#EF4444]',
  },
  SUSPICIOUS: {
    border: 'border-amber-400/70',
    glow: 'shadow-[0_0_28px_rgba(251,191,36,0.14)]',
    badgeBg: 'bg-[#FBBF24] text-slate-950',
    stroke: '#FBBF24',
    barBg: 'bg-[#FBBF24]',
    label: 'BE CAREFUL — SUSPICIOUS PRESSURE',
    whyTitle: 'Why this looks suspicious',
    icon: AlertTriangle,
    iconColor: 'text-[#FBBF24]',
  },
  LIKELY_SAFE: {
    border: 'border-green-500/70',
    glow: 'shadow-[0_0_28px_rgba(34,197,94,0.14)]',
    badgeBg: 'bg-[#22C55E] text-slate-950',
    stroke: '#22C55E',
    barBg: 'bg-[#22C55E]',
    label: 'NO SCAM HOOK DETECTED',
    whyTitle: 'Why it looks safe',
    icon: CheckCircle2,
    iconColor: 'text-[#22C55E]',
  },
};

function TargetRiskMeter({ riskScore, strokeColor }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, Math.max(0, riskScore)) / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90">
        {/* Outer target ring */}
        <circle
          cx="48"
          cy="48"
          r="42"
          fill="none"
          stroke="rgba(148,163,184,0.18)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        {/* Track */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.2)"
          strokeWidth="7"
        />
        {/* Progress arc */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.55s ease-out' }}
        />
        {/* Crosshair ticks */}
        <line x1="48" y1="4" x2="48" y2="12" stroke={strokeColor} strokeWidth="2" />
        <line x1="48" y1="84" x2="48" y2="92" stroke={strokeColor} strokeWidth="2" />
        <line x1="4" y1="48" x2="12" y2="48" stroke={strokeColor} strokeWidth="2" />
        <line x1="84" y1="48" x2="92" y2="48" stroke={strokeColor} strokeWidth="2" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-black leading-none" style={{ color: 'var(--text-primary)' }}>
          {riskScore}%
        </span>
        <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Risk
        </span>
      </div>
    </div>
  );
}

export default function ResultPanel({ result, originalMessage, onOpenSafetyCard }) {
  const [speaking, setSpeaking] = useState(false);
  const [reportCopied, setReportCopied] = useState(false);

  if (!result) return null;

  const theme = VERDICT_THEMES[result.verdict] || VERDICT_THEMES.SUSPICIOUS;
  const VerdictIcon = theme.icon;
  const riskScore =
    typeof result.risk_score === 'number'
      ? result.risk_score
      : result.verdict === 'LIKELY_SAFE'
        ? Math.max(8, 100 - (result.confidence || 85))
        : Math.min(100, Math.max(35, result.confidence || 80));

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const stepsText = (result.next_steps || []).slice(0, 3).join('. ');
    const speechText = `${result.one_line_truth}. What you can say right now: ${result.say_this_now}. Next steps: ${stepsText}`;
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = 'en-IN';
    utterance.rate = 0.94;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyReport = async () => {
    const now = new Date().toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const phrases =
      Array.isArray(result.hooks_spotted) && result.hooks_spotted.length > 0
        ? result.hooks_spotted
            .map(
              (h) => `- ${h.tactic}${h.quoted_phrase ? `: "${h.quoted_phrase}"` : ''}`
            )
            .join('\n')
        : '- None flagged';

    const reportText = [
      'FRAUD SHIELD — CYBERCRIME REPORT SUMMARY (1930 / cybercrime.gov.in)',
      `Date & Time: ${now}`,
      `Scam Type: ${result.scam_pattern || 'Suspected Authority Scam'}`,
      `Risk Score: ${riskScore}% (${result.verdict})`,
      `Caller Claimed Identity: ${result.claimed_identity || 'Unknown Authority Caller'}`,
      'Key Manipulative Phrases:',
      phrases,
      `Original Message / Details:\n${originalMessage || result.extractedText || 'Reported via quick tactic checkboxes'}`,
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(reportText);
      setReportCopied(true);
      setTimeout(() => setReportCopied(false), 2500);
    } catch {
      setReportCopied(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-slide" aria-live="polite">
      {/* 1. Bold Verdict Banner + Target-Style Risk Meter */}
      <section
        className={`cyber-card border-2 p-5 sm:p-7 ${theme.border} ${theme.glow}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="cyber-surface flex h-12 w-12 shrink-0 items-center justify-center">
              <VerdictIcon className={`h-7 w-7 ${theme.iconColor}`} />
            </div>
            <div>
              <span
                className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wider uppercase ${theme.badgeBg}`}
              >
                {theme.label}
              </span>
              <h2
                className="mt-2 text-xl sm:text-2xl font-extrabold leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                {result.scam_pattern}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="cyber-surface px-2.5 py-1" style={{ color: 'var(--text-secondary)' }}>
                  {result.confidence}% confidence • {result.engine === 'groq' ? 'Groq AI' : 'Local Guard'}
                </span>
                {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                  <button
                    type="button"
                    onClick={toggleSpeak}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {speaking ? (
                      <>
                        <VolumeX className="h-4 w-4 text-[#EF4444]" />
                        Stop Voice
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-[#22D3EE]" />
                        Read Aloud
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <TargetRiskMeter riskScore={riskScore} strokeColor={theme.stroke} />
          </div>
        </div>

        {/* Horizontal Target Bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <span className="inline-flex items-center gap-1.5">
              <Crosshair className="h-3.5 w-3.5" style={{ color: theme.stroke }} />
              Threat Target Level
            </span>
            <span>{result.verdict === 'LIKELY_SAFE' ? `Low (${riskScore}%)` : `${riskScore}%`}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/70 border border-slate-700/60">
            <div
              className={`h-full rounded-full transition-all duration-500 ${theme.barBg}`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
        </div>

        {result.notice && (
          <p className="mt-3 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {result.notice}
          </p>
        )}
      </section>

      {/* 2. Why It's a Scam (or Safe) + Script */}
      <section className="cyber-card cyber-card-hover p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className={`h-6 w-6 shrink-0 ${theme.iconColor}`} />
          <h3 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {theme.whyTitle}
          </h3>
        </div>
        <p
          className="cyber-surface p-4 text-base sm:text-lg font-semibold leading-relaxed"
          style={{ color: 'var(--text-primary)' }}
        >
          {result.one_line_truth}
        </p>

        <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/5 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#22D3EE]">
            <Quote className="h-4 w-4" />
            Say This Out Loud, Then Hang Up
          </div>
          <p className="mt-1.5 text-base sm:text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            “{result.say_this_now}”
          </p>
        </div>
      </section>

      {/* 3. Pressure Tactics Found */}
      {Array.isArray(result.hooks_spotted) && result.hooks_spotted.length > 0 && (
        <section className="cyber-card cyber-card-hover p-5 sm:p-6">
          <h3 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Pressure tactics found ({result.stage_detected})
          </h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Exact manipulation hooks used to create panic before asking for money or data:
          </p>
          <div className="mt-4 space-y-3">
            {result.hooks_spotted.map((hook, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-red-500/35 bg-red-500/10 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-red-400">{hook.tactic}</span>
                  <span className="rounded-full bg-[#EF4444]/20 px-2.5 py-0.5 text-xs font-bold uppercase text-red-300 border border-red-500/30">
                    {hook.severity || 'high'}
                  </span>
                </div>
                {hook.quoted_phrase && (
                  <p
                    className="cyber-surface mt-2 px-3 py-2 text-sm italic"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Matched: “{hook.quoted_phrase}”
                  </p>
                )}
                <p className="mt-2 text-sm sm:text-base" style={{ color: 'var(--text-primary)' }}>
                  {hook.why_it_is_a_trap}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Screenshot OCR & Visual Findings */}
      {(result.extractedText || (result.visualRedFlags && result.visualRedFlags.length > 0)) && (
        <section className="cyber-card cyber-card-hover p-5 sm:p-6">
          <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
            What Was Found in Your Screenshot
          </h3>
          {result.visualRedFlags?.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              {result.visualRedFlags.map((flag, i) => (
                <li key={i}>{flag}</li>
              ))}
            </ul>
          )}
          {result.extractedText && (
            <div
              className="cyber-surface mt-3 p-3.5 text-xs sm:text-sm whitespace-pre-wrap"
              style={{ color: 'var(--text-secondary)' }}
            >
              <strong className="block mb-1" style={{ color: 'var(--text-primary)' }}>
                Extracted Text:
              </strong>
              {result.extractedText}
            </div>
          )}
        </section>
      )}

      {/* 4. What the Scammer Will Say Next */}
      {Array.isArray(result.next_moves) && result.next_moves.length > 0 && (
        <section className="cyber-card border border-amber-400/50 p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-[#FBBF24]" />
            <h3 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              What the Scammer Will Say Next
            </h3>
          </div>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Expect these pressure tactics if you stay on the call—do not fall for them:
          </p>
          <div className="mt-4 space-y-3">
            {result.next_moves.map((move, idx) => (
              <div
                key={idx}
                className="cyber-surface flex items-start gap-3 p-4 border-amber-400/25"
              >
                <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-[#FBBF24]" />
                <div className="space-y-1">
                  <p
                    className="text-base sm:text-lg font-bold leading-snug"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {move.prediction}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-[#22C55E]">
                    {move.counter}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. What To Do Now */}
      <section className="cyber-card cyber-card-hover p-5 sm:p-6 space-y-5">
        <div>
          <div className="flex items-center gap-2.5">
            <ListChecks className="h-6 w-6 text-[#22D3EE]" />
            <h3 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
              What to do now
            </h3>
          </div>
          <ol className="mt-4 space-y-3">
            {(result.next_steps || []).map((step, idx) => (
              <li
                key={idx}
                className="cyber-surface flex items-start gap-3.5 p-3.5 text-base"
                style={{ color: 'var(--text-primary)' }}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#22D3EE] text-sm font-black text-slate-950">
                  {idx + 1}
                </span>
                <span className="pt-0.5 font-medium leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {result.verdict !== 'LIKELY_SAFE' && (
          <div className="border-t border-slate-700/40 pt-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#FBBF24]" />
              <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                3 Questions That Expose a Fake Officer Immediately
              </h4>
            </div>
            <ul className="mt-3 space-y-2">
              {COUNTER_QUESTIONS.map((q, idx) => (
                <li
                  key={idx}
                  className="cyber-surface px-4 py-3 text-sm sm:text-base font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  “{q}”
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(result.reality_checks) && result.reality_checks.length > 0 && (
          <div className="border-t border-slate-700/40 pt-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#22C55E]" />
              <h4 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Indian Law Reality Check
              </h4>
            </div>
            <ul className="mt-2.5 space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {result.reality_checks.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 6. Report for 1930 / cybercrime.gov.in + Family Alert */}
      <section className="cyber-card border border-red-500/40 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-[#EF4444] border border-red-500/30">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
              Report This Call to 1930 / cybercrime.gov.in
            </h3>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Copy a formatted report (date/time, scam type, risk score, claimed identity, key
              phrases, and original message) ready to paste.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopyReport}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-5 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            {reportCopied ? (
              <>
                <Check className="h-5 w-5" />
                Copied!
              </>
            ) : (
              <>
                <ClipboardCheck className="h-5 w-5" />
                Copy report for 1930 / cybercrime.gov.in
              </>
            )}
          </button>

          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-red-400/50 bg-red-500/10 px-5 py-3 text-sm sm:text-base font-bold text-red-300 transition hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Open cybercrime.gov.in
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </section>

      <EscapeKit
        scamPattern={result.scam_pattern}
        verdict={result.verdict}
        onOpenSafetyCard={onOpenSafetyCard}
      />
    </div>
  );
}
