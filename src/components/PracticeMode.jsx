import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  OctagonAlert,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { PRACTICE_TURNS } from '../data/scenarios.js';

export default function PracticeMode() {
  const [turnIndex, setTurnIndex] = useState(0);
  const [history, setHistory] = useState([]);
  const [selectedChoice, setSelectedChoice] = useState(null);

  const currentTurn = PRACTICE_TURNS[turnIndex];
  const isFinished = selectedChoice?.isFinal === true;

  const handleChoose = (choice) => {
    setSelectedChoice(choice);
  };

  const handleNextTurn = () => {
    if (!currentTurn || !selectedChoice) return;
    setHistory((prev) => [
      ...prev,
      {
        turnId: currentTurn.id,
        scammerMessage: currentTurn.scammerMessage,
        userReply: selectedChoice.label,
        outcome: selectedChoice.outcome,
      },
    ]);
    setSelectedChoice(null);
    setTurnIndex((idx) => Math.min(PRACTICE_TURNS.length - 1, idx + 1));
  };

  const handleRestart = () => {
    setTurnIndex(0);
    setHistory([]);
    setSelectedChoice(null);
  };

  return (
    <div className="space-y-4">
      {/* Clear Training Label */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 shrink-0 text-[#22D3EE]" />
          <div>
            <p className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>
              Training Simulation — Practice Mode (Offline Safe)
            </p>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Practice responding to a fake Digital Arrest call in 5 short steps. No real data or
              API is used.
            </p>
          </div>
        </div>
        <span className="cyber-surface px-3 py-1 text-xs font-extrabold text-[#22D3EE]">
          Turn {turnIndex + 1} of {PRACTICE_TURNS.length}
        </span>
      </div>

      {/* Previous Turns Chat History */}
      {history.length > 0 && (
        <div className="cyber-surface space-y-2.5 p-3.5 max-h-60 overflow-y-auto">
          {history.map((item) => (
            <div key={item.turnId} className="space-y-1.5 text-sm">
              <div
                className="max-w-[90%] rounded-xl border border-slate-700/50 bg-slate-900/70 px-3.5 py-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span className="block text-[11px] font-bold uppercase text-[#EF4444]">
                  Fake Caller
                </span>
                {item.scammerMessage}
              </div>
              <div className="ml-auto max-w-[85%] rounded-xl bg-cyan-500/20 border border-cyan-400/35 px-3.5 py-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
                <span className="block text-[11px] font-bold uppercase text-[#22D3EE]">You</span>
                {item.userReply}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Current Scammer Bubble */}
      {currentTurn && (
        <div className="rounded-2xl border-2 border-red-500/50 bg-red-500/10 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-400">
            <ShieldAlert className="h-4 w-4" />
            Fake Caller Says (Step {turnIndex + 1}):
          </div>
          <p
            className="mt-2 text-base sm:text-lg font-bold leading-relaxed"
            style={{ color: 'var(--text-primary)' }}
          >
            {currentTurn.scammerMessage}
          </p>
        </div>
      )}

      {/* 3 Tap Buttons */}
      {currentTurn && !selectedChoice && (
        <div className="space-y-2.5">
          <p className="text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
            What would you do right now? Tap one:
          </p>
          <div className="grid grid-cols-1 gap-2.5">
            {currentTurn.choices.map((choice, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChoose(choice)}
                className="cyber-surface min-h-[48px] w-full px-4 py-3.5 text-left text-base font-bold transition hover:border-cyan-400/70 hover:bg-cyan-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                style={{ color: 'var(--text-primary)' }}
              >
                {choice.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {selectedChoice && (
        <div
          role="status"
          className={`rounded-2xl border-2 p-4 sm:p-5 space-y-3 animate-fade-slide ${
            selectedChoice.outcome === 'danger'
              ? 'border-[#EF4444] bg-red-500/10'
              : selectedChoice.outcome === 'safe'
                ? 'border-[#22C55E] bg-green-500/10'
                : 'border-[#FBBF24] bg-amber-400/10'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {selectedChoice.outcome === 'danger' ? (
              <OctagonAlert className="h-7 w-7 shrink-0 text-[#EF4444]" />
            ) : (
              <CheckCircle2
                className={`h-7 w-7 shrink-0 ${
                  selectedChoice.outcome === 'safe' ? 'text-[#22C55E]' : 'text-[#FBBF24]'
                }`}
              />
            )}
            <h3
              className={`text-lg font-extrabold ${
                selectedChoice.outcome === 'danger'
                  ? 'text-[#EF4444]'
                  : selectedChoice.outcome === 'safe'
                    ? 'text-[#22C55E]'
                    : 'text-[#FBBF24]'
              }`}
            >
              {selectedChoice.headline}
            </h3>
          </div>

          <p className="text-base font-medium" style={{ color: 'var(--text-primary)' }}>
            {selectedChoice.explanation}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            {selectedChoice.outcome === 'danger' && (
              <button
                type="button"
                onClick={() => setSelectedChoice(null)}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                Try a Safer Choice
              </button>
            )}

            {selectedChoice.canContinue && turnIndex < PRACTICE_TURNS.length - 1 && (
              <button
                type="button"
                onClick={handleNextTurn}
                className="min-h-[48px] inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-5 py-3 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                {selectedChoice.outcome === 'safe'
                  ? 'Practice Next Scammer Trick'
                  : 'See Next Step'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleRestart}
              className="cyber-surface min-h-[48px] inline-flex items-center gap-2 px-4 py-3 text-sm font-bold hover:border-cyan-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              style={{ color: 'var(--text-primary)' }}
            >
              <RotateCcw className="h-4 w-4" />
              {isFinished ? 'Practice Again' : 'Restart Simulation'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
