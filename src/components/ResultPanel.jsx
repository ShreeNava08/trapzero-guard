import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileWarning,
  HelpCircle,
  ListChecks,
  OctagonAlert,
  Quote,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import EscapeKit from './EscapeKit.jsx';
import { COUNTER_QUESTIONS } from '../data/scenarios.js';

const VERDICT_THEMES = {
  HIGH_RISK_SCAM: {
    wrapper: 'border-rose-500 bg-rose-50/90',
    badge: 'bg-rose-700 text-white',
    bar: 'bg-rose-600',
    label: 'STOP — LIKELY SCAM',
    icon: OctagonAlert,
    iconColor: 'text-rose-700',
  },
  SUSPICIOUS: {
    wrapper: 'border-amber-500 bg-amber-50/90',
    badge: 'bg-amber-700 text-white',
    bar: 'bg-amber-500',
    label: 'BE CAREFUL — SUSPICIOUS PRESSURE',
    icon: AlertTriangle,
    iconColor: 'text-amber-700',
  },
  LIKELY_SAFE: {
    wrapper: 'border-emerald-500 bg-emerald-50/90',
    badge: 'bg-emerald-700 text-white',
    bar: 'bg-emerald-600',
    label: 'NO SCAM HOOK DETECTED',
    icon: CheckCircle2,
    iconColor: 'text-emerald-700',
  },
};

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
              (h) =>
                `- ${h.tactic}${h.quoted_phrase ? `: "${h.quoted_phrase}"` : ''}`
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
    <div className="space-y-5" aria-live="polite">
      {/* Primary Verdict Card */}
      <section className={`rounded-2xl border-2 p-5 sm:p-7 shadow-sm transition-all ${theme.wrapper}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
              <VerdictIcon className={`h-8 w-8 ${theme.iconColor}`} />
            </div>
            <div>
              <span
                className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wider uppercase ${theme.badge}`}
              >
                {theme.label}
              </span>
              <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-slate-900">
                {result.scam_pattern}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {typeof window !== 'undefined' && 'speechSynthesis' in window && (
              <button
                type="button"
                onClick={toggleSpeak}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-sm hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                {speaking ? (
                  <>
                    <VolumeX className="h-4 w-4 text-rose-600" />
                    Stop Voice
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-indigo-600" />
                    Read Aloud
                  </>
                )}
              </button>
            )}
            <span className="rounded-xl bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200">
              {result.confidence}% confidence •{' '}
              {result.engine === 'groq' ? 'Groq AI' : 'Local Guard'}
            </span>
          </div>
        </div>

        {/* Visual Scam Threat Meter */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            <span>Scam Manipulation Risk</span>
            <span>{result.verdict === 'LIKELY_SAFE' ? `Low (${riskScore}%)` : `${riskScore}%`}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/90 border border-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-500 ${theme.bar}`}
              style={{ width: `${riskScore}%` }}
            />
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-white p-4 text-lg font-semibold leading-relaxed text-slate-900 shadow-sm">
          {result.one_line_truth}
        </p>

        {result.notice && (
          <p className="mt-3 text-xs font-medium text-slate-700">{result.notice}</p>
        )}

        {/* Say This Out Loud Script */}
        <div className="mt-4 rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <Quote className="h-4 w-4" />
            Say This Out Loud, Then Hang Up
          </div>
          <p className="mt-1.5 text-base sm:text-lg font-bold text-slate-900">
            “{result.say_this_now}”
          </p>
        </div>
      </section>

      {/* What the Scammer Will Say Next (directly below the Risk Meter card) */}
      {Array.isArray(result.next_moves) && result.next_moves.length > 0 && (
        <section className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-700" />
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              What the Scammer Will Say Next
            </h3>
          </div>
          <p className="mt-1 text-sm text-slate-700">
            Expect these pressure tactics if you stay on the call—do not fall for them:
          </p>
          <div className="mt-4 space-y-3">
            {result.next_moves.map((move, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-amber-200 bg-white p-4 shadow-sm"
              >
                <AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-amber-600" />
                <div className="space-y-1">
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {move.prediction}
                  </p>
                  <p className="text-sm sm:text-base font-medium text-emerald-800">
                    {move.counter}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Immediate 3 Actions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <ListChecks className="h-6 w-6 text-indigo-600" />
          <h3 className="text-lg font-bold text-slate-900">What To Do Right Now</h3>
        </div>
        <ol className="mt-4 space-y-3">
          {(result.next_steps || []).map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3.5 rounded-xl bg-slate-50 p-3.5 text-base text-slate-800 border border-slate-100"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-700 text-sm font-bold text-white">
                {idx + 1}
              </span>
              <span className="pt-0.5 font-medium leading-snug">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Report for 1930 / cybercrime.gov.in */}
      <section className="rounded-2xl border border-rose-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
            <FileWarning className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Report This Call to 1930 / cybercrime.gov.in
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Copy a ready-made summary (date/time, scam type, risk score, claimed identity, key
              phrases, and original message) to paste when filing your report.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCopyReport}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-rose-700 px-5 py-3 text-sm sm:text-base font-extrabold text-white shadow-sm transition hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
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
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border-2 border-rose-300 bg-rose-50 px-5 py-3 text-sm sm:text-base font-bold text-rose-900 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
          >
            Open cybercrime.gov.in
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </section>

      {/* Psychological Hooks Spotted */}
      {Array.isArray(result.hooks_spotted) && result.hooks_spotted.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">
            Psychological Traps Spotted ({result.stage_detected})
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            These are the exact manipulation hooks used to scare you before asking for money or data:
          </p>
          <div className="mt-4 space-y-3">
            {result.hooks_spotted.map((hook, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-rose-200 bg-rose-50/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-rose-900">{hook.tactic}</span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold uppercase text-rose-800">
                    {hook.severity || 'high'}
                  </span>
                </div>
                {hook.quoted_phrase && (
                  <p className="mt-2 rounded-lg bg-white px-3 py-2 text-sm italic text-slate-700 border border-rose-100">
                    Matched: “{hook.quoted_phrase}”
                  </p>
                )}
                <p className="mt-2 text-sm text-slate-800">{hook.why_it_is_a_trap}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Counter-Questions to Expose Fake Officers */}
      {result.verdict !== 'LIKELY_SAFE' && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-6 w-6 text-amber-700" />
            <h3 className="text-lg font-bold text-slate-900">
              3 Questions That Expose a Fake Officer Immediately
            </h3>
          </div>
          <p className="mt-1 text-sm text-slate-700">
            Real scammers get angry or hang up if you ask any of these calmly:
          </p>
          <ul className="mt-3 space-y-2.5">
            {COUNTER_QUESTIONS.map((q, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm sm:text-base font-semibold text-slate-900"
              >
                “{q}”
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Screenshot OCR & Visual Findings */}
      {(result.extractedText || (result.visualRedFlags && result.visualRedFlags.length > 0)) && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900">What Was Found in Your Screenshot</h3>
          {result.visualRedFlags?.length > 0 && (
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-800">
              {result.visualRedFlags.map((flag, i) => (
                <li key={i}>{flag}</li>
              ))}
            </ul>
          )}
          {result.extractedText && (
            <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 whitespace-pre-wrap border border-slate-200">
              <strong className="block mb-1 text-slate-900">Extracted Text:</strong>
              {result.extractedText}
            </div>
          )}
        </section>
      )}

      {/* Reality Checks */}
      {Array.isArray(result.reality_checks) && result.reality_checks.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Indian Law Reality Check</h3>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {result.reality_checks.map((fact, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Break Isolation Escape Kit */}
      <EscapeKit
        scamPattern={result.scam_pattern}
        verdict={result.verdict}
        onOpenSafetyCard={onOpenSafetyCard}
      />
    </div>
  );
}
