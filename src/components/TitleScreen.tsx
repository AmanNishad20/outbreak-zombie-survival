import React, { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Crosshair,
  Wrench,
  Sliders,
  Award,
  Lock,
  Play,
  Coins,
  Zap,
  Calendar,
  Compass,
  Clock,
  Skull,
  Radio,
} from 'lucide-react';
import { soundEngine } from '../game/audio';
import { GameMode, GAME_MODES, ProgressionState } from '../game/types';
import { canClaimDailyBonus, claimDailyBonus, getXpForNextLevel } from '../game/progression';

interface TitleScreenProps {
  selectedMode: GameMode;
  progression: ProgressionState;
  onUpdateProgression: (updated: ProgressionState) => void;
  onSelectMode: (mode: GameMode) => void;
  onStartGame: () => void;
  onOpenGunsmith: () => void;
  onOpenSettings: () => void;
  onOpenMissions: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedMode,
  progression,
  onUpdateProgression,
  onSelectMode,
  onStartGame,
  onOpenGunsmith,
  onOpenSettings,
  onOpenMissions,
}) => {
  const [isMuted, setIsMuted] = useState(soundEngine.isMuted());
  const hasDailyBonus = canClaimDailyBonus(progression);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        onStartGame();
      } else if (e.code === 'KeyB') {
        onOpenGunsmith();
      } else if (e.code === 'KeyO') {
        onOpenSettings();
      } else if (e.code === 'KeyM') {
        onOpenMissions();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartGame, onOpenGunsmith, onOpenSettings, onOpenMissions]);

  const toggleSound = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleClaimBonus = () => {
    const updated = claimDailyBonus(progression);
    if (updated) {
      soundEngine.playMedkitUse();
      onUpdateProgression(updated);
    }
  };

  const modeSpecs: { id: GameMode; minLevel: number; icon: any }[] = [
    { id: 'extraction', minLevel: 1, icon: Radio },
    { id: 'outpost_defense', minLevel: 1, icon: Compass },
    { id: 'night_stalker', minLevel: 5, icon: Clock },
    { id: 'cqb_blitz', minLevel: 8, icon: Skull },
    { id: 'endless', minLevel: 12, icon: Crosshair },
  ];

  const nextLvlXp = getXpForNextLevel(progression.level);
  const xpPercent = Math.min(
    100,
    Math.round((progression.xp / nextLvlXp) * 100)
  );

  return (
    <div className="absolute inset-0 pointer-events-auto flex flex-col justify-between p-4 sm:p-8 z-30 select-none overflow-y-auto font-mono">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800/80 pb-4 bg-neutral-950/60 p-3 rounded-lg backdrop-blur-md">
        {/* Left: Player Progression & XP */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 bg-red-950/50 border border-red-500/40 rounded-md flex items-center gap-1.5 shadow-[0_0_12px_rgba(239,68,68,0.2)]">
            <span className="text-[10px] text-neutral-400 uppercase font-semibold">LVL</span>
            <span className="text-base font-black text-red-400">{progression.level}</span>
          </div>

          <div className="w-32 sm:w-44">
            <div className="flex justify-between text-[10px] text-neutral-400 mb-1">
              <span className="flex items-center gap-1 text-sky-400">
                <Zap className="w-3 h-3" />
                <span>EXP</span>
              </span>
              <span>
                {progression.xp}/{nextLvlXp}
              </span>
            </div>
            <div className="h-1.5 bg-neutral-900 rounded-xs overflow-hidden border border-neutral-800">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Coins, Daily Bonus, Bench, Settings, Audio */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* Coins Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-950 border border-amber-500/40 rounded-md shadow-[0_0_12px_rgba(245,158,11,0.2)]">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-black text-amber-400">{progression.coins}</span>
          </div>

          {/* Daily Bonus Button */}
          {hasDailyBonus && (
            <button
              onClick={handleClaimBonus}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-md text-xs font-bold uppercase transition-all shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>CLAIM +500</span>
            </button>
          )}

          {/* Missions Button */}
          <button
            onClick={onOpenMissions}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white rounded-md text-xs font-semibold uppercase transition cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Missions [M]</span>
          </button>

          {/* Gunsmith Button */}
          <button
            onClick={onOpenGunsmith}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white rounded-md text-xs font-semibold uppercase transition cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-red-500" />
            <span>Armory [B]</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white rounded-md text-xs font-semibold uppercase transition cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-neutral-400" />
            <span className="hidden sm:inline">Settings [O]</span>
          </button>

          {/* Audio Button */}
          <button
            onClick={toggleSound}
            className="p-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white rounded-md transition cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-red-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>
        </div>
      </div>

      {/* Hero Centerpiece: Safe, Responsive Title & Mode Cards */}
      <div className="my-auto py-6 max-w-6xl mx-auto w-full">
        {/* Title Lockup (Responsive text that never clips) */}
        <div className="mb-6 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-red-950/40 border border-red-500/30 rounded-xs text-[11px] font-bold text-red-400 uppercase tracking-widest mb-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block" />
            <span>ZONE QUARANTINE PROTOCOL ACTIVE</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-white tracking-wider uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
              OUTBREAK
            </h1>
            <span className="text-4xl sm:text-6xl md:text-7xl font-black text-red-600 tracking-wider uppercase drop-shadow-[0_0_25px_rgba(239,68,68,0.5)]">
              DEAD ZONE
            </span>
          </div>

          <div className="text-xs sm:text-sm text-neutral-400 font-medium tracking-[0.2em] uppercase mt-1 border-b border-neutral-800/80 pb-3 max-w-2xl">
            TACTICAL FIRST-PERSON BALLISTIC SURVIVAL SIMULATOR
          </div>
        </div>

        {/* Combat Operation Selector */}
        <div className="space-y-2 mb-8">
          <div className="flex items-center justify-between text-xs text-neutral-400 uppercase tracking-widest">
            <span>SELECT COMBAT DEPLOYMENT:</span>
            <span className="text-amber-400 font-bold">
              ACTIVE: {GAME_MODES[selectedMode].name.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {modeSpecs.map((spec) => {
              const m = GAME_MODES[spec.id];
              const isLocked = progression.level < spec.minLevel;
              const isSelected = selectedMode === spec.id;
              const Icon = spec.icon;

              return (
                <button
                  key={spec.id}
                  disabled={isLocked}
                  onClick={() => {
                    onSelectMode(spec.id);
                    soundEngine.playWeaponAction('m4a1', 'swap');
                  }}
                  className={`p-3.5 rounded-md border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                    isLocked
                      ? 'bg-neutral-950/60 border-neutral-900 opacity-40 cursor-not-allowed'
                      : isSelected
                      ? 'bg-red-950/40 border-red-500 shadow-[0_0_18px_rgba(239,68,68,0.3)]'
                      : 'bg-neutral-950/80 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div
                        className={`w-7 h-7 rounded-md flex items-center justify-center border ${
                          isSelected
                            ? 'bg-red-500/20 border-red-500 text-red-400'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      {isLocked ? (
                        <span className="text-[10px] text-red-400 font-bold flex items-center gap-1 bg-red-950/40 px-1.5 py-0.5 rounded-xs border border-red-500/30">
                          <Lock className="w-3 h-3" />
                          Lv.{spec.minLevel}
                        </span>
                      ) : (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-xs bg-neutral-900 text-neutral-400 font-semibold uppercase">
                          {m.difficultyRating}
                        </span>
                      )}
                    </div>

                    <h3
                      className={`text-xs font-black uppercase tracking-wider mb-1 ${
                        isSelected ? 'text-white' : 'text-neutral-300'
                      }`}
                    >
                      {m.name}
                    </h3>

                    <p className="text-[10px] text-neutral-400 line-clamp-2 leading-relaxed">
                      {m.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[10px] text-neutral-500">
                    <span>{m.targetLength}</span>
                    <span className="text-amber-400 font-semibold">{m.badge}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Deploy Action Button */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={onStartGame}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 active:scale-95 text-white font-black text-sm uppercase tracking-[0.2em] rounded-md shadow-[0_0_25px_rgba(239,68,68,0.5)] flex items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>DEPLOY OPERATIVE [ENTER]</span>
          </button>

          <div className="text-xs text-neutral-500">
            Press <span className="text-neutral-300 font-bold">[SPACE]</span> or Click Deploy to
            review mission briefing & select threat level.
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-neutral-500 border-t border-neutral-800/80 pt-3">
        <div className="flex items-center gap-2">
          <Crosshair className="w-3.5 h-3.5 text-red-500" />
          <span>V3.0 HIGH PERFORMANCE ENGINE // ZERO RUNTIME ALLOCATIONS</span>
        </div>
        <div>OPTIMIZED FOR 60 FPS DESKTOP HARDWARE</div>
      </div>
    </div>
  );
};
