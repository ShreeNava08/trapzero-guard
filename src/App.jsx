import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  AudioLines,
  BadgeCheck,
  Banknote,
  Briefcase,
  Camera,
  Check,
  ClipboardPaste,
  Cpu,
  CreditCard,
  ExternalLink,
  EyeOff,
  FileText,
  GraduationCap,
  History,
  Landmark,
  Loader2,
  Lock,
  Mic,
  MonitorOff,
  Moon,
  Package,
  PhoneCall,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
  TrendingUp,
  Type,
  Upload,
  UserX,
  Video,
  VideoOff,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo.jsx';
import HeroIllustration from './components/HeroIllustration.jsx';
import PracticeMode from './components/PracticeMode.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import SafetyCardModal from './components/SafetyCardModal.jsx';
import {
  OFFICIAL_REALITY_RULES,
  QUICK_TACTIC_CHIPS,
  SCAM_TEMPLATES,
  TEST_SCENARIOS,
} from './data/scenarios.js';
import {
  blobToBase64,
  generateSampleWarrantImage,
  resizeImageFileToBase64,
} from './utils/media.js';

const TEMPLATE_ICONS = {
  video: Video,
  shield: ShieldAlert,
  package: Package,
  landmark: Landmark,
  briefcase: Briefcase,
  trending: TrendingUp,
};

const NEVER_DO_ICONS = [VideoOff, Banknote, EyeOff, MonitorOff];

