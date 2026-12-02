import React, { useEffect, useState } from 'react';
import {
  PlayerStats,
  WeaponRuntimeStats,
  KillfeedEntry,
  WeaponId,
  GameSettings,
  PerformanceMetrics,
  GAME_MODES,
} from '../game/types';
import {
  Shield,
  Heart,
  Zap,
  Crosshair,
  Radio,
  Flashlight,
  Wrench,
  Sliders,
  Bomb,
  Activity,
  Compass,
  AlertTriangle,
  Flame,
  Battery,
  Eye,
} from 'lucide-react';

interface GameHUDProps {
  playerStats: PlayerStats;
  weaponStats: WeaponRuntimeStats;
  settings: GameSettings;
  performanceMetrics?: PerformanceMetrics;
  hitmarker: { isHeadshot: boolean; isKill?: boolean; timestamp: number } | null;
  damageDirection: { x: number; z: number; timestamp: number } | null;
  interactPrompt: string | null;
  killfeed: KillfeedEntry[];
  extractionTimer: number | null;
  playerPos: { x: number; z: number };
  activeWeaponIndex: number;
  equippedWeapons: WeaponId[];
  onSwitchWeapon: (idx: number) => void;
  onOpenGunsmith: () => void;
  onOpenSettings: () => void;
  generatorHp?: { current: number; max: number } | null;
  alarmLevel?: number;
  comboData?: { count: number; multiplier: number; timer: number } | null;
  dataDrives?: { collected: number; total: number } | null;
  thermalActive?: boolean;
  waveModifier?: string | null;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  playerStats,
  weaponStats,
  settings,
  performanceMetrics,
  hitmarker,
  damageDirection,
  interactPrompt,
  killfeed,
  extractionTimer,
  playerPos,
  activeWeaponIndex,
  equippedWeapons,
  onSwitchWeapon,
  onOpenGunsmith,
  onOpenSettings,
  generatorHp,
  alarmLevel = 0,
  comboData,
  dataDrives,
  thermalActive = false,
  waveModifier,
}) => {
  const [showHitmarker, setShowHitmarker] = useState(false);
  const [showDamageFlash, setShowDamageFlash] = useState(false);

  useEffect(() => {
    if (!hitmarker) return;
    setShowHitmarker(true);
    const timer = setTimeout(() => setShowHitmarker(false), 240);
    return () => clearTimeout(timer);
  }, [hitmarker]);

  useEffect(() => {
    if (!damageDirection) return;
    setShowDamageFlash(true);
    const timer = setTimeout(() => setShowDamageFlash(false), 380);
    return () => clearTimeout(timer);
  }, [damageDirection]);

  const modeInfo = GAME_MODES[playerStats.mode];

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-10 overflow-hidden font-mono">
      {/* 1. Low Health Blood Vignette & Damage Flash */}
      {playerStats.health < 35 && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(220,38,38,0.5)_100%)] animate-pulse" />
      )}
      {showDamageFlash && (
        <div className="absolute inset-0 pointer-events-none bg-red-600/25 transition-opacity" />
      )}

      {/* Thermal Vision Overlay */}
      {thermalActive && (
        <div className="absolute inset-0 pointer-events-none bg-emerald-950/20 mix-blend-color-dodge">
          <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:100%_4px]" />
          <div className="absolute top-4 right-1/2 translate-x-1/2 px-3 py-1 bg-emerald-950/80 border border-emerald-500 text-emerald-400 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Eye className="w-4 h-4 animate-pulse" />
            <span>THERMAL OPTICS ACTIVE [T]</span>
          </div>
        </div>
      )}

      {/* 2. Top-Left: Mode & Diagnostics */}
      <div className="absolute top-4 left-6 flex flex-col gap-1.5 pointer-events-auto">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-bold tracking-widest uppercase">
            {modeInfo.badge}
          </span>
          <span className="text-xs text-neutral-200 font-bold uppercase tracking-wider">
            {modeInfo.name}
          </span>
        </div>

        {/* Endless Modifier */}
        {waveModifier && (
          <div className="px-2 py-1 bg-amber-950/80 border border-amber-500/50 text-amber-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-500" />
            <span>MODIFIER: {waveModifier}</span>
          </div>
        )}

        {/* FPS Diagnostics */}
        {settings.showFpsCounter && performanceMetrics && (
          <div className="flex items-center gap-2 px-2.5 py-1 bg-neutral-950/85 border border-neutral-800 text-[10px] text-neutral-400 rounded-xs">
            <Activity className="w-3 h-3 text-emerald-400" />
            <span className="text-white font-bold tabular-nums">{performanceMetrics.fps} FPS</span>
            <span className="text-neutral-600">·</span>
            <span className="tabular-nums">{performanceMetrics.frameTimeMs}ms</span>
            <span className="text-neutral-600">·</span>
            <span className="text-red-400 tabular-nums font-semibold">
              {performanceMetrics.zombieCount} Hostiles
            </span>
          </div>
        )}
      </div>

      {/* 3. Top Center: Objective Banner / Generator HP / Alarm / Timer */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 max-w-md w-full px-4">
        {/* Outpost Generator Core HP */}
        {playerStats.mode === 'outpost_defense' && generatorHp && (
          <div className="w-full bg-neutral-950/90 border border-neutral-800 p-2.5 rounded-md shadow-xl">
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-sky-400 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" />
                <span>GENERATOR CORE INTEGRITY</span>
              </span>
              <span className="text-white">
                {Math.round(generatorHp.current)}/{generatorHp.max}
              </span>
            </div>
            <div className="h-2 bg-neutral-900 rounded-xs overflow-hidden">
              <div
                className={`h-full transition-all ${
                  generatorHp.current > 400
                    ? 'bg-sky-500'
                    : generatorHp.current > 200
                    ? 'bg-amber-500'
                    : 'bg-red-500 animate-pulse'
                }`}
                style={{ width: `${Math.max(0, (generatorHp.current / generatorHp.max) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Night Stealth Alarm Meter */}
        {playerStats.mode === 'night_stalker' && (
          <div className="w-full bg-neutral-950/90 border border-neutral-800 p-2.5 rounded-md shadow-xl">
            <div className="flex justify-between text-[11px] font-bold mb-1">
              <span className="text-red-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>FACILITY ALARM THREAT</span>
              </span>
              <span className="text-white font-bold">{Math.round(alarmLevel)}%</span>
            </div>
            <div className="h-2 bg-neutral-900 rounded-xs overflow-hidden">
              <div
                className={`h-full transition-all ${
                  alarmLevel < 40
                    ? 'bg-emerald-500'
                    : alarmLevel < 75
                    ? 'bg-amber-500'
                    : 'bg-red-600 animate-pulse'
                }`}
                style={{ width: `${Math.min(100, alarmLevel)}%` }}
              />
            </div>
            {dataDrives && (
              <div className="text-[10px] text-neutral-400 mt-1.5 flex justify-between">
                <span>Data Drives Recovered:</span>
                <span className="text-amber-400 font-bold">
                  {dataDrives.collected}/{dataDrives.total}
                </span>
              </div>
            )}
          </div>
        )}

        {/* CQB Combo Multiplier */}
        {playerStats.mode === 'cqb_blitz' && comboData && comboData.count > 0 && (
          <div className="px-4 py-1.5 bg-red-950/90 border border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] flex items-center gap-2 rounded-md animate-bounce">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-black text-amber-400">
              {comboData.multiplier.toFixed(1)}x COMBO
            </span>
            <span className="text-[10px] text-neutral-400 font-bold">
              ({comboData.count} STREAK)
            </span>
          </div>
        )}

        {/* Extraction Countdown Timer */}
        {extractionTimer !== null && (
          <div className="px-6 py-2 bg-red-950/90 border border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)] flex items-center gap-3 rounded-md">
            <Radio className="w-5 h-5 text-red-400 animate-pulse" />
            <div className="flex flex-col items-center">
              <span className="text-xs text-red-300 font-bold tracking-widest uppercase">
                {playerStats.mode === 'cqb_blitz'
                  ? 'TIME REMAINING'
                  : 'EVAC CHOPPER INBOUND · DEFEND HELIPAD'}
              </span>
              <span className="text-2xl font-black text-white tabular-nums tracking-widest">
                {extractionTimer}s
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Crosshair & Hitmarker Center */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {/* Hitmarker X */}
        {showHitmarker && hitmarker && (
          <div className="relative w-8 h-8 pointer-events-none animate-in fade-in zoom-in-75 duration-75">
            <div
              className={`absolute top-0 left-0 w-3 h-0.5 rotate-45 origin-top-left ${
                hitmarker.isKill
                  ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                  : hitmarker.isHeadshot
                  ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                  : 'bg-white'
              }`}
            />
            <div
              className={`absolute top-0 right-0 w-3 h-0.5 -rotate-45 origin-top-right ${
                hitmarker.isKill
                  ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                  : hitmarker.isHeadshot
                  ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                  : 'bg-white'
              }`}
            />
            <div
              className={`absolute bottom-0 left-0 w-3 h-0.5 -rotate-45 origin-bottom-left ${
                hitmarker.isKill
                  ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                  : hitmarker.isHeadshot
                  ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                  : 'bg-white'
              }`}
            />
            <div
              className={`absolute bottom-0 right-0 w-3 h-0.5 rotate-45 origin-bottom-right ${
                hitmarker.isKill
                  ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]'
                  : hitmarker.isHeadshot
                  ? 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                  : 'bg-white'
              }`}
            />
          </div>
        )}

        {/* Tactical Crosshair Dot */}
        {!playerStats.isAiming && (
          <div className="w-1.5 h-1.5 rounded-full bg-white/90 shadow-[0_0_4px_rgba(255,255,255,0.8)] pointer-events-none" />
        )}
      </div>

      {/* 5. Center Interaction Prompt */}
      {interactPrompt && (
        <div className="absolute top-[62%] left-1/2 -translate-x-1/2 px-4 py-2 bg-neutral-950/90 border border-neutral-700 text-amber-400 text-xs font-bold uppercase tracking-wider rounded-md shadow-2xl flex items-center gap-2">
          <span>{interactPrompt}</span>
        </div>
      )}

      {/* 6. Top-Right: Killfeed */}
      <div className="absolute top-4 right-6 flex flex-col items-end gap-1.5 max-w-xs pointer-events-none">
        {killfeed.slice(-4).map((kf) => (
          <div
            key={kf.id}
            className={`px-3 py-1 rounded-xs border text-[11px] font-bold uppercase tracking-wide backdrop-blur-md flex items-center gap-1.5 animate-in slide-in-from-right-4 duration-150 ${
              kf.isHeadshot
                ? 'bg-red-950/80 border-red-500/60 text-red-300'
                : 'bg-neutral-950/80 border-neutral-800 text-neutral-300'
            }`}
          >
            <span className="text-white">{kf.text}</span>
          </div>
        ))}
      </div>

      {/* 7. Bottom-Left: Vital Meters (Health, Armor, Stamina, Medkits) */}
      <div className="absolute bottom-6 left-6 flex flex-col gap-2 max-w-xs w-full pointer-events-auto">
        {/* Health Bar */}
        <div className="bg-neutral-950/85 border border-neutral-800 p-2.5 rounded-md backdrop-blur-md">
          <div className="flex justify-between items-center text-xs font-bold mb-1">
            <span className="flex items-center gap-1.5 text-red-500">
              <Heart className="w-3.5 h-3.5 fill-red-500" />
              <span>VITALITY</span>
            </span>
            <span className="text-white tabular-nums">
              {Math.max(0, Math.round(playerStats.health))}/{playerStats.maxHealth}
            </span>
          </div>
          <div className="h-2.5 bg-neutral-900 rounded-xs overflow-hidden">
            <div
              className="h-full bg-red-600 transition-all duration-150"
              style={{ width: `${Math.max(0, (playerStats.health / playerStats.maxHealth) * 100)}%` }}
            />
          </div>

          {/* Armor Bar */}
          <div className="flex justify-between items-center text-xs font-bold mt-2 mb-1">
            <span className="flex items-center gap-1.5 text-sky-400">
              <Shield className="w-3.5 h-3.5 fill-sky-400" />
              <span>BALLISTIC VEST</span>
            </span>
            <span className="text-white tabular-nums">
              {Math.max(0, Math.round(playerStats.armor))}/{playerStats.maxArmor}
            </span>
          </div>
          <div className="h-2 bg-neutral-900 rounded-xs overflow-hidden">
            <div
              className="h-full bg-sky-500 transition-all duration-150"
              style={{ width: `${Math.max(0, (playerStats.armor / playerStats.maxArmor) * 100)}%` }}
            />
          </div>

          {/* Stamina Bar */}
          <div className="h-1 bg-neutral-900 rounded-xs overflow-hidden mt-2">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${Math.max(0, (playerStats.stamina / playerStats.maxStamina) * 100)}%` }}
            />
          </div>
        </div>

        {/* Consumables Inventory Keys */}
        <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
          <div className="p-1.5 bg-neutral-950/80 border border-neutral-800 rounded-md text-center">
            <div className="text-neutral-500">[H] MED</div>
            <div className="text-white text-xs">{playerStats.medkits}</div>
          </div>
          <div className="p-1.5 bg-neutral-950/80 border border-neutral-800 rounded-md text-center">
            <div className="text-neutral-500">[J] ARMOR</div>
            <div className="text-white text-xs">{playerStats.armorPlates}</div>
          </div>
          <div className="p-1.5 bg-neutral-950/80 border border-neutral-800 rounded-md text-center">
            <div className="text-neutral-500">[G] FRAG</div>
            <div className="text-white text-xs">{playerStats.grenades}</div>
          </div>
          <div className="p-1.5 bg-neutral-950/80 border border-neutral-800 rounded-md text-center">
            <div className="text-neutral-500">[L] LIGHT</div>
            <div className={playerStats.flashlightOn ? 'text-amber-400 text-xs' : 'text-neutral-600 text-xs'}>
              {playerStats.flashlightOn ? 'ON' : 'OFF'}
            </div>
          </div>
        </div>
      </div>

      {/* 8. Bottom-Right: Ammunition, Mag & Weapon Carousel */}
      <div className="absolute bottom-6 right-6 flex flex-col items-end gap-2 pointer-events-auto">
        {/* Active Weapon Ammo */}
        <div className="bg-neutral-950/85 border border-neutral-800 p-3.5 rounded-md backdrop-blur-md flex flex-col items-end min-w-[200px]">
          <div className="text-[11px] font-bold text-red-400 uppercase tracking-wider mb-1">
            {weaponStats.name}
          </div>

          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-4xl font-black tabular-nums ${
                weaponStats.currentMag === 0
                  ? 'text-red-500 animate-pulse'
                  : weaponStats.currentMag < 8
                  ? 'text-amber-400'
                  : 'text-white'
              }`}
            >
              {weaponStats.isReloading ? 'RELOAD' : weaponStats.currentMag}
            </span>
            <span className="text-neutral-500 font-bold text-lg">/</span>
            <span className="text-neutral-400 font-bold text-lg tabular-nums">
              {weaponStats.reserveAmmo}
            </span>
          </div>

          <div className="text-[10px] text-neutral-500 mt-1 uppercase font-semibold">
            {weaponStats.attachments.muzzle !== 'standard' && `[${weaponStats.attachments.muzzle}] `}
            {weaponStats.attachments.optic !== 'iron' && `[${weaponStats.attachments.optic}] `}
          </div>
        </div>

        {/* Weapons Slot Switcher [1 - 5] */}
        <div className="flex gap-1.5">
          {equippedWeapons.map((wId, idx) => (
            <button
              key={wId}
              onClick={() => onSwitchWeapon(idx)}
              className={`px-3 py-1.5 rounded-md border text-xs font-bold uppercase transition-all cursor-pointer ${
                activeWeaponIndex === idx
                  ? 'bg-red-600 border-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                  : 'bg-neutral-950/80 border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <span className="text-[10px] text-neutral-500 mr-1">{idx + 1}:</span>
              <span>{wId.toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
