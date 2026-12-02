import React, { useState } from 'react';
import { GameMode, GameDifficulty } from '../game/types';
import { Crosshair, ShieldAlert, Zap, Skull, Play, X, Compass, Clock, Award } from 'lucide-react';

interface MissionBriefingModalProps {
  mode: GameMode;
  playerLevel: number;
  onDeploy: (difficulty: GameDifficulty) => void;
  onClose: () => void;
}

const MODE_DETAILS: Record<
  GameMode,
  {
    title: string;
    codename: string;
    objective: string;
    primaryTasks: string[];
    tips: string[];
    duration: string;
    difficultyLockedAbove?: number;
  }
> = {
  extraction: {
    title: 'Extraction Sandbox',
    codename: 'OPERATION COLD DAWN',
    objective: 'Locate the military keycard, activate the radio beacon tower, and extract via helicopter.',
    primaryTasks: [
      'Scavenge military outpost for the Keycard (Coordinates -45, 20)',
      'Ascend to the Radio Tower Beacon (Coordinates 10, 110)',
      'Trigger extraction sequence and defend helipad for 45 seconds',
      'Board the helicopter before time runs out (2 tactical respawns allowed)',
    ],
    tips: [
      'Night visibility is low; keep your flashlight [L] toggled on in dense forestry.',
      'Loot supply crates for medkits and ammunition before triggering the beacon.',
    ],
    duration: '10-15 Min',
  },
  outpost_defense: {
    title: 'Outpost Echo Lockdown',
    codename: 'FORTRESS SHIELD',
    objective: 'Survive 10 escalating zombie horde waves and protect the central power generator.',
    primaryTasks: [
      'Defend Generator Core at coordinates (0, 0)',
      'Eliminate Wave 5 Brute Boss',
      'Neutralize Wave 10 Mega-Boss Overlord',
      'Utilize 20-second prep phases between waves to rearm and heal',
    ],
    tips: [
      'Zombies prioritize the generator core if you are too far away.',
      'Deploy frag grenades [G] when hordes bunch together around the core barricades.',
    ],
    duration: '12-15 Min',
  },
  night_stalker: {
    title: 'Night Infiltration',
    codename: 'SHADOW PROTOCOL',
    objective: 'Infiltrate the fuel depot, recover 3 sensitive data drives, and extract silently.',
    primaryTasks: [
      'Navigate through dark perimeter without alerting patrols',
      'Download 3 encrypted data drives from storage terminals',
      'Monitor the Alarm Meter: unsuppressed gunfire triggers runner swarms',
      'Toggle Thermal Optics [T] to spot lurking crawler zombies',
    ],
    tips: [
      'Equip a suppressor in the Gunsmith bench to dramatically lower shot noise.',
      'Crouch-walking [C] produces zero sound and keeps the alarm meter cold.',
    ],
    duration: '8-12 Min',
  },
  cqb_blitz: {
    title: 'Quarantine CQB Blitz',
    codename: 'RAPID ELIMINATION',
    objective: 'High-octane score attack survival within an enclosed quarantine perimeter.',
    primaryTasks: [
      '4-minute initial countdown timer',
      'Each zombie kill extends the countdown clock by +3 seconds',
      'Chain rapid kills within 3.5s to build a 5x combo multiplier',
      'Attain S-Rank score by maintaining lethal kill streaks',
    ],
    tips: [
      'Shotgun and SMG high fire-rate weapons excel at maintaining the combo multiplier.',
      'Keep moving constantly to avoid getting cornered by runner swarms.',
    ],
    duration: '4-8 Min',
  },
  endless: {
    title: 'Endless Outbreak',
    codename: 'LAST STAND',
    objective: 'Infinite wave survival against unrelenting zombie hordes with random combat modifiers.',
    primaryTasks: [
      'Survive infinite escalating waves',
      'Random modifier activates every 3 waves (Sprint Frenzy, Thick Fog, Double Damage)',
      'Mega-Boss encounter every 5 waves',
      'Set records on the local survivor leaderboard',
    ],
    tips: [
      'High-tier weapons and extended magazine attachments are essential for late waves.',
      'Eliminated zombies drop ammo and health packs with a 20-second despawn timer.',
    ],
    duration: 'Until Death',
  },
};

