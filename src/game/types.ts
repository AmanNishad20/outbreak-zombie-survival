/**
 * Tactical 3D FPS Zombie Survival - Types & Configs
 */

export type WeaponId =
  | 'glock19'
  | 'vector'
  | 'spas12'
  | 'm4a1'
  | 'ak47'
  | 'awm'
  | 'm249'
  | 'plasma_arc';

export type OpticType = 'iron' | 'red_dot' | 'holo' | 'acog_4x' | 'thermal';
export type MuzzleType = 'standard' | 'suppressor' | 'compensator' | 'heavy_barrel';
export type MagType = 'standard_mag' | 'drum_mag' | 'fast_mag';
export type UnderbarrelType = 'none' | 'foregrip' | 'angled_grip' | 'laser_pointer';
export type CamoType = 'matte_black' | 'desert_camo' | 'woodland_digital' | 'carbon_fiber' | 'obsidian_gold';

export interface WeaponAttachments {
  optic: OpticType;
  muzzle: MuzzleType;
  magazine: MagType;
  underbarrel: UnderbarrelType;
  camo: CamoType;
}

export interface WeaponBaseStats {
  id: WeaponId;
  name: string;
  category: 'Pistol' | 'SMG' | 'Shotgun' | 'Assault Rifle' | 'Burst Rifle' | 'Sniper Rifle' | 'LMG' | 'Prototype Energy';
  description: string;
  unlockLevel: number;
  baseDamage: number;
  headshotMultiplier: number;
  fireRateRPM: number;
  muzzleVelocity: number; // m/s
  effectiveRange: number; // meters
  magCapacity: number;
  reserveAmmoMax: number;
  reloadTime: number; // seconds
  adsTime: number; // seconds
  adsZoomFov: number; // Target FOV in ADS
  hipfireSpread: number;
  adsSpread: number;
  recoilVertical: number;
  recoilHorizontal: number;
  recoilRecovery: number;
  isAutomatic: boolean;
  pelletCount?: number; // for shotgun
  isEnergy?: boolean;
}

export type WeaponUpgradeCategory = 'damage' | 'fireRate' | 'magSize' | 'reloadSpeed' | 'recoil' | 'accuracy';
export type EquipmentUpgradeCategory = 'armor' | 'health' | 'stamina' | 'grenades' | 'medkits' | 'flashlight';

export interface WeaponRuntimeStats extends WeaponBaseStats {
  currentMag: number;
  reserveAmmo: number;
  isReloading: boolean;
  reloadProgress: number;
  attachments: WeaponAttachments;
}

export type ZombieType = 'walker' | 'runner' | 'brute' | 'crawler' | 'overlord';

export interface ZombieInstance {
  id: string;
  poolIndex: number;
  type: ZombieType;
  health: number;
  maxHealth: number;
  speed: number;
  damage: number;
  attackRange: number;
  attackCooldown: number;
  timeSinceLastAttack: number;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  rotationY: number;
  state: 'idle' | 'chase' | 'attack' | 'stagger' | 'dead';
  stateTimer: number;
  meshGroup: any;
  targetOffset: { x: number; z: number };
  distanceToPlayer?: number;
  lastAiUpdateFrame?: number;
  active: boolean;
  isBoss?: boolean;
}

export interface BulletProjectile {
  id: number;
  position: { x: number; y: number; z: number };
  previousPosition: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  damage: number;
  headshotMultiplier: number;
  rangeTraveled: number;
  maxRange: number;
  gravity: number;
  alive: boolean;
  mesh: any;
  isPellet?: boolean;
  isEnergy?: boolean;
}

export interface GrenadeProjectile {
  id: string;
  position: { x: number; y: number; z: number };
  velocity: { x: number; y: number; z: number };
  mesh: any;
  timer: number;
  maxTimer: number;
  damage: number;
  radius: number;
  alive: boolean;
}

export interface ZombieDrop {
  id: string;
  type: 'ammo' | 'health' | 'coins';
  value: number;
  position: { x: number; y: number; z: number };
  mesh: any;
  life?: number;
  maxLife?: number;
  lifeTime?: number;
  maxLifeTime?: number;
  alive?: boolean;
}

export interface LootCrate {
  id: string;
  position: { x: number; y: number; z: number };
  type: 'ammo' | 'medical' | 'weapon_case' | 'attachment' | 'keycard';
  opened: boolean;
  label: string;
  mesh: any;
}

export interface KillfeedEntry {
  id: string;
  text: string;
  isHeadshot: boolean;
  weaponName: string;
  time: number;
}

export type GameMode = 'extraction' | 'outpost_defense' | 'night_stalker' | 'cqb_blitz' | 'endless';
export type GameDifficulty = 'easy' | 'normal' | 'hard' | 'nightmare';
export type GraphicsQuality = 'low' | 'medium' | 'high' | 'auto';

