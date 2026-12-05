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
    <section className="cyber-card border border-cyan-400/35 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-[#22D3EE] border border-cyan-400/30">
          <UserCheck className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
            Family alert — break the isolation
          </h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Scammers try to keep you alone and quiet. Send this 1-tap message to a trusted family
            member or friend right now.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block">
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-muted)' }}
          >
            Family / Friend Name (Optional)
          </span>
          <input
            type="text"
            value={contactName}
            onChange={(e) => saveContact(e.target.value, contactPhone)}
            placeholder="e.g., Arjun / Daughter"
            className="cyber-surface mt-1 w-full px-3.5 py-2.5 text-base focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
            style={{ color: 'var(--text-primary)' }}
          />
        </label>

        <label className="block">
          <span
            className="text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-muted)' }}
          >
            Their WhatsApp Number (Optional)
          </span>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => saveContact(contactName, e.target.value)}
            placeholder="e.g., 9876543210"
            className="cyber-surface mt-1 w-full px-3.5 py-2.5 text-base focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
            style={{ color: 'var(--text-primary)' }}
          />
        </label>
      </div>

      <div
        className="cyber-surface mt-4 p-3.5 text-sm"
        style={{ color: 'var(--text-secondary)' }}
      >
        {sosMessage}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#22C55E] px-4 py-3 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-green-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
        >
          <MessageCircle className="h-5 w-5" />
          Send on WhatsApp
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="cyber-surface min-h-[48px] inline-flex items-center gap-2 px-4 py-3 text-base font-bold transition hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          style={{ color: 'var(--text-primary)' }}
        >
          {copied ? <Check className="h-5 w-5 text-[#22C55E]" /> : <Copy className="h-5 w-5" />}
          {copied ? 'Copied!' : 'Copy Alert Message'}
        </button>

        {onOpenSafetyCard && (
          <button
            type="button"
            onClick={onOpenSafetyCard}
            className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-3 text-base font-bold text-[#22D3EE] transition hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <CreditCard className="h-5 w-5" />
            Save Family Card
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/40 pt-4 text-sm">
        <div className="flex items-center gap-2 font-semibold text-red-400">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>Lost money or shared OTP? Act immediately:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="tel:1930"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-3.5 py-2 font-bold text-white hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <PhoneCall className="h-4 w-4" />
            Call 1930
          </a>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="cyber-surface min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold hover:border-red-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            style={{ color: 'var(--text-primary)' }}
          >
            cybercrime.gov.in
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
