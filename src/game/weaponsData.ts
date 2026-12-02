import { WeaponBaseStats, WeaponId, WeaponAttachments, WeaponUpgradeCategory } from './types';

export const WEAPON_REGISTRY: Record<WeaponId, WeaponBaseStats> = {
  glock19: {
    id: 'glock19',
    name: 'G19 Combat 9mm',
    category: 'Pistol',
    description: 'Reliable sidearm with snappy draw time, low recoil, and quick reload speed. Standard issue backup.',
    unlockLevel: 1,
    baseDamage: 32,
    headshotMultiplier: 2.4,
    fireRateRPM: 420,
    muzzleVelocity: 480, // m/s
    effectiveRange: 55,
    magCapacity: 17,
    reserveAmmoMax: 120,
    reloadTime: 1.4,
    adsTime: 0.14,
    adsZoomFov: 62,
    hipfireSpread: 0.038,
    adsSpread: 0.003,
    recoilVertical: 0.015,
    recoilHorizontal: 0.005,
    recoilRecovery: 12.0,
    isAutomatic: false,
  },
  vector: {
    id: 'vector',
    name: 'KRISS Vector .45',
    category: 'SMG',
    description: 'Ultra-high cyclic rate submachine gun with Super-V recoil mitigation. Shreds close-range targets with surgical precision.',
    unlockLevel: 3,
    baseDamage: 28,
    headshotMultiplier: 2.2,
    fireRateRPM: 1100,
    muzzleVelocity: 650,
    effectiveRange: 65,
    magCapacity: 33,
    reserveAmmoMax: 260,
    reloadTime: 1.8,
    adsTime: 0.16,
    adsZoomFov: 58,
    hipfireSpread: 0.035,
    adsSpread: 0.005,
    recoilVertical: 0.016,
    recoilHorizontal: 0.006,
    recoilRecovery: 11.0,
    isAutomatic: true,
  },
  spas12: {
    id: 'spas12',
    name: 'SPAS-12 Tactical',
    category: 'Shotgun',
    description: '12-Gauge semi-automatic combat shotgun firing an 8-pellet buckshot spread. Unstoppable lethal clearing at close quarters.',
    unlockLevel: 6,
    baseDamage: 24, // 24 * 8 = 192 point-blank damage
    pelletCount: 8,
    headshotMultiplier: 1.8,
    fireRateRPM: 220,
    muzzleVelocity: 420,
    effectiveRange: 35,
    magCapacity: 8,
    reserveAmmoMax: 48,
    reloadTime: 2.8,
    adsTime: 0.24,
    adsZoomFov: 62,
    hipfireSpread: 0.09,
    adsSpread: 0.05,
    recoilVertical: 0.08,
    recoilHorizontal: 0.02,
    recoilRecovery: 5.5,
    isAutomatic: false,
  },
  m4a1: {
    id: 'm4a1',
    name: 'M4A1 SOPMOD',
    category: 'Assault Rifle',
    description: 'Versatile 5.56mm tactical rifle. Exceptional balance of effective range, recoil controllability, and fire rate.',
    unlockLevel: 10,
    baseDamage: 38,
    headshotMultiplier: 2.5,
    fireRateRPM: 780,
    muzzleVelocity: 880, // m/s
    effectiveRange: 120,
    magCapacity: 30,
    reserveAmmoMax: 180,
    reloadTime: 2.2,
    adsTime: 0.22,
    adsZoomFov: 55,
    hipfireSpread: 0.045,
    adsSpread: 0.003,
    recoilVertical: 0.024,
    recoilHorizontal: 0.008,
    recoilRecovery: 8.5,
    isAutomatic: true,
  },
  ak47: {
    id: 'ak47',
    name: 'AK-47 Custom Burst',
    category: 'Burst Rifle',
    description: 'Heavy hitting 7.62mm Soviet platform tuned for high-velocity 3-round bursts and full-auto penetration.',
    unlockLevel: 15,
    baseDamage: 52,
    headshotMultiplier: 2.6,
    fireRateRPM: 600,
    muzzleVelocity: 715,
    effectiveRange: 135,
    magCapacity: 30,
    reserveAmmoMax: 150,
    reloadTime: 2.6,
    adsTime: 0.26,
    adsZoomFov: 55,
    hipfireSpread: 0.06,
    adsSpread: 0.004,
    recoilVertical: 0.04,
    recoilHorizontal: 0.015,
    recoilRecovery: 6.8,
    isAutomatic: true,
  },
  awm: {
    id: 'awm',
    name: 'AWM .338 Lapua',
    category: 'Sniper Rifle',
    description: 'High-velocity bolt-action anti-material precision rifle. Devastating one-shot elimination on upper torso and headshots.',
    unlockLevel: 20,
    baseDamage: 180,
    headshotMultiplier: 3.2,
    fireRateRPM: 42,
    muzzleVelocity: 1100,
    effectiveRange: 350,
    magCapacity: 5,
    reserveAmmoMax: 30,
    reloadTime: 3.4,
    adsTime: 0.38,
    adsZoomFov: 24,
    hipfireSpread: 0.18,
    adsSpread: 0.0008,
    recoilVertical: 0.12,
    recoilHorizontal: 0.03,
    recoilRecovery: 4.0,
    isAutomatic: false,
  },
  m249: {
    id: 'm249',
    name: 'M249 SAW Heavy',
    category: 'LMG',
    description: 'Belt-fed 5.56mm light machine gun with a 100-round drum. Continuous sustained fire for suppressing overwhelming hordes.',
    unlockLevel: 30,
    baseDamage: 42,
    headshotMultiplier: 2.4,
    fireRateRPM: 850,
    muzzleVelocity: 915,
    effectiveRange: 160,
    magCapacity: 100,
    reserveAmmoMax: 300,
    reloadTime: 4.5,
    adsTime: 0.36,
    adsZoomFov: 54,
    hipfireSpread: 0.07,
    adsSpread: 0.005,
    recoilVertical: 0.032,
    recoilHorizontal: 0.018,
    recoilRecovery: 6.0,
    isAutomatic: true,
  },
  plasma_arc: {
    id: 'plasma_arc',
    name: 'ARC-7 Plasma Coil',
    category: 'Prototype Energy',
    description: 'Experimental directed-energy railgun firing superheated plasma bolts with piercing electrical splash damage.',
    unlockLevel: 40,
    baseDamage: 85,
    headshotMultiplier: 2.8,
    fireRateRPM: 520,
    muzzleVelocity: 1250,
    effectiveRange: 200,
    magCapacity: 40,
    reserveAmmoMax: 240,
    reloadTime: 2.4,
    adsTime: 0.20,
    adsZoomFov: 50,
    hipfireSpread: 0.025,
    adsSpread: 0.001,
    recoilVertical: 0.012,
    recoilHorizontal: 0.004,
    recoilRecovery: 14.0,
    isAutomatic: true,
    isEnergy: true,
  },
};