export const MissionBriefingModal: React.FC<MissionBriefingModalProps> = ({
  mode,
  playerLevel,
  onDeploy,
  onClose,
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>('normal');
  const details = MODE_DETAILS[mode];

  const difficulties: { id: GameDifficulty; label: string; desc: string; mult: string; minLevel: number }[] = [
    { id: 'easy', label: 'EASY', desc: 'Lower zombie health & damage', mult: '0.75x Coins', minLevel: 1 },
    { id: 'normal', label: 'NORMAL', desc: 'Standard tactical parameters', mult: '1.0x Coins', minLevel: 1 },
    { id: 'hard', label: 'HARD', desc: 'Increased horde speed & damage', mult: '1.5x Coins', minLevel: 5 },
    { id: 'nightmare', label: 'NIGHTMARE', desc: 'Lethal runners & brute swarms', mult: '2.5x Coins', minLevel: 15 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none font-mono">
      <div className="relative w-full max-w-2xl bg-[#0b0e14] border border-neutral-700/80 rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-950 border-b border-neutral-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold tracking-[0.25em] text-red-500 uppercase flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5" />
              <span>{details.codename}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide uppercase mt-0.5">
              {details.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-neutral-900 border border-neutral-700/70 text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs text-neutral-300">
          {/* Main Briefing Banner */}
          <div className="p-3.5 bg-neutral-950/80 border-l-2 border-red-500 rounded-r-md">
            <span className="text-neutral-500 font-semibold uppercase tracking-wider block mb-1">
              Primary Directive
            </span>
            <p className="text-sm font-medium text-neutral-200 leading-relaxed">
              {details.objective}
            </p>
          </div>

          {/* Objectives Checklist */}
          <div>
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-amber-500" />
              <span>Tactical Checklist</span>
            </h3>
            <div className="bg-neutral-950/50 border border-neutral-800/80 rounded-md p-3 space-y-2">
              {details.primaryTasks.map((task, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="text-red-500 font-bold shrink-0">0{idx + 1}.</span>
                  <span className="text-neutral-300 leading-normal">{task}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div>
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Skull className="w-3.5 h-3.5 text-red-500" />
              <span>Select Threat Level</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {difficulties.map((diff) => {
                const isLocked = playerLevel < diff.minLevel;
                const isSelected = selectedDifficulty === diff.id;

                return (
                  <button
                    key={diff.id}
                    disabled={isLocked}
                    onClick={() => setSelectedDifficulty(diff.id)}
                    className={`p-2.5 rounded-md border text-left transition-all cursor-pointer relative ${
                      isLocked
                        ? 'opacity-40 bg-neutral-950 border-neutral-800 cursor-not-allowed'
                        : isSelected
                        ? 'bg-red-950/40 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-[11px] mb-1">
                      <span className={isSelected ? 'text-red-400' : 'text-neutral-300'}>
                        {diff.label}
                      </span>
                      <span className="text-[10px] text-amber-400">{diff.mult}</span>
                    </div>
                    <div className="text-[10px] text-neutral-500 leading-tight">
                      {isLocked ? `Unlocks at Lv.${diff.minLevel}` : diff.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Stats & Tips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-neutral-950/60 border border-neutral-800 rounded-md flex items-center gap-3">
              <Clock className="w-5 h-5 text-neutral-500" />
              <div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">Target Duration</div>
                <div className="text-xs font-bold text-neutral-200">{details.duration}</div>
              </div>
            </div>
            <div className="p-3 bg-neutral-950/60 border border-neutral-800 rounded-md flex items-center gap-3">
              <Award className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-[10px] text-neutral-500 uppercase tracking-wider">Mission Rewards</div>
                <div className="text-xs font-bold text-neutral-200">XP & Coins Scaled to Rating</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-md border border-neutral-700 text-neutral-400 hover:text-white hover:border-neutral-600 transition-colors text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => onDeploy(selectedDifficulty)}
            className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 active:scale-95 text-white font-bold text-xs uppercase tracking-widest rounded-md shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-center gap-2 cursor-pointer transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>DEPLOY OPERATIVE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
