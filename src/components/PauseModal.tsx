import React from 'react';
import { Play, Wrench, RotateCcw, Volume2, VolumeX, ShieldAlert, Sliders } from 'lucide-react';
import { soundEngine } from '../game/audio';

interface PauseModalProps {
  onResume: () => void;
  onOpenGunsmith: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
  onQuitToTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onOpenGunsmith,
  onOpenSettings,
  onRestart,
  onQuitToTitle,
}) => {
  const [isMuted, setIsMuted] = React.useState(soundEngine.isMuted());

  const toggleSound = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  return (
    <div className="absolute inset-0 z-40 bg-black/85 flex items-center justify-center p-6 select-none">
      <div className="w-full max-w-md bg-neutral-950 border border-neutral-800 p-8 shadow-2xl flex flex-col gap-6">
        {/* Header */}
        <div className="border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-2 text-amber-500 font-code text-xs mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>TACTICAL SIMULATION SUSPENDED</span>
          </div>
          <h2 className="font-chakra text-3xl font-black text-white tracking-wider uppercase">
            MISSION PAUSED
          </h2>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 font-chakra font-bold text-sm tracking-wider uppercase">
          <button
            onClick={onResume}
            className="flex items-center justify-center gap-2 py-3.5 bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>RESUME MISSION [ESC]</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 transition cursor-pointer"
          >
            <Sliders className="w-4 h-4 text-sky-400" />
            <span>SETTINGS & SENSITIVITY [O]</span>
          </button>

          <button
            onClick={onOpenGunsmith}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 transition cursor-pointer"
          >
            <Wrench className="w-4 h-4 text-amber-400" />
            <span>GUNSMITH BENCH [B]</span>
          </button>

          <button
            onClick={toggleSound}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            <span>{isMuted ? 'UNMUTE AUDIO' : 'AUDIO: ON'}</span>
          </button>

          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RESTART OPERATION</span>
          </button>

          <button
            onClick={onQuitToTitle}
            className="py-2.5 text-xs text-neutral-500 hover:text-red-400 font-code tracking-widest uppercase transition cursor-pointer"
          >
            ABORT TO TITLE SCREEN
          </button>
        </div>

        {/* Footer controls quick summary */}
        <div className="pt-4 border-t border-neutral-900 text-center font-code text-[11px] text-neutral-500">
          WASD Move · Shift Sprint · Space Jump · Click Shoot · R Reload · G Grenade · V Knife
        </div>
      </div>
    </div>
  );
};
