import { useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  MessageCircle,
  PhoneCall,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';

export default function EscapeKit({ scamPattern, verdict, onOpenSafetyCard }) {
  const [contactName, setContactName] = useState(
    () => localStorage.getItem('fraudShield_contactName') || ''
  );
  const [contactPhone, setContactPhone] = useState(
    () => localStorage.getItem('fraudShield_contactPhone') || ''
  );
  const [copied, setCopied] = useState(false);

  const saveContact = (name, phone) => {
    setContactName(name);
    setContactPhone(phone);
    localStorage.setItem('fraudShield_contactName', name);
    localStorage.setItem('fraudShield_contactPhone', phone);
  };

  const greeting = contactName.trim() ? `Hi ${contactName.trim()}, ` : 'Hi, ';
  const sosMessage =
    verdict === 'LIKELY_SAFE'
      ? `${greeting}I received an alert (${scamPattern || 'bank/message check'}) and wanted to double-check with you before taking any action.`
      : `${greeting}I just got a scary call/message flagged as "${scamPattern || 'Digital Arrest / Fake Authority Scam'}". They told me not to tell anyone, so I am hanging up and checking with you right now. Please call me back.`;

  const cleanDigits = contactPhone.replace(/[^\d]/g, '');
  const whatsappNumber = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(sosMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(sosMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-5 sm:p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <UserCheck className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Break the Isolation — Check With Someone You Trust
          </h3>
          <p className="mt-1 text-sm text-slate-700">
            Scammers try to keep you alone and quiet. Send this 1-tap message to a son, daughter,
            spouse, or friend right now.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Family / Friend Name (Optional)
          </span>
          <input
            type="text"
            value={contactName}
            onChange={(e) => saveContact(e.target.value, contactPhone)}
            placeholder="e.g., Arjun / Daughter"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Their WhatsApp Number (Optional)
          </span>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => saveContact(contactName, e.target.value)}
            placeholder="e.g., 9876543210"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>
      </div>

      <div className="mt-4 rounded-xl border border-indigo-200 bg-white p-3.5 text-sm text-slate-800">
        {sosMessage}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-base font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <MessageCircle className="h-5 w-5" />
          Send on WhatsApp
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          {copied ? <Check className="h-5 w-5 text-emerald-600" /> : <Copy className="h-5 w-5" />}
          {copied ? 'Copied!' : 'Copy Alert Message'}
        </button>

        {onOpenSafetyCard && (
          <button
            type="button"
            onClick={onOpenSafetyCard}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-white px-4 py-3 text-base font-semibold text-indigo-800 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <CreditCard className="h-5 w-5" />
            Save Family Card
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-indigo-200/80 pt-4 text-sm">
        <div className="flex items-center gap-2 font-semibold text-rose-800">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>Lost money or shared OTP? Act immediately:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="tel:1930"
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 font-bold text-white hover:bg-rose-800"
          >
            <PhoneCall className="h-4 w-4" />
            Call 1930 (Cyber Helpline)
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3.5 py-2 font-semibold text-rose-800 hover:bg-rose-50"
          >
            cybercrime.gov.in
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
