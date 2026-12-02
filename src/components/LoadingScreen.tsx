import React from 'react';
import { ShieldAlert, Crosshair } from 'lucide-react';

interface LoadingScreenProps {
  progress: number;
  label: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress, label }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#07090e] flex flex-col items-center justify-center p-6 select-none font-mono">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/20 via-black/80 to-[#07090e] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        {/* Military Emblem */}
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-full border border-red-500/40 bg-red-950/30 flex items-center justify-center shadow-[0_0_25px_rgba(239,68,68,0.25)] animate-pulse">
            <ShieldAlert className="w-8 h-8 text-red-500" />
          </div>
          <div className="absolute -inset-2 border border-red-500/10 rounded-full animate-spin [animation-duration:12s]" />
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.3em] text-red-500/80 uppercase mb-1">
            <Crosshair className="w-3.5 h-3.5" />
            Tactical Survival Engine
          </div>
          <h1 className="text-2xl font-black tracking-widest text-white uppercase drop-shadow-md">
            OUTBREAK: DEAD ZONE
          </h1>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-neutral-900/90 border border-neutral-700/60 p-1.5 rounded-sm shadow-xl backdrop-blur-md">
          <div className="relative h-3 bg-neutral-950 rounded-xs overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-600 via-amber-500 to-red-500 transition-all duration-200 ease-out shadow-[0_0_12px_rgba(239,68,68,0.6)]"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
            {/* Striped scan pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(0,0,0,0.3)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.3)_50%,rgba(0,0,0,0.3)_75%,transparent_75%,transparent)] bg-[size:16px_16px] opacity-30" />
          </div>
        </div>

        {/* Progress Text & Status */}
        <div className="w-full flex justify-between items-center mt-3 text-xs text-neutral-400">
          <span className="truncate max-w-[280px] text-neutral-300 font-medium">
            {label || 'Compiling tactical shaders...'}
          </span>
          <span className="text-amber-400 font-bold tracking-wider">{Math.round(progress)}%</span>
        </div>

        {/* Tactical Tips */}
        <div className="mt-10 px-4 py-2 border-l-2 border-red-500/50 bg-neutral-950/50 text-[11px] text-neutral-400 text-left max-w-sm">
          <span className="text-red-400 font-semibold tracking-wider mr-1.5">INTEL:</span>
          Aim for the head to conserve ammunition and maximize critical damage multipliers.
        </div>
      </div>
    </div>
  );
};
