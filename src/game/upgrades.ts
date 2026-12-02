import {
  WeaponId,
  WeaponUpgradeCategory,
  EquipmentUpgradeCategory,
  ProgressionState,
} from './types';
import { WEAPON_REGISTRY, calculateModifiedStats } from './weaponsData';

export const WEAPON_UPGRADE_COSTS = [200, 450, 800, 1400, 2200];
export const EQUIPMENT_UPGRADE_COSTS = [250, 550, 950, 1600, 2500];

export const CONSUMABLE_PRICES = {
  ammo: 100,
  medkit: 150,
  grenade: 120,
  armor: 150,
};

export const UPGRADE_METADATA: Record<
  WeaponUpgradeCategory,
  { label: string; desc: string; statKey: string; suffix: string }
> = {
  damage: {
    label: 'Stopping Power',
    desc: '+12% Base bullet damage and armor penetration',
    statKey: 'baseDamage',
    suffix: 'DMG',
  },
  fireRate: {
    label: 'Cyclic Action',
    desc: '+8% Cyclic rounds-per-minute fire rate',
    statKey: 'fireRateRPM',
    suffix: 'RPM',
  },
  magSize: {
    label: 'Magazine Well',
    desc: '+15% Cartridge capacity per reload',
    statKey: 'magCapacity',
    suffix: 'RDS',
  },
  reloadSpeed: {
    label: 'Quick Mag Release',
    desc: '-8% Mechanical reload duration',
    statKey: 'reloadTime',
    suffix: 's',
  },
  recoil: {
    label: 'Recoil Buffer',
    desc: '-12% Vertical kick & +15% recovery centering',
    statKey: 'recoilVertical',
    suffix: '',
  },
  accuracy: {
    label: 'Match-Grade Barrel',
    desc: '-15% Hipfire spread & -20% ADS dispersion',
    statKey: 'adsSpread',
    suffix: '',
  },
};

export const EQUIPMENT_METADATA: Record<
  EquipmentUpgradeCategory,
  { label: string; desc: string; icon: string }
> = {
  armor: {
    label: 'Ballistic Kevlar Vest',
    desc: 'Reduces incoming infected melee & shockwave damage by 8% per level (up to 40%).',
    icon: 'Shield',
  },
  health: {
    label: 'Combat Conditioning',
    desc: 'Increases maximum operator vitality by +15 HP per level (up to 175 HP).',
    icon: 'Heart',
  },
  stamina: {
    label: 'Cardio Endurance',
    desc: 'Increases sprinting duration by +20% and accelerates stamina recovery.',
    icon: 'Zap',
  },
  grenades: {
    label: 'Ordnance Rigging',
    desc: 'Increases grenade pouch carry capacity (+1) and boosts blast radius by 25%.',
    icon: 'Bomb',
  },
  medkits: {
    label: 'Field Medic Satchel',
    desc: 'Expands medkit capacity up to 5 and enhances healing output by +20 HP.',
    icon: 'Crosshair',
  },
  flashlight: {
    label: 'Tactical High-Lumen Light',
    desc: 'Widens beam illumination cone and extends spotlight range by +25%.',
    icon: 'Flashlight',
  },
};

export function canPurchaseWeaponUpgrade(
  state: ProgressionState,
  weaponId: WeaponId,
  cat: WeaponUpgradeCategory
): { canBuy: boolean; cost: number; currentLevel: number; reason?: string } {
  const currentLevel = state.weaponUpgrades[weaponId]?.[cat] || 0;
  if (currentLevel >= 5) {
    return { canBuy: false, cost: 0, currentLevel, reason: 'MAX LEVEL' };
  }
  const cost = WEAPON_UPGRADE_COSTS[currentLevel];
  if (state.coins < cost) {
    return { canBuy: false, cost, currentLevel, reason: 'NOT ENOUGH COINS' };
  }
  return { canBuy: true, cost, currentLevel };
}

export function purchaseWeaponUpgrade(
  state: ProgressionState,
  weaponId: WeaponId,
  cat: WeaponUpgradeCategory
): ProgressionState | null {
  const check = canPurchaseWeaponUpgrade(state, weaponId, cat);
  if (!check.canBuy) return null;

  const currentLevel = check.currentLevel;
  const newUpgrades = {
    ...state.weaponUpgrades,
    [weaponId]: {
      ...state.weaponUpgrades[weaponId],
      [cat]: currentLevel + 1,
    },
  };

  return {
    ...state,
    coins: state.coins - check.cost,
    weaponUpgrades: newUpgrades,
  };
}

export function canPurchaseEquipmentUpgrade(
  state: ProgressionState,
  cat: EquipmentUpgradeCategory
): { canBuy: boolean; cost: number; currentLevel: number; reason?: string } {
  const currentLevel = state.equipmentUpgrades[cat] || 0;
  if (currentLevel >= 5) {
    return { canBuy: false, cost: 0, currentLevel, reason: 'MAX LEVEL' };
  }
  const cost = EQUIPMENT_UPGRADE_COSTS[currentLevel];
  if (state.coins < cost) {
    return { canBuy: false, cost, currentLevel, reason: 'NOT ENOUGH COINS' };
  }
  return { canBuy: true, cost, currentLevel };
}

export function purchaseEquipmentUpgrade(
  state: ProgressionState,
  cat: EquipmentUpgradeCategory
): ProgressionState | null {
  const check = canPurchaseEquipmentUpgrade(state, cat);
  if (!check.canBuy) return null;

  const currentLevel = check.currentLevel;
  const newUpgrades = {
    ...state.equipmentUpgrades,
    [cat]: currentLevel + 1,
  };

  return {
    ...state,
    coins: state.coins - check.cost,
    equipmentUpgrades: newUpgrades,
  };
}

export function purchaseConsumable(
  state: ProgressionState,
  item: 'ammo' | 'medkit' | 'grenade' | 'armor'
): ProgressionState | null {
  const cost = CONSUMABLE_PRICES[item];
  if (!cost || state.coins < cost) return null;

  return {
    ...state,
    coins: state.coins - cost,
  };
}