export interface GameModeInfo {
  id: GameMode;
  name: string;
  tagline: string;
  badge: string;
  description: string;
  objective: string;
  targetLength: string;
  requiredLevel: number;
  difficultyRating: 'Standard' | 'Hardcore' | 'Nightmare' | 'Intense' | 'Endless';
  difficulty?: string;
  length?: string;
  rewards?: string;
}

export interface PlayerStats {
  health: number;
  maxHealth: number;
  armor: number;
  maxArmor: number;
  stamina: number;
  maxStamina: number;
  isSprinting: boolean;
  isCrouching: boolean;
  isAiming: boolean;
  isGrounded: boolean;
  kills: number;
  headshots: number;
  score: number;
  wave: number;
  medkits: number;
  armorPlates: number;
  grenades: number;
  maxGrenades: number;
  flashlightOn: boolean;
  thermalOn?: boolean;
  thermalBattery?: number;
  mode: GameMode;
  difficulty?: GameDifficulty;
  defensePoints: number;
  elapsedTime: number;
  totalShots?: number;
  shotsHit?: number;
  keycardFound?: boolean;
  radioActivated?: boolean;
  generatorHealth?: number;
  maxGeneratorHealth?: number;
  barricadeHealth?: number;
  maxBarricadeHealth?: number;
  dataDrivesCollected?: number;
  totalDataDrives?: number;
  alarmLevel?: number;
  comboMultiplier?: number;
  comboTimer?: number;
  livesRemaining?: number;
  activeModifier?: string | null;
}

export type GameState =
  | 'title'
  | 'briefing'
  | 'playing'
  | 'gunsmith'
  | 'settings'
  | 'missions'
  | 'leaderboard'
  | 'paused'
  | 'game_over'
  | 'victory';

export interface KeybindsConfig {
  moveForward: string;
  moveBackward: string;
  moveLeft: string;
  moveRight: string;
  sprint: string;
  crouch: string;
  jump: string;
  reload: string;
  grenade: string;
  knife: string;
  flashlight: string;
  thermal: string;
  interact: string;
  medkit: string;
  armor: string;
}

export interface GameSettings {
  graphicsQuality: GraphicsQuality;
  fpsCap: any;
  mouseSensitivity: number;
  sensitivity?: number;
  adsSensitivityMultiplier: number;
  invertY: boolean;
  fov: number;
  brightness: number;
  holdToAds: boolean;
  autoSprint: boolean;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  hitmarkerVolume: number;
  showFps?: boolean;
  showFpsCounter?: boolean;
  screenShake?: boolean;
  motionBlur?: boolean;
  bloodEffects?: boolean;
  showCompass?: boolean;
  showMinimap?: boolean;
  damageIndicator?: boolean;
  crosshairStyle?: 'tactical' | 'dot' | 'cross' | 'circle';
  crosshairColor?: 'white' | 'green' | 'amber' | 'cyan' | 'red';
  keybinds: KeybindsConfig;
}

export interface DailyMission {
  id: string;
  title?: string;
  description: string;
  target: number;
  current?: number;
  progress?: number;
  completed?: boolean;
  claimed: boolean;
  rewardCoins: number;
  rewardXp?: number;
  type?: 'kills' | 'headshots' | 'waves' | 'grenades' | 'extraction' | 'cqb_score';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  target?: number;
  progress?: number;
  unlocked?: boolean;
  rewardCoins: number;
  rewardXp?: number;
  icon?: string;
  completed?: boolean;
  claimed?: boolean;
}

export interface EndlessRecord {
  id: string;
  date: string;
  wave: number;
  kills: number;
  headshots: number;
  score: number;
}

export interface CareerStats {
  totalKills: number;
  totalHeadshots: number;
  gamesPlayed: number;
  extractions: number;
  highestWave: number;
  highScore: number;
  totalTimePlayed?: number;
}

export interface ProgressionState {
  version: number;
  level: number;
  xp: number;
  coins: number;
  currentLevelXp?: number;
  xpToNextLevel?: number;
  unlockedWeapons?: WeaponId[];
  weaponUnlocks: Record<WeaponId, boolean>;
  weaponUpgrades: Record<WeaponId, any>;
  equipmentUpgrades: Record<EquipmentUpgradeCategory, number>;
  equippedAttachments: Record<WeaponId, WeaponAttachments>;
  dailyBonusDate: string | null;
  dailyMissions: DailyMission[];
  achievements: any;
  highScores: Record<GameMode, number>;
  bestTimes: Record<GameMode, number>;
  modeStars: Record<GameMode, number>;
  endlessLeaderboard: EndlessRecord[];
  stats: CareerStats;
}

export interface MatchSummary {
  result?: 'victory' | 'defeat' | 'time_up';
  victory?: boolean;
  reason?: 'victory' | 'defeat' | 'timeout';
  mode: GameMode;
  difficulty?: GameDifficulty;
  kills: number;
  headshots: number;
  accuracy: number;
  timeSeconds?: number;
  timeElapsed?: number;
  xpGained?: number;
  xpEarned: number;
  coinsGained?: number;
  coinsEarned: number;
  stars: number;
  score?: number;
  rank?: 'C' | 'B' | 'A' | 'S';
  newRecord?: boolean;
}