export const DEFAULT_ATTACHMENTS: Record<WeaponId, WeaponAttachments> = {
  glock19: {
    optic: 'iron',
    muzzle: 'standard',
    magazine: 'standard_mag',
    underbarrel: 'none',
    camo: 'matte_black',
  },
  vector: {
    optic: 'holo',
    muzzle: 'suppressor',
    magazine: 'fast_mag',
    underbarrel: 'foregrip',
    camo: 'obsidian_gold',
  },
  spas12: {
    optic: 'iron',
    muzzle: 'standard',
    magazine: 'standard_mag',
    underbarrel: 'laser_pointer',
    camo: 'carbon_fiber',
  },
  m4a1: {
    optic: 'red_dot',
    muzzle: 'standard',
    magazine: 'standard_mag',
    underbarrel: 'foregrip',
    camo: 'matte_black',
  },
  ak47: {
    optic: 'iron',
    muzzle: 'compensator',
    magazine: 'standard_mag',
    underbarrel: 'angled_grip',
    camo: 'desert_camo',
  },
  awm: {
    optic: 'acog_4x',
    muzzle: 'heavy_barrel',
    magazine: 'standard_mag',
    underbarrel: 'none',
    camo: 'woodland_digital',
  },
  m249: {
    optic: 'red_dot',
    muzzle: 'compensator',
    magazine: 'standard_mag',
    underbarrel: 'foregrip',
    camo: 'woodland_digital',
  },
  plasma_arc: {
    optic: 'thermal',
    muzzle: 'heavy_barrel',
    magazine: 'fast_mag',
    underbarrel: 'laser_pointer',
    camo: 'obsidian_gold',
  },
};

