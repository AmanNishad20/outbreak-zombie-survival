import React from 'react';
import { RotateCcw, Wrench, Skull, Award, Target, Zap } from 'lucide-react';
import { PlayerStats } from '../game/types';

interface GameOverModalProps {
  stats: PlayerStats;
  onRestart: () => void;
  onOpenGunsmith: () => void;
  onQuitToTitle: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  onRestart,
  onOpenGunsmith,
  onQuitToTitle,
}) => {
  return (
    <div className="absolute inset-0 z-40 bg-black/90 flex items-center justify-center p-6 select-none animate-fadeIn">
      <div className="w-full max-w-lg bg-neutral-950 border border-red-900/60 p-8 shadow-[0_0_50px_rgba(220,38,38,0.3)] flex flex-col gap-6">
        {/* Header */}
        <div className="text-center border-b border-neutral-800 pb-4">
          <div className="w-12 h-12 bg-red-950 border border-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Skull className="w-6 h-6 text-red-500" />
          </div>
          <span className="font-code text-xs text-red-500 tracking-widest uppercase block mb-1">
            CRITICAL BIOLOGICAL TRAUMA // OPERATOR DOWN
          </span>
          <h2 className="font-chakra text-4xl font-black text-white tracking-wider uppercase">
            YOU DIED
          </h2>
        </div>

        {/* Debrief Stats Grid */}
        <div className="grid grid-cols-2 gap-3 font-code text-xs">
          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Target className="w-5 h-5 text-red-400" />
            <div>
              <div className="text-neutral-500 uppercase">INFECTED KILLED</div>
              <div className="text-lg font-bold text-white tabular-nums">{stats.kills}</div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-neutral-500 uppercase">HEADSHOT KILLS</div>
              <div className="text-lg font-bold text-amber-400 tabular-nums">{stats.headshots}</div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Zap className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-neutral-500 uppercase">WAVE REACHED</div>
              <div className="text-lg font-bold text-sky-400 tabular-nums">{stats.wave}</div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Award className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-neutral-500 uppercase">TOTAL SCORE</div>
              <div className="text-lg font-bold text-emerald-400 tabular-nums">{stats.score}</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 font-chakra font-bold text-sm tracking-wider uppercase mt-2">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-4 bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>REDEPLOY OPERATOR</span>
          </button>

          <button
            onClick={onOpenGunsmith}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 transition cursor-pointer"
          >
            <Wrench className="w-4 h-4 text-amber-400" />
            <span>MODIFY LOADOUT IN GUNSMITH</span>
          </button>

          <button
            onClick={onQuitToTitle}
            className="py-2 text-xs text-neutral-500 hover:text-white font-code tracking-widest uppercase transition cursor-pointer text-center"
          >
            RETURN TO TITLE SCREEN
          </button>
        </div>
      </div>
    </div>
  );
};
