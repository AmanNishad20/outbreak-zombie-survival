import React from 'react';
import { Award, RotateCcw, Wrench, ShieldCheck, Crosshair, Star } from 'lucide-react';
import { PlayerStats } from '../game/types';

interface VictoryModalProps {
  stats: PlayerStats;
  onRestart: () => void;
  onOpenGunsmith: () => void;
  onQuitToTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  stats,
  onRestart,
  onOpenGunsmith,
  onQuitToTitle,
}) => {
  return (
    <div className="absolute inset-0 z-40 bg-black/90 flex items-center justify-center p-6 select-none animate-fadeIn">
      <div className="w-full max-w-lg bg-neutral-950 border border-emerald-500/80 p-8 shadow-[0_0_60px_rgba(16,185,129,0.3)] flex flex-col gap-6">
        {/* Header */}
        <div className="text-center border-b border-neutral-800 pb-4">
          <div className="w-14 h-14 bg-emerald-950/80 border border-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
            <ShieldCheck className="w-7 h-7 text-emerald-400" />
          </div>
          <span className="font-code text-xs text-emerald-400 tracking-widest uppercase block mb-1">
            EXTRACTION SUCCESSFUL // HELICOPTER EVAC COMPLETE
          </span>
          <h2 className="font-chakra text-4xl font-black text-white tracking-wider uppercase">
            MISSION ACCOMPLISHED
          </h2>
        </div>

        {/* Debrief Summary */}
        <div className="grid grid-cols-2 gap-3 font-code text-xs">
          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Crosshair className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-neutral-500 uppercase">HOSTILES ELIMINATED</div>
              <div className="text-xl font-bold text-white tabular-nums">{stats.kills}</div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Star className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-neutral-500 uppercase">HEADSHOT ACCURACY</div>
              <div className="text-xl font-bold text-amber-400 tabular-nums">
                {stats.kills > 0 ? `${Math.round((stats.headshots / stats.kills) * 100)}%` : '0%'}
              </div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <Award className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-neutral-500 uppercase">FINAL SCORE</div>
              <div className="text-xl font-bold text-sky-400 tabular-nums">{stats.score + 1000}</div>
            </div>
          </div>

          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-purple-400" />
            <div>
              <div className="text-neutral-500 uppercase">STATUS</div>
              <div className="text-sm font-bold text-purple-400 uppercase">EXTRACTED (SURVIVOR)</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 font-chakra font-bold text-sm tracking-wider uppercase mt-2">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>PLAY AGAIN / HIGHER DIFFICULTY</span>
          </button>

          <button
            onClick={onOpenGunsmith}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 transition cursor-pointer"
          >
            <Wrench className="w-4 h-4 text-amber-400" />
            <span>UPGRADE LOADOUT IN GUNSMITH</span>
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