export interface PerformanceMetrics {
  fps: number;
  frameTimeMs: number;
  zombieCount: number;
  activeBullets: number;
  drawCalls?: number;
  activeQuality?: 'low' | 'medium' | 'high';
}

export const DEFAULT_KEYBINDS: KeybindsConfig = {
  moveForward: 'KeyW',
  moveBackward: 'KeyS',
  moveLeft: 'KeyA',
  moveRight: 'KeyD',
  sprint: 'ShiftLeft',
  crouch: 'KeyC',
  jump: 'Space',
  reload: 'KeyR',
  grenade: 'KeyG',
  knife: 'KeyV',
  flashlight: 'KeyF',
  thermal: 'KeyT',
  interact: 'KeyE',
  medkit: 'KeyH',
  armor: 'KeyJ',
};

export const DEFAULT_SETTINGS: GameSettings = {
  graphicsQuality: 'auto',
  fpsCap: 60,
  mouseSensitivity: 1.0,
  adsSensitivityMultiplier: 0.72,
  invertY: false,
  fov: 75,
  brightness: 1.15,
  holdToAds: true,
  autoSprint: false,
  masterVolume: 0.8,
  sfxVolume: 0.85,
  musicVolume: 0.7,
  hitmarkerVolume: 0.85,
  showFps: true,
  screenShake: true,
  motionBlur: false,
  crosshairStyle: 'tactical',
  crosshairColor: 'white',
  keybinds: DEFAULT_KEYBINDS,
};

export const GAME_MODES: Record<GameMode, GameModeInfo> = {
  extraction: {
    id: 'extraction',
    name: 'Open-World Extraction',
    tagline: 'Scavenge, Signal, Evacuate',
    badge: 'MISSION CAMPAIGN',
    description: 'Mission-based tactical infiltration. Scavenge a military keycard from Outpost Echo, activate the signal beacon at the Radio Tower, and hold the helipad for 45s until the rescue chopper lands.',
    objective: 'Scavenge keycard, reboot Radio Tower beacon, survive helipad horde and board the helicopter.',
    targetLength: '10–15 min',
    requiredLevel: 1,
    difficultyRating: 'Standard',
  },
  outpost_defense: {
    id: 'outpost_defense',
    name: 'Outpost Echo Lockdown',
    tagline: '10-Wave Fortified Defense',
    badge: 'FORTRESS SIEGE',
    description: 'Fixed 10-wave horde siege at Outpost Echo. Defend fortified sandbags and the central generator core from relentless assaults. Face a Brute Boss on Wave 5 and the Mega Overlord on Wave 10.',
    objective: 'Survive all 10 waves and protect the central power generator. 20s prep phase between waves.',
    targetLength: '12–15 min',
    requiredLevel: 3,
    difficultyRating: 'Nightmare',
  },
  night_stalker: {
    id: 'night_stalker',
    name: 'Night Infiltration',
    tagline: 'Stealth, Data Drives, Extraction',
    badge: 'MIDNIGHT SPEC-OPS',
    description: 'Covert midnight sabotage. Infiltrate the infected fuel depot, collect 3 encrypted data drives, and escape without tripping the acoustic alarm sirens. Use tactical thermal vision and suppressors.',
    objective: 'Collect 3 data drives and reach extraction. Keep noise/alarm level under 100%.',
    targetLength: '8–12 min',
    requiredLevel: 5,
    difficultyRating: 'Hardcore',
  },
  cqb_blitz: {
    id: 'cqb_blitz',
    name: 'Quarantine CQB Blitz',
    tagline: 'Timed Score Attack & Combos',
    badge: 'FAST-PACED SCORE',
    description: 'Adrenaline-fueled score attack in the quarantined bio-tents. Chain kills to build a 5x combo multiplier. Every kill adds extra seconds to the 4-minute timer. Reach target score for S-Rank victory.',
    objective: 'Reach target score before time expires. Chain kills within 3s to maintain max combo.',
    targetLength: '4 min',
    requiredLevel: 8,
    difficultyRating: 'Intense',
  },
  endless: {
    id: 'endless',
    name: 'Endless Survival Horde',
    tagline: 'Infinite Waves & Local Records',
    badge: 'ENDLESS',
    description: 'The ultimate survival test. Infinite escalating waves with bosses every 5 waves and random modifiers every 3 waves (Fast Runners, Night Fog, Explosive Zombies). Start with a pistol and fight for the top leaderboard score.',
    objective: 'Survive as many waves as possible. One life only. Cash out 50% earned coins via pause menu.',
    targetLength: 'Infinite',
    requiredLevel: 10,
    difficultyRating: 'Endless',
  },
};