/**
 * Calculates modified stats based on equipped attachments AND weapon upgrades
 */
export function calculateModifiedStats(
  base: WeaponBaseStats,
  atts: WeaponAttachments,
  upgrades?: Record<WeaponUpgradeCategory, number>
): WeaponBaseStats {
  const result: WeaponBaseStats = { ...base };

  // Apply Upgrade Shop levels (0 to 5)
  if (upgrades) {
    if (upgrades.damage) result.baseDamage = Math.round(base.baseDamage * (1 + upgrades.damage * 0.12));
    if (upgrades.fireRate) result.fireRateRPM = Math.round(base.fireRateRPM * (1 + upgrades.fireRate * 0.08));
    if (upgrades.magSize) result.magCapacity = Math.round(base.magCapacity * (1 + upgrades.magSize * 0.15));
    if (upgrades.reloadSpeed) result.reloadTime = Math.max(0.6, base.reloadTime * (1 - upgrades.reloadSpeed * 0.08));
    if (upgrades.recoil) {
      result.recoilVertical *= Math.max(0.4, 1 - upgrades.recoil * 0.12);
      result.recoilHorizontal *= Math.max(0.4, 1 - upgrades.recoil * 0.12);
      result.recoilRecovery *= (1 + upgrades.recoil * 0.15);
    }
    if (upgrades.accuracy) {
      result.hipfireSpread *= Math.max(0.3, 1 - upgrades.accuracy * 0.15);
      result.adsSpread *= Math.max(0.3, 1 - upgrades.accuracy * 0.2);
    }
  }

  // Optic modifiers
  switch (atts.optic) {
    case 'iron':
      result.adsTime = base.adsTime * 0.92;
      result.adsZoomFov = 62;
      break;
    case 'red_dot':
      result.adsTime = base.adsTime * 1.0;
      result.adsZoomFov = 52;
      result.adsSpread = base.adsSpread * 0.9;
      break;
    case 'holo':
      result.adsTime = base.adsTime * 1.05;
      result.adsZoomFov = 48;
      result.adsSpread = base.adsSpread * 0.85;
      break;
    case 'acog_4x':
      result.adsTime = base.adsTime * 1.25;
      result.adsZoomFov = base.id === 'awm' ? 20 : 32;
      result.adsSpread = base.adsSpread * 0.7;
      break;
    case 'thermal':
      result.adsTime = base.adsTime * 1.35;
      result.adsZoomFov = 30;
      break;
  }

  // Muzzle modifiers
  switch (atts.muzzle) {
    case 'suppressor':
      result.recoilVertical *= 0.88;
      result.effectiveRange *= 0.95;
      result.muzzleVelocity *= 0.96;
      break;
    case 'compensator':
      result.recoilVertical *= 0.78;
      result.recoilHorizontal *= 0.75;
      break;
    case 'heavy_barrel':
      result.muzzleVelocity *= 1.15;
      result.effectiveRange *= 1.25;
      result.adsTime *= 1.08;
      break;
  }

  // Mag modifiers
  switch (atts.magazine) {
    case 'drum_mag':
      result.magCapacity = Math.round(result.magCapacity * 1.8);
      result.reloadTime *= 1.35;
      result.adsTime *= 1.1;
      break;
    case 'fast_mag':
      result.reloadTime *= 0.7;
      break;
  }

  // Underbarrel modifiers
  switch (atts.underbarrel) {
    case 'foregrip':
      result.recoilVertical *= 0.82;
      result.recoilRecovery *= 1.15;
      break;
    case 'angled_grip':
      result.recoilHorizontal *= 0.7;
      result.adsTime *= 0.92;
      break;
    case 'laser_pointer':
      result.hipfireSpread *= 0.6;
      break;
  }

  return result;
}
