import React, { useState } from 'react';
import { Monitor, Smartphone, Copy, Check, ShieldAlert, Crosshair, Terminal } from 'lucide-react';

export const MobileBlocker: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#090b10] text-neutral-100 flex flex-col justify-between p-6 sm:p-10 font-mono overflow-y-auto">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-950/30 via-black/90 to-[#090b10] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />

      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between border-b border-neutral-800 pb-4">
        <div className="flex items-center gap-2 text-red-500 font-bold tracking-widest text-xs uppercase">
          <Crosshair className="w-4 h-4" />
          <span>Outbreak: Dead Zone</span>
        </div>
        <div className="text-[10px] tracking-widest text-neutral-500 uppercase px-2 py-0.5 border border-neutral-800 bg-neutral-950">
          Mobile Guard Active
        </div>
      </div>

      {/* Central Content */}
      <div className="relative z-10 my-auto py-8 max-w-lg mx-auto text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-xl border border-red-500/30 bg-red-950/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
          <Monitor className="w-8 h-8 text-red-400" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black tracking-wider uppercase text-white mb-3">
          Desktop Environment Required
        </h1>

        <p className="text-sm text-neutral-400 leading-relaxed mb-8">
          Outbreak: Dead Zone is a full 3D first-person shooter featuring realistic ballistics, weapon recoil sway, pointer-lock mouse aiming, and rapid tactical keyboard movement.
        </p>

        <div className="w-full bg-neutral-950/80 border border-neutral-800 rounded-lg p-4 mb-8 text-left space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            <span>Optimal Hardware Specs</span>
          </div>
          <ul className="text-xs text-neutral-400 space-y-1.5 list-disc list-inside">
            <li>Standard Mouse & Keyboard (WASD, Mouse Aim) or Gamepad</li>
            <li>Desktop screen resolution: 1280x720 or higher</li>
            <li>Hardware-accelerated WebGL 2.0 browser</li>
          </ul>
        </div>

        <button
          onClick={handleCopyLink}
          className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 active:scale-95 text-white font-bold text-sm tracking-wider uppercase rounded-md shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Game Link Copied to Clipboard!' : 'Copy Game Link for Desktop'}</span>
        </button>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-neutral-500 pt-4 border-t border-neutral-800">
        <div className="flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5" />
          <span>Touchscreen devices disabled for competitive fidelity</span>
        </div>
        <div className="flex items-center gap-1">
          <Terminal className="w-3 h-3 text-red-500" />
          <span>V3.0 HIGH-PERFORMANCE BUILD</span>
        </div>
      </div>
    </div>
  );
};
