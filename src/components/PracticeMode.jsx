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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 shrink-0 text-indigo-700" />
          <div>
            <p className="text-sm font-extrabold text-indigo-950">
              Training Simulation — Practice Mode (Offline Safe)
            </p>
            <p className="text-xs text-indigo-800">
              Practice how to respond to a fake Digital Arrest call in 5 short steps. No real data
              or API is used.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-800 border border-indigo-200">
          Turn {turnIndex + 1} of {PRACTICE_TURNS.length}
        </span>
      </div>

      {/* Previous Turns Chat History */}
      {history.length > 0 && (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 max-h-60 overflow-y-auto">
          {history.map((item) => (
            <div key={item.turnId} className="space-y-1.5 text-sm">
              <div className="max-w-[90%] rounded-xl bg-white px-3.5 py-2 text-slate-700 border border-slate-200">
                <span className="block text-[11px] font-bold uppercase text-rose-700">
                  Fake Caller
                </span>
                {item.scammerMessage}
              </div>
              <div className="ml-auto max-w-[85%] rounded-xl bg-indigo-700 px-3.5 py-2 text-white font-semibold">
                <span className="block text-[11px] font-bold uppercase text-indigo-200">You</span>
                {item.userReply}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Current Scammer Bubble */}
      {currentTurn && (
        <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-800">
            <ShieldAlert className="h-4 w-4" />
            Fake Caller Says (Step {turnIndex + 1}):
          </div>
          <p className="mt-2 text-base sm:text-lg font-bold leading-relaxed text-slate-900">
            {currentTurn.scammerMessage}
          </p>
        </div>
      )}

      {/* 3 Tap Buttons */}
      {currentTurn && !selectedChoice && (
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-800">What would you do right now? Tap one:</p>
          <div className="grid grid-cols-1 gap-2.5">
            {currentTurn.choices.map((choice, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChoose(choice)}
                className="min-h-[48px] w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3.5 text-left text-base font-bold text-slate-900 shadow-sm transition hover:border-indigo-600 hover:bg-indigo-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
          className={`rounded-2xl border-2 p-4 sm:p-5 space-y-3 ${
            selectedChoice.outcome === 'danger'
              ? 'border-rose-500 bg-rose-50'
              : selectedChoice.outcome === 'safe'
                ? 'border-emerald-500 bg-emerald-50'
                : 'border-amber-500 bg-amber-50'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {selectedChoice.outcome === 'danger' ? (
              <OctagonAlert className="h-7 w-7 shrink-0 text-rose-700" />
            ) : (
              <CheckCircle2
                className={`h-7 w-7 shrink-0 ${
                  selectedChoice.outcome === 'safe' ? 'text-emerald-700' : 'text-amber-700'
                }`}
              />
            )}
            <h3
              className={`text-lg font-extrabold ${
                selectedChoice.outcome === 'danger'
                  ? 'text-rose-900'
                  : selectedChoice.outcome === 'safe'
                    ? 'text-emerald-900'
                    : 'text-amber-900'
              }`}
            >
              {selectedChoice.headline}
            </h3>
          </div>

          <p className="text-base font-medium text-slate-800">{selectedChoice.explanation}</p>

          <div className="flex flex-wrap gap-3 pt-1">
            {selectedChoice.outcome === 'danger' && (
              <button
                type="button"
                onClick={() => setSelectedChoice(null)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                Try a Safer Choice
              </button>
            )}

            {selectedChoice.canContinue && turnIndex < PRACTICE_TURNS.length - 1 && (
              <button
                type="button"
                onClick={handleNextTurn}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
