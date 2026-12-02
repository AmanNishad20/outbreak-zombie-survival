import {
  ProgressionState,
  WeaponId,
  DailyMission,
  Achievement,
  EndlessRecord,
  GameMode,
} from './types';
import { WEAPON_REGISTRY, DEFAULT_ATTACHMENTS } from './weaponsData';

export const SAVE_KEY = 'outbreak_deadzone_v3_save';

export function getXpForNextLevel(currentLevel: number): number {
  if (currentLevel >= 50) return Infinity;
  return Math.floor(120 * Math.pow(1.14, currentLevel - 1));
}

export const INITIAL_DAILY_MISSIONS: DailyMission[] = [
  {
    id: 'm_walkers',
    title: 'Walker Extermination',
    description: 'Eliminate 25 infected walkers across any combat mode.',
    target: 25,
    current: 0,
    completed: false,
    claimed: false,
    rewardCoins: 350,
    rewardXp: 200,
    type: 'kills',
  },
  {
    id: 'm_headshots',
    title: 'Surgical Accuracy',
    description: 'Score 15 headshot eliminations with any firearm.',
    target: 15,
    current: 0,
    completed: false,
    claimed: false,
    rewardCoins: 400,
    rewardXp: 250,
    type: 'headshots',
  },
  {
    id: 'm_defense',
    title: 'Outpost Defender',
    description: 'Survive 5 waves in Outpost Echo Lockdown or Endless mode.',
    target: 5,
    current: 0,
    completed: false,
    claimed: false,
    rewardCoins: 500,
    rewardXp: 300,
    type: 'waves',
  },
];

export const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'first_blood', title: 'First Blood', description: 'Eliminate your first infected hostile.', rewardCoins: 100, rewardXp: 50, icon: 'Skull', completed: false },
  { id: 'headhunter_1', title: 'Headhunter I', description: 'Score 25 headshot eliminations.', rewardCoins: 250, rewardXp: 150, icon: 'Target', completed: false },
  { id: 'headhunter_2', title: 'Headhunter II', description: 'Score 100 headshot eliminations.', rewardCoins: 750, rewardXp: 500, icon: 'Target', completed: false },
  { id: 'survivor_extract', title: 'Extraction Survivor', description: 'Complete an Open-World Evacuation.', rewardCoins: 500, rewardXp: 350, icon: 'Radio', completed: false },
  { id: 'outpost_hero', title: 'Outpost Hero', description: 'Defeat the Wave 10 Overlord in Outpost Lockdown.', rewardCoins: 1000, rewardXp: 800, icon: 'Shield', completed: false },
  { id: 'stealth_ghost', title: 'Ghost In The Night', description: 'Complete Night Infiltration with Alarm under 50%.', rewardCoins: 600, rewardXp: 400, icon: 'Compass', completed: false },
  { id: 'cqb_master', title: 'CQB Blitz Master', description: 'Reach S-Rank in Quarantine CQB Blitz.', rewardCoins: 800, rewardXp: 500, icon: 'Zap', completed: false },
  { id: 'endless_wave_10', title: 'Endless Stand I', description: 'Survive to Wave 10 in Endless Survival.', rewardCoins: 500, rewardXp: 300, icon: 'Award', completed: false },
  { id: 'endless_wave_25', title: 'Endless Stand II', description: 'Survive to Wave 25 in Endless Survival.', rewardCoins: 1500, rewardXp: 1000, icon: 'Award', completed: false },
  { id: 'grenadier', title: 'Demolitions Expert', description: 'Eliminate 10 zombies with Frag Grenades.', rewardCoins: 350, rewardXp: 200, icon: 'Bomb', completed: false },
  { id: 'knife_master', title: 'CQC Specialist', description: 'Execute 5 zombies with Combat Knife melee slashes.', rewardCoins: 400, rewardXp: 250, icon: 'Crosshair', completed: false },
  { id: 'arsenal_full', title: 'Master Gunsmith', description: 'Unlock all 8 weapons and max out an upgrade.', rewardCoins: 2000, rewardXp: 1500, icon: 'Wrench', completed: false },
];

