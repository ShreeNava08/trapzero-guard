import { useState } from 'react';
import { Download, PhoneCall, Printer, ShieldCheck, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function SafetyCardModal({ open, onClose }) {
  const [ownerName, setOwnerName] = useState(
    () => localStorage.getItem('fraudShield_ownerName') || ''
  );
  const [contactName, setContactName] = useState(
    () => localStorage.getItem('fraudShield_contactName') || ''
  );
  const [contactPhone, setContactPhone] = useState(
    () => localStorage.getItem('fraudShield_contactPhone') || ''
  );

  if (!open) return null;

  const updateField = (key, setter, value) => {
    setter(value);
    localStorage.setItem(key, value);
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1120;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0B1020';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('FRAUD SHIELD — EMERGENCY FAMILY SAFETY CARD', 60, 88);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '22px Arial, sans-serif';
    ctx.fillText(
      ownerName.trim()
        ? `Protected Member: ${ownerName.trim()}`
        : 'Keep near your phone or in your wallet. Read before paying anyone!',
      60,
      128
    );

    const rules = [
      '1. NO DIGITAL ARREST: Police, CBI & RBI NEVER arrest or interrogate on WhatsApp/Skype.',
      '2. SECRECY = SCAM: If a caller says "Don\'t tell family", hang up immediately.',
      '3. NEVER PAY TO VERIFY: Real officials NEVER ask for UPI/bank transfers or AnyDesk.',
    ];

    ctx.fillStyle = '#141B3A';
    ctx.fillRect(56, 165, canvas.width - 112, 245);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 165, canvas.width - 112, 245);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 23px Arial, sans-serif';
    rules.forEach((rule, i) => {
      ctx.fillText(rule, 82, 224 + i * 68);
    });

    ctx.fillStyle = '#101733';
    ctx.fillRect(56, 442, 540, 175);
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 442, 540, 175);
    ctx.fillStyle = '#22D3EE';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('CALL THIS FAMILY MEMBER FIRST:', 82, 486);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText(contactName.trim() || 'Trusted Family Member', 82, 535);
    ctx.fillStyle = '#FBBF24';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(contactPhone.trim() || 'Add their phone number', 82, 582);

    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(620, 442, 444, 175);
    ctx.fillStyle = '#FECACA';
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillText('NATIONAL CYBER CRIME HELPLINE:', 646, 486);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 54px Arial, sans-serif';
    ctx.fillText('DIAL 1930', 646, 552);
    ctx.font = '20px Arial, sans-serif';
    ctx.fillText('Report online: cybercrime.gov.in', 646, 592);

    const link = document.createElement('a');
    link.download = 'fraud-shield-family-card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-card-title"
    >
      <div className="cyber-card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/50 pb-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-9 w-9" />
            <div>
              <h2
                id="safety-card-title"
                className="text-lg font-extrabold"
                style={{ color: 'var(--text-primary)' }}
              >
                Downloadable Family Safety Card
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Save or print this card for your parents&apos; phone wallpaper, fridge, or wallet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety card modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              Parent / User Name
            </span>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => updateField('fraudShield_ownerName', setOwnerName, e.target.value)}
              placeholder="e.g., Amma / Appa"
              className="cyber-surface mt-1 w-full px-3 py-2 text-sm focus:border-cyan-400 focus:outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              Trusted Contact
            </span>
            <input
              type="text"
              value={contactName}
              onChange={(e) =>
                updateField('fraudShield_contactName', setContactName, e.target.value)
              }
              placeholder="e.g., Arjun (Son)"
              className="cyber-surface mt-1 w-full px-3 py-2 text-sm focus:border-cyan-400 focus:outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
              Contact Phone
            </span>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) =>
                updateField('fraudShield_contactPhone', setContactPhone, e.target.value)
              }
              placeholder="e.g., 9876543210"
              className="cyber-surface mt-1 w-full px-3 py-2 text-sm focus:border-cyan-400 focus:outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
          </label>
        </div>

        {/* Visual Card Preview */}
        <div className="mt-5 rounded-2xl border-2 border-[#22D3EE] bg-[#0B1020] p-5 text-white shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#FBBF24] font-extrabold text-sm tracking-wide uppercase">
              <ShieldCheck className="h-5 w-5 text-[#22D3EE]" />
              Fraud Shield • Emergency Card
            </div>
            {ownerName.trim() && (
              <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-semibold text-slate-200">
                For: {ownerName.trim()}
              </span>
            )}
          </div>

          <ul className="mt-4 space-y-2 rounded-xl bg-[#141B3A] p-3.5 text-sm text-slate-100 border border-slate-700/60">
            <li>
              <strong className="text-[#FBBF24]">1. No Digital Arrest:</strong> Police, CBI &amp; RBI
              NEVER arrest or interrogate on video calls.
            </li>
            <li>
              <strong className="text-[#FBBF24]">2. Secrecy = Scam:</strong> If told &ldquo;do not
              tell family&rdquo;, hang up right away.
            </li>
            <li>
              <strong className="text-[#FBBF24]">3. Never Pay to Verify:</strong> Real officers
              never demand UPI transfers or AnyDesk.
            </li>
          </ul>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#101733] border border-cyan-400/35 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
                Call Family First
              </p>
              <p className="mt-1 text-base font-extrabold text-white">
                {contactName.trim() || 'Trusted Family Member'}
              </p>
              <p className="text-sm font-bold text-[#FBBF24]">
                {contactPhone.trim() || 'Enter number above'}
              </p>
            </div>
            <div className="rounded-xl bg-red-950/90 border border-red-500/40 p-3.5 flex flex-col justify-center">
              <p className="text-[11px] font-bold uppercase tracking-wider text-red-200">
                National Cyber Helpline
              </p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-black text-white">
                <PhoneCall className="h-5 w-5 text-[#EF4444]" />
                DIAL 1930
              </p>
              <p className="text-xs text-red-100">cybercrime.gov.in</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="cyber-surface min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            style={{ color: 'var(--text-primary)' }}
          >
            <Printer className="h-4 w-4" />
            Print Card
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Download className="h-4 w-4" />
            Download Card (PNG)
          </button>
        </div>
      </div>
    </div>
  );
}
