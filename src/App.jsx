import { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Camera,
  CreditCard,
  FileText,
  GraduationCap,
  History,
  Loader2,
  Lock,
  Mic,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Type,
  Upload,
} from 'lucide-react';
import BrandLogo from './components/BrandLogo.jsx';
import PracticeMode from './components/PracticeMode.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import SafetyCardModal from './components/SafetyCardModal.jsx';
import {
  OFFICIAL_REALITY_RULES,
  QUICK_TACTIC_CHIPS,
  TEST_SCENARIOS,
} from './data/scenarios.js';
import {
  blobToBase64,
  generateSampleWarrantImage,
  resizeImageFileToBase64,
} from './utils/media.js';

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

  // Accessibility & Safety Card state
  const [elderMode, setElderMode] = useState(
    () => localStorage.getItem('fraudShield_elderMode') === 'true'
  );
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

  const resultRef = useRef(null);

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

  const scrollToResult = () => {
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const recordResult = (data, sourceLabel, originalText) => {
    setResult(data);
    setLastCheckedMessage(originalText || '');
    setRecentChecks((prev) => [
      { id: Date.now(), label: sourceLabel || data.scam_pattern, data, originalText: originalText || '' },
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

  const handleReset = () => {
    setTextInput('');
    setSelectedChipIds([]);
    setResult(null);
    setLastCheckedMessage('');
    setErrorMsg('');
    setScreenshotPreview('');
    setScreenshotPayload(null);
  };

  // Audio transcription + immediate analysis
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
    <div className={`min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 ${elderMode ? 'elder-mode' : ''}`}>
      {/* Calm Reassurance Top Bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo className="h-9 w-9 sm:h-10 sm:w-10 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900">
                  Fraud Shield
                </span>
                <span className="hidden md:inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 border border-indigo-200">
                  Stage 02: Hook Detector
                </span>
              </div>
              <p className="truncate text-xs text-slate-600">
                Digital Arrest &amp; Fake Police Protection
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleElderMode}
              title="Toggle larger text for easier reading"
              className={`min-h-[40px] inline-flex items-center gap-1 rounded-xl border px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                elderMode
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Type className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">
                {elderMode ? 'Large Text: ON' : 'A+ Large Text'}
              </span>
              <span className="sm:hidden">{elderMode ? 'A+ ON' : 'A+'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSafetyCardOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              <CreditCard className="h-4 w-4 shrink-0 text-indigo-600" />
              <span className="hidden sm:inline">Family Card</span>
              <span className="sm:hidden">Card</span>
            </button>

            <a
              href="tel:1930"
              className="min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-rose-700 px-3 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
            >
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>1930</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-3 sm:px-4 py-5 sm:py-8 space-y-6">
        {/* Hero Reassurance Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 p-5 sm:p-7 text-white shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-400/30">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              On a scary call right now? Take a deep breath.
            </span>
            {groqReady !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                <span
                  className={`h-2 w-2 rounded-full ${
                    groqReady ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {groqReady ? 'Groq LPU Connected' : 'Local Guard Active'}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold leading-tight">
            You are <span className="text-amber-300">NOT</span> under arrest. Check any threat in 3
            seconds.
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Real Indian Police, CBI, RBI, and Customs officers never interrogate you on WhatsApp or
            Skype video calls, and never ask for money to prove your innocence.
          </p>
        </section>

        {/* Main Input Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5">
          {/* Big Accessible Mode Switcher (4 tabs) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('text')}
              className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                activeTab === 'text'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>What They Said</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('audio')}
              className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                activeTab === 'audio'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <AudioLines className="h-4 w-4 shrink-0" />
              <span>Voice / Call Clip</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('screenshot')}
              className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                activeTab === 'screenshot'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Camera className="h-4 w-4 shrink-0" />
              <span>Fake Warrant / Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className={`min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                activeTab === 'practice'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>Practice Mode</span>
            </button>
          </div>

          {activeTab === 'practice' ? (
            <PracticeMode />
          ) : (
            <>
              {/* Quick Panic Tactic Taps */}
              <div>
                <p className="text-sm font-bold text-slate-800">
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
                        className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-sm font-semibold border transition text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                          selected
                            ? 'border-rose-600 bg-rose-50 text-rose-900 shadow-sm'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tab 1: Text / Paste */}
              {activeTab === 'text' && (
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-sm font-bold text-slate-800">
                      2. Type or paste what they said / texted:
                    </span>
                    <textarea
                      rows={4}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Example: 'This is CBI officer Sharma. Your Aadhaar is in a drug parcel case. Stay on WhatsApp video call, do not tell your family, and pay Rs. 50,000 for verification...'"
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                  </label>

                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runTextAnalysis()}
                        className="min-h-[48px] inline-flex flex-1 sm:flex-none items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-base font-extrabold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
                          className="min-h-[48px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Clear
                        </button>
                      )}
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-slate-600">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        Nothing you paste is stored or saved. Your messages are only used to check
                        for scams.
                      </span>
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 2: Voice / Call Audio */}
              {activeTab === 'audio' && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:p-5 text-center space-y-4">
                  <p className="text-base font-bold text-slate-900">
                    Put the caller on speaker and record what they are saying, or upload a call
                    clip.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {!isRecording ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={startRecording}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                      >
                        <Mic className="h-5 w-5" />
                        Record Caller Voice
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-slate-800 animate-pulse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <Square className="h-5 w-5 fill-current" />
                        Stop &amp; Check ({recordingSeconds}s)
                      </button>
                    )}

                    <label className="min-h-[48px] inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base font-bold text-slate-800 hover:bg-slate-100 focus-within:ring-2 focus-within:ring-indigo-600">
                      <Upload className="h-5 w-5" />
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
                    <div className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {loadingLabel}
                    </div>
                  )}
                  <p className="text-xs text-slate-600">
                    Powered by Groq Whisper (whisper-large-v3-turbo). Nothing you record is saved.
                  </p>
                </div>
              )}

              {/* Tab 3: Screenshot Scan */}
              {activeTab === 'screenshot' && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:p-5 space-y-4">
                  <div className="text-center space-y-3">
                    <p className="text-base font-bold text-slate-900">
                      Upload a screenshot of a fake arrest warrant, CBI notice, or WhatsApp threat
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <label className="min-h-[48px] inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-bold text-slate-800 shadow-sm hover:bg-slate-100 focus-within:ring-2 focus-within:ring-indigo-600">
                        <Upload className="h-5 w-5" />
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
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-5 py-3 text-base font-bold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
                        className="max-h-64 rounded-xl border border-slate-300 object-contain shadow-sm"
                      />
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => runScreenshotAnalysis()}
                        className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3.5 text-base font-extrabold text-white shadow-sm hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
                  className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-800"
                >
                  {errorMsg}
                </div>
              )}

              {/* 1-Click Realistic Test Scenarios */}
              <div className="border-t border-slate-200 pt-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  Try Realistic Scenarios (1-Click Test)
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TEST_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      disabled={loading}
                      onClick={() => handleTryScenario(sc)}
                      className="min-h-[64px] flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-indigo-400 hover:bg-indigo-50/40 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                          sc.badgeTone === 'safe'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {sc.badge}
                      </span>
                      <span className="mt-1.5 text-sm font-bold text-slate-900">{sc.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Checks Switcher */}
              {recentChecks.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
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
                      className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* Result Output */}
        {activeTab !== 'practice' && (
          <div ref={resultRef}>
            <ResultPanel
              result={result}
              originalMessage={lastCheckedMessage}
              onOpenSafetyCard={() => setSafetyCardOpen(true)}
            />
          </div>
        )}

        {/* Always-Visible Official Reality Rules */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">
              4 Things Real Police, CBI &amp; Banks NEVER Do
            </h2>
            <button
              type="button"
              onClick={() => setSafetyCardOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-bold text-indigo-700 hover:text-indigo-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg px-2"
            >
              <CreditCard className="h-4 w-4" />
              Download Parent Safety Card
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {OFFICIAL_REALITY_RULES.map((rule, idx) => (
              <div key={idx} className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                <h3 className="font-bold text-slate-900">{rule.title}</h3>
                <p className="mt-1 text-sm text-slate-700">{rule.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <footer className="pb-8 text-center text-xs text-slate-600 space-y-1.5">
          <p className="font-medium text-slate-700">
            Nothing you paste is stored or saved. Your messages are only used to check for scams.
          </p>
          <p>
            Fraud Shield • Built for PromptWars x Quad Bengaluru • Stage 02 Hook Protection •
            National Cyber Crime Helpline: <strong>1930</strong>
          </p>
        </footer>
      </main>

      <SafetyCardModal open={safetyCardOpen} onClose={() => setSafetyCardOpen(false)} />
    </div>
  );
}