export function getDefaultProgression(): ProgressionState {
  const initialUnlocks: Record<WeaponId, boolean> = {
    glock19: true,
    vector: false,
    spas12: false,
    m4a1: false,
    ak47: false,
    awm: false,
    m249: false,
    plasma_arc: false,
  };

  const initialWeaponUpgrades: Record<WeaponId, any> = {
    glock19: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    vector: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    spas12: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    m4a1: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    ak47: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    awm: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    m249: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
    plasma_arc: { damage: 0, fireRate: 0, magSize: 0, reloadSpeed: 0, recoil: 0, accuracy: 0 },
  };

  return {
    version: 3,
    level: 1,
    xp: 0,
    coins: 500,
    unlockedWeapons: ['glock19'],
    weaponUnlocks: initialUnlocks,
    weaponUpgrades: initialWeaponUpgrades,
    equipmentUpgrades: {
      armor: 0,
      health: 0,
      stamina: 0,
      grenades: 0,
      medkits: 0,
      flashlight: 0,
    },
    equippedAttachments: { ...DEFAULT_ATTACHMENTS },
    dailyBonusDate: null,
    dailyMissions: [...INITIAL_DAILY_MISSIONS],
    achievements: {},
    highScores: {
      extraction: 0,
      outpost_defense: 0,
      night_stalker: 0,
      cqb_blitz: 0,
      endless: 0,
    },
    bestTimes: {
      extraction: 0,
      outpost_defense: 0,
      night_stalker: 0,
      cqb_blitz: 0,
      endless: 0,
    },
    modeStars: {
      extraction: 0,
      outpost_defense: 0,
      night_stalker: 0,
      cqb_blitz: 0,
      endless: 0,
    },
    endlessLeaderboard: [
      { id: 'rec_1', date: '2026-11-01', wave: 18, kills: 142, headshots: 68, score: 28400 },
      { id: 'rec_2', date: '2026-10-28', wave: 14, kills: 98, headshots: 42, score: 18200 },
      { id: 'rec_3', date: '2026-10-25', wave: 10, kills: 64, headshots: 25, score: 11500 },
    ],
    stats: {
      totalKills: 0,
      totalHeadshots: 0,
      gamesPlayed: 0,
      extractions: 0,
      highestWave: 1,
      highScore: 0,
      totalTimePlayed: 0,
    },
  };
}

export function loadProgression(): ProgressionState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return getDefaultProgression();
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return getDefaultProgression();

    const def = getDefaultProgression();
    const merged: ProgressionState = {
      ...def,
      ...data,
      weaponUnlocks: { ...def.weaponUnlocks, ...(data.weaponUnlocks || {}) },
      weaponUpgrades: { ...def.weaponUpgrades, ...(data.weaponUpgrades || {}) },
      equipmentUpgrades: { ...def.equipmentUpgrades, ...(data.equipmentUpgrades || {}) },
      equippedAttachments: { ...def.equippedAttachments, ...(data.equippedAttachments || {}) },
      highScores: { ...def.highScores, ...(data.highScores || {}) },
      bestTimes: { ...def.bestTimes, ...(data.bestTimes || {}) },
      modeStars: { ...def.modeStars, ...(data.modeStars || {}) },
      stats: { ...def.stats, ...(data.stats || {}) },
    };

    Object.keys(WEAPON_REGISTRY).forEach((wId) => {
      const weapon = WEAPON_REGISTRY[wId as WeaponId];
      if (merged.level >= weapon.unlockLevel) {
        merged.weaponUnlocks[wId as WeaponId] = true;
      }
    });

    merged.unlockedWeapons = (Object.keys(merged.weaponUnlocks) as WeaponId[]).filter(
      (id) => merged.weaponUnlocks[id]
    );

    return merged;
  } catch (e) {
    console.error('Failed to parse progression save; recovering default.', e);
    return getDefaultProgression();
  }
}

export function saveProgression(state: ProgressionState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save progression to localStorage.', e);
  }
}

export function resetProgression(): ProgressionState {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {
    // ignore
  }
  return getDefaultProgression();
}