export default function App() {
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'audio' | 'screenshot' | 'practice'
  const [textInput, setTextInput] = useState('');
  const [selectedChipIds, setSelectedChipIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);
  const [lastCheckedMessage, setLastCheckedMessage] = useState('');
  const [recentChecks, setRecentChecks] = useState([]);
  const [groqReady, setGroqReady] = useState(null);

  // Accessibility, Theme & Safety Card state
  const [elderMode, setElderMode] = useState(
    () => localStorage.getItem('fraudShield_elderMode') === 'true'
  );
  const [theme, setTheme] = useState(() => localStorage.getItem('fraudShield_theme') || 'dark');
  const [safetyCardOpen, setSafetyCardOpen] = useState(false);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // Screenshot state
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [screenshotPayload, setScreenshotPayload] = useState(null);

  const checkerRef = useRef(null);
  const resultRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setGroqReady(Boolean(d?.groqConfigured)))
      .catch(() => setGroqReady(false));

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggleElderMode = () => {
    setElderMode((prev) => {
      const next = !prev;
      localStorage.setItem('fraudShield_elderMode', String(next));
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('fraudShield_theme', next);
      return next;
    });
  };

  const scrollToChecker = (tab) => {
    if (tab) setActiveTab(tab);
    setTimeout(() => {
      checkerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const scrollToResult = () => {
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const recordResult = (data, sourceLabel, originalText) => {
    setResult(data);
    setLastCheckedMessage(originalText || '');
    setRecentChecks((prev) => [
      {
        id: Date.now(),
        label: sourceLabel || data.scam_pattern,
        data,
        originalText: originalText || '',
      },
      ...prev.slice(0, 2),
    ]);
    scrollToResult();
  };

  const toggleChip = (chipId) => {
    setSelectedChipIds((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const selectedChipPhrases = QUICK_TACTIC_CHIPS.filter((c) =>
    selectedChipIds.includes(c.id)
  ).map((c) => c.phrase);

  const runTextAnalysis = async (overrideText, overrideChips, sourceLabel) => {
    const finalText = overrideText !== undefined ? overrideText : textInput;
    const finalChips = overrideChips !== undefined ? overrideChips : selectedChipPhrases;

    if (!finalText.trim() && finalChips.length === 0) {
      setErrorMsg('Please tap at least one box above or type/paste what the caller is saying.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    setLoadingLabel('Checking for scam traps...');

    const originalSummary = [
      finalText.trim(),
      finalChips.length > 0 ? `Selected tactics: ${finalChips.join(' | ')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: finalText, chips: finalChips }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Could not complete check. Please try again.');
      recordResult(data, sourceLabel || data.scam_pattern, originalSummary);
    } catch (err) {
      setErrorMsg(
        err?.message || 'We had trouble connecting right now. Please try again in a moment.'
      );
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const handleTryScenario = (scenario) => {
    setActiveTab('text');
    setTextInput(scenario.text);
    setSelectedChipIds(scenario.chips);
    const chipPhrases = QUICK_TACTIC_CHIPS.filter((c) => scenario.chips.includes(c.id)).map(
      (c) => c.phrase
    );
    runTextAnalysis(scenario.text, chipPhrases, scenario.title);
  };

  const handleUseTemplate = (tpl) => {
    setActiveTab('text');
    setErrorMsg('');
    setTextInput(tpl.sampleText);
    setSelectedChipIds(tpl.chips || []);
    scrollToChecker('text');
    setTimeout(() => textareaRef.current?.focus(), 250);
  };

  const handleReset = () => {
    setTextInput('');
    setSelectedChipIds([]);
    setResult(null);
    setLastCheckedMessage('');
    setErrorMsg('');
    setScreenshotPreview('');
    setScreenshotPayload(null);
  };

  const processAudioBlob = async (blob, fileName = 'call.webm') => {
    setErrorMsg('');
    setLoading(true);
    setLoadingLabel('Transcribing voice with Groq Whisper...');

    try {
      const audioBase64 = await blobToBase64(blob);
      const transRes = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: blob.type || 'audio/webm',
          fileName,
        }),
      });
      const transData = await transRes.json();
      if (!transRes.ok) {
        throw new Error(transData?.error || 'Audio transcription failed.');
      }
      const transcript = transData.transcript || '';
      if (!transcript) {
        throw new Error('Could not hear any speech in that audio. Try speaking closer or typing.');
      }

      setTextInput(transcript);
      setActiveTab('text');
      await runTextAnalysis(transcript, selectedChipPhrases, 'Voice Clip Check');
    } catch (err) {
      setErrorMsg(err?.message || 'Audio processing failed. You can still type or tap boxes.');
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const startRecording = async () => {
    setErrorMsg('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        'Microphone recording is not supported in this browser. Try uploading an audio file or typing.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        setIsRecording(false);
        setRecordingSeconds(0);
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size > 0) {
          processAudioBlob(blob, 'recorded-call.webm');
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setErrorMsg('Microphone permission was denied. Please allow mic access or paste text instead.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleAudioUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErrorMsg('Please choose an audio clip under 4 MB (about 1–2 minutes).');
      return;
    }
    processAudioBlob(file, file.name);
    e.target.value = '';
  };

  const handleScreenshotSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const prepared = await resizeImageFileToBase64(file, 1280);
      setScreenshotPreview(prepared.previewUrl);
      setScreenshotPayload(prepared);
    } catch {
      setErrorMsg('Could not read that image file. Please try PNG or JPG.');
    }
    e.target.value = '';
  };

  const runScreenshotAnalysis = async (overridePayload, sourceLabel = 'Screenshot Scan') => {
    const payload = overridePayload || screenshotPayload;
    if (!payload) {
      setErrorMsg('Please upload a screenshot or load the sample fake warrant first.');
      return;
    }
    setErrorMsg('');
    setLoading(true);
    setLoadingLabel('Scanning screenshot with Groq Vision...');

    try {
      const res = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          contextText: textInput,
          chips: selectedChipPhrases,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not scan screenshot.');
      recordResult(data, sourceLabel, data.extractedText || textInput || sourceLabel);
    } catch (err) {
      setErrorMsg(err?.message || 'Screenshot scan failed. You can also paste the text directly.');
    } finally {
      setLoading(false);
      setLoadingLabel('');
    }
  };

  const handleSampleWarrant = () => {
    const sample = generateSampleWarrantImage();
    setScreenshotPreview(sample.previewUrl);
    setScreenshotPayload(sample);
    runScreenshotAnalysis(sample, 'Sample Fake CBI Warrant');
  };

  return (
    <div
      className={`min-h-screen overflow-x-hidden ${elderMode ? 'elder-mode' : ''}`}
      style={{
        background:
          theme === 'dark'
            ? 'radial-gradient(circle at 18% 0%, #141B3A 0%, #0B1020 48%, #070B17 100%)'
            : 'var(--bg-base)',
        color: 'var(--text-primary)',
      }}
    >
      {/* 1. Sticky Cybersecurity Navbar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            theme === 'dark' ? 'rgba(11, 16, 32, 0.88)' : 'rgba(255, 255, 255, 0.92)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3">
          <a
            href="#top"
            className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <BrandLogo className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" />
            <div>
              <span
                className="block text-base sm:text-lg font-extrabold tracking-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                Fraud Shield
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-[#22D3EE]">
                Digital Arrest &amp; Call Guard
              </span>
            </div>
          </a>

          {/* Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 text-sm font-semibold"
          >
            <button
              type="button"
              onClick={() => scrollToChecker('text')}
              className="rounded-lg px-3 py-2 transition hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              Check
            </button>
            <button
              type="button"
              onClick={() => scrollToChecker('practice')}
              className="rounded-lg px-3 py-2 transition hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              Practice
            </button>
            <a
              href="#how-it-works"
              className="rounded-lg px-3 py-2 transition hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              How it works
            </a>
            <a
              href="#scam-templates"
              className="rounded-lg px-3 py-2 transition hover:text-[#22D3EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              Scam types
            </a>
          </nav>

          {/* Header Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleElderMode}
              title="Toggle larger text for easier reading"
              className={`cyber-surface min-h-[42px] inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                elderMode ? 'border-[#22D3EE] text-[#22D3EE]' : ''
              }`}
              style={!elderMode ? { color: 'var(--text-secondary)' } : undefined}
            >
              <Type className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{elderMode ? 'A+ ON' : 'Large Text'}</span>
              <span className="sm:hidden">{elderMode ? 'A+ ON' : 'A+'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              className="cyber-surface min-h-[42px] min-w-[42px] inline-flex items-center justify-center px-2.5 py-2 transition hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-secondary)' }}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSafetyCardOpen(true)}
              aria-label="Open Family Safety Card"
              className="cyber-surface min-h-[42px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold transition hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-primary)' }}
            >
              <CreditCard className="h-4 w-4 shrink-0 text-[#22D3EE]" />
              <span className="hidden lg:inline">Family Card</span>
            </button>

            <a
              href="tel:1930"
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444] px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm transition hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>Call 1930</span>
            </a>
          </div>
        </div>

        {/* Compact Mobile Nav Strip (<md) */}
        <div
          className="flex md:hidden items-center justify-center gap-1 border-t px-3 py-1.5 text-xs font-semibold"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <button
            type="button"
            onClick={() => scrollToChecker('text')}
            className="rounded-lg px-2.5 py-1.5 hover:text-[#22D3EE]"
          >
            Check
          </button>
          <button
            type="button"
            onClick={() => scrollToChecker('practice')}
            className="rounded-lg px-2.5 py-1.5 hover:text-[#22D3EE]"
          >
            Practice
          </button>
          <a href="#how-it-works" className="rounded-lg px-2.5 py-1.5 hover:text-[#22D3EE]">
            How it works
          </a>
          <a href="#scam-templates" className="rounded-lg px-2.5 py-1.5 hover:text-[#22D3EE]">
            Scam types
          </a>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-5xl px-3 sm:px-5 py-8 sm:py-12 space-y-12">
        {/* 2. Hero Section */}
        <section className="text-center space-y-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-bold text-[#22D3EE]">
              <ShieldAlert className="h-4 w-4" />
              Stage 02: Hook &amp; Digital Arrest Shield
            </span>
            {groqReady !== null && (
              <span
                className="cyber-surface inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    groqReady ? 'bg-[#22C55E]' : 'bg-[#FBBF24]'
                  }`}
                />
                {groqReady ? 'Groq LPU Connected' : 'Local Guard Active'}
              </span>
            )}
          </div>

          <h1
            className="mx-auto max-w-3xl text-3xl sm:text-5xl font-black tracking-tight leading-[1.12]"
            style={{ color: 'var(--text-primary)' }}
          >
            You&apos;re not under arrest. Check any threat in{' '}
            <span className="text-[#22D3EE]">3 seconds</span>.
          </h1>

          <p
            className="mx-auto max-w-2xl text-base sm:text-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            Spot fake Police, CBI, Customs, and Digital Arrest scams before any money or personal
            data is lost.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToChecker('text')}
              className="min-h-[50px] inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-7 py-3.5 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-400/15 transition hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Check a message</span>
              <ArrowDown className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => scrollToChecker('practice')}
              className="cyber-surface min-h-[50px] inline-flex items-center gap-2 px-6 py-3.5 text-base font-bold transition hover:border-cyan-400/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-primary)' }}
            >
              <GraduationCap className="h-5 w-5 text-[#22D3EE]" />
              <span>Practice Mode</span>
            </button>
          </div>

          {/* Trust Badges */}
          <div
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4 text-[#22C55E]" />
              Free
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserX className="h-4 w-4 text-[#22D3EE]" />
              No login
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-[#FBBF24]" />
              Nothing stored
            </span>
          </div>

          {/* Original Inline SVG Illustration */}
          <div className="pt-2">
            <HeroIllustration />
          </div>
        </section>

        {/* 3. Stats Strip (Honest, Defensible Facts Only) */}
        <section aria-label="Key facts" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { value: '3 seconds', label: 'To check any threat', accent: '#22D3EE' },
            { value: '0 data stored', label: 'Messages stay private', accent: '#22C55E' },
            { value: '1930', label: 'National cyber helpline', accent: '#EF4444' },
            { value: '6 scam types', label: 'Covered with templates', accent: '#FBBF24' },
          ].map((stat, idx) => (
            <div key={idx} className="cyber-card cyber-card-hover p-4 sm:p-5 text-center">
              <p className="text-xl sm:text-2xl font-black" style={{ color: stat.accent }}>
                {stat.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* 4. Main Checker Card */}
        <section
          id="checker"
          ref={checkerRef}
          className="mx-auto max-w-4xl cyber-card p-4 sm:p-7 space-y-5 scroll-mt-24"
        >
          {/* Segmented Tab Control */}
          <div
            role="tablist"
            aria-label="Check methods"
            className="cyber-surface grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5"
          >
            {[
              { id: 'text', label: 'What They Said', icon: FileText },
              { id: 'audio', label: 'Voice / Call Clip', icon: AudioLines },
              { id: 'screenshot', label: 'Fake Warrant / Chat', icon: Camera },
              { id: 'practice', label: 'Practice Mode', icon: GraduationCap },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    isActive
                      ? 'bg-[#22D3EE] text-slate-950 shadow-sm'
                      : 'hover:bg-cyan-500/10'
                  }`}
                  style={!isActive ? { color: 'var(--text-secondary)' } : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'practice' ? (
            <PracticeMode />
          ) : (
            <>
              {/* Quick Panic Tactic Tap-Chips */}
              <div>
                <p className="text-sm sm:text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  1. Tap anything the caller is doing (optional):
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUICK_TACTIC_CHIPS.map((chip) => {
                    const selected = selectedChipIds.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => toggleChip(chip.id)}
                        className={`min-h-[48px] inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm sm:text-base font-semibold border transition text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                          selected
                            ? 'border-[#EF4444] bg-red-500/15 text-red-300 shadow-sm'
                            : 'cyber-surface hover:border-cyan-400/50'
                        }`}
                        style={!selected ? { color: 'var(--text-secondary)' } : undefined}
                      >
                        {selected ? (
                          <Check className="h-4 w-4 shrink-0 text-[#EF4444]" />
                        ) : (
                          <Plus className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                        )}
                        <span>{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tab 1: Text / Paste */}
              {activeTab === 'text' && (
                <div className="space-y-4">
                  <label className="block">
                    <span
                      className="text-sm sm:text-base font-bold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      2. Type or paste what they said / texted:
                    </span>
                    <textarea
                      ref={textareaRef}
                      rows={4}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Example: 'This is CBI officer Sharma. Your Aadhaar is in a drug parcel case. Stay on WhatsApp video call, do not tell your family, and pay Rs. 50,000 for verification...'"
                      className="cyber-surface mt-2 w-full p-4 text-base focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
                      style={{ color: 'var(--text-primary)' }}
                    />
                  </label>

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runTextAnalysis()}
                        className="min-h-[50px] inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            {loadingLabel || 'Checking...'}
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-5 w-5" />
                            Check If This Is a Scam
                          </>
                        )}
                      </button>

                      {(textInput || selectedChipIds.length > 0 || result) && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="cyber-surface min-h-[50px] inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-bold hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          <RotateCcw className="h-4 w-4" />
                          Clear
                        </button>
                      )}
                    </div>

                    <p
                      className="flex items-center gap-1.5 text-xs sm:text-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                      <span>
                        Nothing you paste is stored or saved. Your messages are only used to check
                        for scams.
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 2: Voice / Call Clip */}
              {activeTab === 'audio' && (
                <div className="cyber-surface border-dashed p-5 text-center space-y-4">
                  <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                    Put the caller on speaker and record what they are saying, or upload a call
                    clip.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {!isRecording ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={startRecording}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#EF4444] px-5 py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-red-600 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                      >
                        <Mic className="h-5 w-5" />
                        Record Caller Voice
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-3.5 text-base font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 animate-pulse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        <Square className="h-5 w-5 fill-current" />
                        Stop &amp; Check ({recordingSeconds}s)
                      </button>
                    )}

                    <label
                      className="cyber-surface min-h-[48px] inline-flex cursor-pointer items-center gap-2 px-5 py-3.5 text-base font-bold hover:border-cyan-400/50 focus-within:ring-2 focus-within:ring-cyan-400"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      <Upload className="h-5 w-5 text-[#22D3EE]" />
                      Upload Audio File
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="sr-only"
                        disabled={loading || isRecording}
                      />
                    </label>
                  </div>
                  {loading && (
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-[#22D3EE]">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {loadingLabel}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                    Powered by Groq Whisper (whisper-large-v3-turbo). Nothing you record is saved.
                  </p>
                </div>
              )}

              {/* Tab 3: Screenshot Scan */}
              {activeTab === 'screenshot' && (
                <div className="cyber-surface border-dashed p-5 space-y-4">
                  <div className="text-center space-y-3">
                    <p className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                      Upload a screenshot of a fake arrest warrant, CBI notice, or WhatsApp threat
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <label
                        className="cyber-surface min-h-[48px] inline-flex cursor-pointer items-center gap-2 px-5 py-3 text-base font-bold hover:border-cyan-400/50 focus-within:ring-2 focus-within:ring-cyan-400"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <Upload className="h-5 w-5 text-[#22D3EE]" />
                        Choose Screenshot Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleScreenshotSelect}
                          className="sr-only"
                          disabled={loading}
                        />
                      </label>

                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleSampleWarrant}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-5 py-3 text-base font-bold text-[#22D3EE] hover:bg-cyan-500/20 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      >
                        <Sparkles className="h-5 w-5" />
                        Try Sample Fake CBI Warrant
                      </button>
                    </div>
                  </div>

                  {screenshotPreview && (
                    <div className="flex flex-col items-center gap-4 pt-2">
                      <img
                        src={screenshotPreview}
                        alt="Uploaded scam screenshot preview"
                        className="max-h-64 rounded-xl border border-slate-700 object-contain shadow-sm"
                      />
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runScreenshotAnalysis()}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-sm hover:bg-amber-300 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            {loadingLabel}
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-5 w-5" />
                            Scan Screenshot Now
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#EF4444]/60 bg-red-500/15 px-4 py-3 text-sm sm:text-base font-semibold text-red-300"
                >
                  {errorMsg}
                </div>
              )}

              {/* 1-Click Realistic Test Scenarios */}
              <div className="border-t border-slate-700/40 pt-4">
                <div
                  className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                  Try Realistic Scenarios (1-Click Test)
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TEST_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      disabled={loading}
                      onClick={() => handleTryScenario(sc)}
                      className="cyber-surface min-h-[68px] flex flex-col items-start p-3.5 text-left transition hover:border-cyan-400/50 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          sc.badgeTone === 'safe'
                            ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40'
                            : 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40'
                        }`}
                      >
                        {sc.badge}
                      </span>
                      <span
                        className="mt-1.5 text-sm font-bold"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {sc.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Checks Switcher */}
              {recentChecks.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-700/40 pt-3">
                  <span
                    className="inline-flex items-center gap-1 text-xs font-bold"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <History className="h-3.5 w-3.5" />
                    Recent:
                  </span>
                  {recentChecks.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setResult(item.data);
                        setLastCheckedMessage(item.originalText || '');
                        scrollToResult();
                      }}
                      className="cyber-surface min-h-[38px] px-3 py-1 text-xs font-semibold hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* 5. Result Area (Loading Skeleton / Empty State / ResultPanel) */}
        {activeTab !== 'practice' && (
          <div ref={resultRef} className="mx-auto max-w-4xl">
            {loading ? (
              <div className="cyber-card p-6 space-y-4 animate-pulse" aria-busy="true">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="h-5 w-36 rounded-full bg-slate-700/60" />
                    <div className="h-7 w-3/4 rounded-lg bg-slate-700/60" />
                  </div>
                  <div className="h-20 w-20 rounded-full bg-slate-700/60" />
                </div>
                <div className="h-3 w-full rounded-full bg-slate-700/60" />
                <div className="h-20 w-full rounded-xl bg-slate-700/50" />
              </div>
            ) : result ? (
              <ResultPanel
                result={result}
                originalMessage={lastCheckedMessage}
                onOpenSafetyCard={() => setSafetyCardOpen(true)}
              />
            ) : (
              <div className="cyber-card p-6 text-center space-y-2">
                <ShieldCheck className="mx-auto h-9 w-9 text-[#22D3EE]" />
                <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                  Ready to scan any suspicious call or message
                </h2>
                <p className="mx-auto max-w-xl text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                  Paste what the caller said, tap any quick scenario above, or pick a scam template
                  below to see your instant verdict and escape steps.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 6. Scam Templates Section */}
        <section id="scam-templates" className="space-y-5 scroll-mt-24">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#22D3EE]">
              Common India Scams
            </span>
            <h2 className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
              Scam templates
            </h2>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
              Tap any scam type below to load a realistic sample into the checker.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SCAM_TEMPLATES.map((tpl) => {
              const Icon = TEMPLATE_ICONS[tpl.icon] || ShieldAlert;
              return (
                <div
                  key={tpl.id}
                  className="cyber-card cyber-card-hover flex flex-col justify-between p-5 space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-[#22D3EE] border border-cyan-400/30">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                      {tpl.title}
                    </h3>
                    <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                      {tpl.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUseTemplate(tpl)}
                    className="cyber-surface min-h-[48px] w-full px-4 py-2.5 text-sm font-bold text-[#22D3EE] transition hover:border-[#22D3EE] hover:bg-cyan-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    Try this example
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. How It Works */}
        <section id="how-it-works" className="space-y-5 scroll-mt-24">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#22D3EE]">
              Simple 3-Step Protection
            </span>
            <h2 className="text-2xl sm:text-3xl font-black" style={{ color: 'var(--text-primary)' }}>
              How it works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: '1. Paste',
                icon: ClipboardPaste,
                desc: 'Paste the message, tap what they are demanding, record audio, or upload a fake warrant screenshot.',
              },
              {
                step: '2. Analyse',
                icon: Cpu,
                desc: 'Groq AI and our instant local rules spot secrecy, urgency, and fake authority traps in seconds.',
              },
              {
                step: '3. Act',
                icon: ShieldCheck,
                desc: 'Read the hang-up script out loud, warn a family member on WhatsApp, and copy your 1930 report.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="cyber-card cyber-card-hover p-5 sm:p-6 space-y-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-[#FBBF24] border border-amber-400/30">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
                    {item.step}
                  </h3>
                  <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. Real Police NEVER Do This */}
        <section className="cyber-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                Real police NEVER do this
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                Remember these 4 rules whenever a caller claims to be Police, CBI, RBI, or Customs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSafetyCardOpen(true)}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 text-sm font-bold text-[#22D3EE] hover:bg-cyan-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <CreditCard className="h-4 w-4" />
              Download Parent Safety Card
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {OFFICIAL_REALITY_RULES.map((rule, idx) => {
              const Icon = NEVER_DO_ICONS[idx % NEVER_DO_ICONS.length];
              return (
                <div key={idx} className="cyber-surface flex items-start gap-3.5 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-[#EF4444] border border-red-500/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                      {rule.title}
                    </h3>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {rule.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 9. Footer */}
        <footer
          className="border-t pt-7 pb-10 text-center space-y-3 text-sm"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>
            Nothing you paste is stored or saved. Your messages are only used to check for scams.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
            <a href="tel:1930" className="text-[#EF4444] hover:underline">
              National Helpline: 1930
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#22D3EE] hover:underline"
            >
              cybercrime.gov.in
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Built for PromptWars x Quad Bengaluru • Fraud Shield
          </p>
        </footer>
      </main>

      <SafetyCardModal open={safetyCardOpen} onClose={() => setSafetyCardOpen(false)} />
    </div>
  );
}
