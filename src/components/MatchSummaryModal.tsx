import React from 'react';
import { MatchSummary } from '../game/types';
import { Trophy, Skull, Crosshair, Target, Clock, Coins, Star, RotateCcw, Home, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface MatchSummaryModalProps {
  summary: MatchSummary;
  onRetry: () => void;
  onMenu: () => void;
  onNextMission?: () => void;
}

export const MatchSummaryModal: React.FC<MatchSummaryModalProps> = ({
  summary,
  onRetry,
  onMenu,
  onNextMission,
}) => {
  const isVictory = summary.result === 'victory';
  const isTimeUp = summary.result === 'time_up';

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 select-none font-mono">
      <div className="relative w-full max-w-xl bg-[#090c12] border border-neutral-700/80 rounded-lg shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Banner Top */}
        <div
          className={`p-6 text-center border-b ${
            isVictory
              ? 'bg-gradient-to-b from-emerald-950/60 to-neutral-950 border-emerald-500/40'
              : isTimeUp
              ? 'bg-gradient-to-b from-amber-950/60 to-neutral-950 border-amber-500/40'
              : 'bg-gradient-to-b from-red-950/60 to-neutral-950 border-red-500/40'
          }`}
        >
          {/* Trophy or Skull */}
          <div className="w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center border shadow-xl bg-neutral-950">
            {isVictory ? (
              <Trophy className="w-8 h-8 text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.5)]" />
            ) : isTimeUp ? (
              <Clock className="w-8 h-8 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]" />
            ) : (
              <Skull className="w-8 h-8 text-red-500 drop-shadow-[0_0_12px_rgba(239,68,68,0.5)]" />
            )}
          </div>

          <div className="text-xs font-bold tracking-[0.3em] uppercase text-neutral-400 mb-1">
            AFTER ACTION REPORT
          </div>
          <h1
            className={`text-3xl sm:text-4xl font-black uppercase tracking-wider drop-shadow-md ${
              isVictory
                ? 'text-emerald-400'
                : isTimeUp
                ? 'text-amber-400'
                : 'text-red-500'
            }`}
          >
            {isVictory ? 'MISSION ACCOMPLISHED' : isTimeUp ? 'TIME LIMIT EXPIRED' : 'OPERATIVE KIA'}
          </h1>

          {/* Star Rating */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {[1, 2, 3].map((starIdx) => (
              <div
                key={starIdx}
                className={`p-1.5 rounded-full border transition-all ${
                  starIdx <= summary.stars
                    ? 'border-amber-400 bg-amber-950/40 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]'
                    : 'border-neutral-800 bg-neutral-950 text-neutral-600'
                }`}
              >
                <Star
                  className={`w-6 h-6 ${
                    starIdx <= summary.stars ? 'fill-amber-400' : 'fill-transparent'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Body Stats Breakdown */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className="bg-neutral-950/80 border border-neutral-800 p-3 rounded-md">
              <div className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                <Skull className="w-3 h-3 text-red-400" />
                <span>Kills</span>
              </div>
              <div className="text-xl font-black text-white">{summary.kills}</div>
            </div>

            <div className="bg-neutral-950/80 border border-neutral-800 p-3 rounded-md">
              <div className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                <Crosshair className="w-3 h-3 text-amber-400" />
                <span>Headshots</span>
              </div>
              <div className="text-xl font-black text-white">{summary.headshots}</div>
            </div>

            <div className="bg-neutral-950/80 border border-neutral-800 p-3 rounded-md">
              <div className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                <Target className="w-3 h-3 text-sky-400" />
                <span>Accuracy</span>
              </div>
              <div className="text-xl font-black text-white">{summary.accuracy}%</div>
            </div>

            <div className="bg-neutral-950/80 border border-neutral-800 p-3 rounded-md">
              <div className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-emerald-400" />
                <span>Time</span>
              </div>
              <div className="text-xl font-black text-white">{formatTime(summary.timeElapsed ?? summary.timeSeconds ?? 0)}</div>
            </div>
          </div>

          {/* Rewards Breakdown Banner */}
          <div className="p-4 bg-neutral-950/90 border border-neutral-800 rounded-md flex items-center justify-around">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-amber-950/30 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">Earned Coins</div>
                <div className="text-base font-black text-amber-400">+{summary.coinsEarned}</div>
              </div>
            </div>

            <div className="h-8 w-px bg-neutral-800" />

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-sky-950/30 border border-sky-500/40 flex items-center justify-center text-sky-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">Earned XP</div>
                <div className="text-base font-black text-sky-400">+{summary.xpEarned} XP</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-5 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between gap-3">
          <button
            onClick={onMenu}
            className="flex-1 py-3 px-4 rounded-md border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>

          <button
            onClick={onRetry}
            className="flex-1 py-3 px-4 rounded-md border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry Mission</span>
          </button>

          {isVictory && onNextMission && (
            <button
              onClick={onNextMission}
              className="flex-1 py-3 px-4 rounded-md bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all cursor-pointer"
            >
              <span>Next Mission</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