export function addXpAndCoins(
  state: ProgressionState,
  xpEarned: number,
  coinsEarned: number
): { newState: ProgressionState; levelUps: number; unlockedWeapons: WeaponId[] } {
  let { level, xp, coins } = state;
  xp += Math.round(xpEarned);
  coins += Math.round(coinsEarned);

  let levelUps = 0;
  const newlyUnlocked: WeaponId[] = [];

  while (level < 50) {
    const needed = getXpForNextLevel(level);
    if (xp >= needed) {
      xp -= needed;
      level++;
      levelUps++;

      Object.keys(WEAPON_REGISTRY).forEach((wId) => {
        const weapon = WEAPON_REGISTRY[wId as WeaponId];
        if (weapon.unlockLevel === level && !state.weaponUnlocks[wId as WeaponId]) {
          state.weaponUnlocks[wId as WeaponId] = true;
          newlyUnlocked.push(wId as WeaponId);
        }
      });
    } else {
      break;
    }
  }

  const newState: ProgressionState = {
    ...state,
    level,
    xp,
    coins,
    unlockedWeapons: (Object.keys(state.weaponUnlocks) as WeaponId[]).filter(
      (id) => state.weaponUnlocks[id]
    ),
  };

  saveProgression(newState);
  return { newState, levelUps, unlockedWeapons: newlyUnlocked };
}

export const addXPAndCoins = (state: ProgressionState, xp: number, coins: number): ProgressionState => {
  return addXpAndCoins(state, xp, coins).newState;
};

export function canClaimDailyBonus(state: ProgressionState): boolean {
  if (!state.dailyBonusDate) return true;
  const today = new Date().toISOString().split('T')[0];
  return state.dailyBonusDate !== today;
}

export function claimDailyBonus(state: ProgressionState): ProgressionState | null {
  if (!canClaimDailyBonus(state)) return null;
  const today = new Date().toISOString().split('T')[0];
  const newState = {
    ...state,
    coins: state.coins + 500,
    dailyBonusDate: today,
  };
  saveProgression(newState);
  return newState;
}

export function claimDailyMissionReward(state: ProgressionState, missionId: string): ProgressionState {
  const updatedMissions = state.dailyMissions.map((m) => {
    if (m.id === missionId && m.completed && !m.claimed) {
      return { ...m, claimed: true };
    }
    return m;
  });
  const mission = state.dailyMissions.find((m) => m.id === missionId);
  const rewardCoins = mission?.rewardCoins || 0;
  const rewardXp = mission?.rewardXp || 0;
  const withRewards = addXpAndCoins(state, rewardXp, rewardCoins).newState;
  const finalState = {
    ...withRewards,
    dailyMissions: updatedMissions,
  };
  saveProgression(finalState);
  return finalState;
}

export function claimAchievementReward(state: ProgressionState, achId: string): ProgressionState {
  const ach = ACHIEVEMENTS_LIST.find((a) => a.id === achId);
  if (!ach) return state;
  const updatedAchs = { ...state.achievements, [achId]: true };
  const withRewards = addXpAndCoins(state, ach.rewardXp ?? 0, ach.rewardCoins).newState;
  const finalState = {
    ...withRewards,
    achievements: updatedAchs,
  };
  saveProgression(finalState);
  return finalState;
}

export function updateMissionProgress(
  state: ProgressionState,
  stats: { kills?: number; headshots?: number; wave?: number; extraction?: boolean }
): ProgressionState {
  const updatedMissions = state.dailyMissions.map((m) => {
    if (m.claimed) return m;
    let add = 0;
    if (m.type === 'kills' && stats.kills) add = stats.kills;
    if (m.type === 'headshots' && stats.headshots) add = stats.headshots;
    if (m.type === 'waves' && stats.wave) add = stats.wave;
    if (m.type === 'extraction' && stats.extraction) add = 1;
    const current = Math.min(m.target, (m.current ?? 0) + add);
    return {
      ...m,
      current,
      completed: current >= m.target,
    };
  });
  const newState = {
    ...state,
    dailyMissions: updatedMissions,
  };
  saveProgression(newState);
  return newState;
}
