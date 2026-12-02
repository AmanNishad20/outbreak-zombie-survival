import * as THREE from 'three';
import { WeaponId, WeaponAttachments, ZombieType } from './types';
import {
  createCamoTexture,
  createRedDotTexture,
  createHoloTexture,
  createAcogTexture,
  createZombieSkinTexture,
} from './textures';

// Shared reusable materials & geometries
const metalDark = new THREE.MeshStandardMaterial({
  color: 0x181a1d,
  roughness: 0.35,
  metalness: 0.85,
});

const metalSteel = new THREE.MeshStandardMaterial({
  color: 0x484d54,
  roughness: 0.25,
  metalness: 0.9,
});

const polymerBlack = new THREE.MeshStandardMaterial({
  color: 0x222428,
  roughness: 0.75,
  metalness: 0.1,
});

const energyCyan = new THREE.MeshBasicMaterial({
  color: 0x00f3ff,
});

const energyPurple = new THREE.MeshBasicMaterial({
  color: 0xbb00ff,
});

/**
 * Creates first person viewmodel weapon + first person tactical arms
 */
export function createFirstPersonWeapon(weaponId: WeaponId, attachments: WeaponAttachments): THREE.Group {
  const root = new THREE.Group();
  root.name = 'fps_weapon_rig';

  const camoTex = createCamoTexture(attachments.camo);
  const camoMat = new THREE.MeshStandardMaterial({
    map: camoTex,
    roughness: attachments.camo === 'obsidian_gold' ? 0.2 : 0.6,
    metalness: attachments.camo === 'obsidian_gold' ? 0.9 : 0.4,
  });

  const gunGroup = new THREE.Group();
  gunGroup.name = 'gun_mesh';

  // 1. Receiver / Main Frame
  let receiverGeom = new THREE.BoxGeometry(0.065, 0.11, 0.34);
  let barrelLength = 0.45;
  let barrelRadius = 0.016;

  if (weaponId === 'glock19') {
    receiverGeom = new THREE.BoxGeometry(0.048, 0.08, 0.22);
    barrelLength = 0.14;
    barrelRadius = 0.012;
  } else if (weaponId === 'awm') {
    receiverGeom = new THREE.BoxGeometry(0.07, 0.12, 0.52);
    barrelLength = 0.75;
    barrelRadius = 0.018;
  } else if (weaponId === 'spas12') {
    receiverGeom = new THREE.BoxGeometry(0.075, 0.13, 0.42);
    barrelLength = 0.48;
    barrelRadius = 0.022;
  } else if (weaponId === 'vector') {
    receiverGeom = new THREE.BoxGeometry(0.06, 0.14, 0.26);
    barrelLength = 0.22;
  } else if (weaponId === 'm249') {
    receiverGeom = new THREE.BoxGeometry(0.08, 0.15, 0.48);
    barrelLength = 0.58;
    barrelRadius = 0.02;
  } else if (weaponId === 'plasma_arc') {
    receiverGeom = new THREE.BoxGeometry(0.075, 0.13, 0.38);
    barrelLength = 0.42;
    barrelRadius = 0.018;
  }

  const receiver = new THREE.Mesh(receiverGeom, camoMat);
  receiver.position.set(0, 0, 0);
  gunGroup.add(receiver);

  // 2. Picatinny Top Rail
  const railGeom = new THREE.BoxGeometry(0.035, 0.015, weaponId === 'glock19' ? 0.16 : 0.36);
  const rail = new THREE.Mesh(railGeom, metalDark);
  rail.position.set(0, weaponId === 'glock19' ? 0.045 : 0.062, 0);
  gunGroup.add(rail);

  // 3. Handguard Shroud (skip for pistol)
  if (weaponId !== 'glock19') {
    const handguardGeom = new THREE.BoxGeometry(0.055, 0.07, barrelLength * 0.55);
    const handguard = new THREE.Mesh(handguardGeom, polymerBlack);
    handguard.position.set(0, 0.01, -0.17 - (barrelLength * 0.55) / 2);
    gunGroup.add(handguard);
  }

  // 4. Exposed Barrel
  const barrelGeom = new THREE.CylinderGeometry(barrelRadius, barrelRadius, barrelLength, 12);
  barrelGeom.rotateX(Math.PI / 2);
  const barrel = new THREE.Mesh(barrelGeom, metalSteel);
  const barrelOffsetZ = weaponId === 'glock19' ? -0.11 - barrelLength / 2 : -0.17 - barrelLength / 2;
  barrel.position.set(0, 0.02, barrelOffsetZ);
  gunGroup.add(barrel);

  // Energy Weapon unique coils
  if (weaponId === 'plasma_arc') {
    for (let c = 0; c < 3; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16), energyCyan);
      coil.position.set(0, 0.02, -0.18 - c * 0.1);
      gunGroup.add(coil);
    }
  }

  // 5. Muzzle Attachment
  const muzzleZ = weaponId === 'glock19' ? -0.11 - barrelLength : -0.17 - barrelLength;
  if (attachments.muzzle === 'suppressor') {
    const canGeom = new THREE.CylinderGeometry(0.028, 0.028, 0.20, 16);
    canGeom.rotateX(Math.PI / 2);
    const can = new THREE.Mesh(canGeom, metalDark);
    can.position.set(0, 0.02, muzzleZ - 0.10);
    gunGroup.add(can);
  } else if (attachments.muzzle === 'compensator') {
    const compGeom = new THREE.BoxGeometry(0.04, 0.04, 0.07);
    const comp = new THREE.Mesh(compGeom, metalDark);
    comp.position.set(0, 0.02, muzzleZ - 0.035);
    gunGroup.add(comp);
  } else if (attachments.muzzle === 'heavy_barrel') {
    const heavyGeom = new THREE.CylinderGeometry(0.024, 0.024, 0.14, 14);
    heavyGeom.rotateX(Math.PI / 2);
    const heavy = new THREE.Mesh(heavyGeom, metalSteel);
    heavy.position.set(0, 0.02, muzzleZ - 0.07);
    gunGroup.add(heavy);
  } else {
    const fhGeom = new THREE.CylinderGeometry(0.02, 0.018, 0.05, 12);
    fhGeom.rotateX(Math.PI / 2);
    const fh = new THREE.Mesh(fhGeom, metalDark);
    fh.position.set(0, 0.02, muzzleZ - 0.025);
    gunGroup.add(fh);
  }

  // Muzzle Tip Helper
  const muzzleTip = new THREE.Object3D();
  muzzleTip.name = 'muzzle_tip';
  muzzleTip.position.set(
    0,
    0.02,
    attachments.muzzle === 'suppressor' ? muzzleZ - 0.20 : muzzleZ - 0.05
  );
  gunGroup.add(muzzleTip);

  // 6. Stock Assembly (for rifles/smg/lmg)
  const stockGroup = new THREE.Group();
  if (weaponId === 'awm') {
    const stockGeom = new THREE.BoxGeometry(0.06, 0.14, 0.32);
    const stock = new THREE.Mesh(stockGeom, polymerBlack);
    stock.position.set(0, -0.02, 0.3);
    stockGroup.add(stock);

    const cheekRest = new THREE.BoxGeometry(0.055, 0.04, 0.16);
    const cheek = new THREE.Mesh(cheekRest, metalDark);
    cheek.position.set(0, 0.07, 0.28);
    stockGroup.add(cheek);
  } else if (weaponId === 'm249') {
    const heavyStock = new THREE.BoxGeometry(0.07, 0.15, 0.28);
    const stock = new THREE.Mesh(heavyStock, polymerBlack);
    stock.position.set(0, -0.02, 0.32);
    stockGroup.add(stock);
  } else if (weaponId === 'vector') {
    const wireGeom = new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8);
    wireGeom.rotateX(Math.PI / 2);
    const wire = new THREE.Mesh(wireGeom, metalDark);
    wire.position.set(0, 0.02, 0.26);
    stockGroup.add(wire);
  } else if (weaponId !== 'glock19') {
    const tubeGeom = new THREE.CylinderGeometry(0.018, 0.018, 0.26, 12);
    tubeGeom.rotateX(Math.PI / 2);
    const tube = new THREE.Mesh(tubeGeom, metalDark);
    tube.position.set(0, 0.02, 0.22);
    stockGroup.add(tube);

    const buttGeom = new THREE.BoxGeometry(0.055, 0.15, 0.14);
    const butt = new THREE.Mesh(buttGeom, polymerBlack);
    butt.position.set(0, -0.02, 0.32);
    stockGroup.add(butt);
  }
  gunGroup.add(stockGroup);

  // 7. Pistol Grip
  const gripGeom = new THREE.BoxGeometry(
    weaponId === 'glock19' ? 0.042 : 0.045,
    weaponId === 'glock19' ? 0.12 : 0.14,
    0.06
  );
  gripGeom.rotateX(-0.25);
  const grip = new THREE.Mesh(gripGeom, polymerBlack);
  grip.position.set(0, weaponId === 'glock19' ? -0.09 : -0.11, 0.08);
  gunGroup.add(grip);

  // 8. Magazine / Ammo Box
  if (weaponId === 'm249') {
    // 100-round green ammo box beneath receiver
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x3d4f3b, roughness: 0.6 });
    const boxGeom = new THREE.BoxGeometry(0.12, 0.14, 0.16);
    const box = new THREE.Mesh(boxGeom, boxMat);
    box.position.set(0, -0.14, 0.02);
    gunGroup.add(box);
  } else if (attachments.magazine === 'drum_mag') {
    const drumGeom = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 20);
    drumGeom.rotateZ(Math.PI / 2);
    const drum = new THREE.Mesh(drumGeom, metalDark);
    drum.position.set(0, -0.15, -0.04);
    gunGroup.add(drum);
  } else if (weaponId !== 'glock19') {
    const magGeom = new THREE.BoxGeometry(0.042, 0.2, 0.08);
    magGeom.rotateX(0.12);
    const mag = new THREE.Mesh(magGeom, polymerBlack);
    mag.position.set(0, -0.12, -0.04);
    gunGroup.add(mag);
  }

  // 9. Optics & Sights
  const opticGroup = new THREE.Group();
  opticGroup.position.set(0, weaponId === 'glock19' ? 0.05 : 0.07, -0.02);

  if (attachments.optic === 'red_dot') {
    const baseGeom = new THREE.BoxGeometry(0.045, 0.02, 0.1);
    const base = new THREE.Mesh(baseGeom, metalDark);
    opticGroup.add(base);

    const tubeGeom = new THREE.CylinderGeometry(0.026, 0.026, 0.08, 16);
    tubeGeom.rotateX(Math.PI / 2);
    const tube = new THREE.Mesh(tubeGeom, metalDark);
    tube.position.set(0, 0.032, 0);
    opticGroup.add(tube);

    const glassMat = new THREE.MeshBasicMaterial({
      map: createRedDotTexture(),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.046), glassMat);
    glass.position.set(0, 0.032, -0.01);
    opticGroup.add(glass);
  } else if (attachments.optic === 'holo') {
    const hoodGeom = new THREE.BoxGeometry(0.052, 0.055, 0.12);
    const hood = new THREE.Mesh(hoodGeom, metalDark);
    hood.position.set(0, 0.03, 0);
    opticGroup.add(hood);

    const glassMat = new THREE.MeshBasicMaterial({
      map: createHoloTexture(),
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.044), glassMat);
    glass.position.set(0, 0.03, -0.01);
    opticGroup.add(glass);
  } else if (attachments.optic === 'acog_4x') {
    const scopeBody = new THREE.CylinderGeometry(0.032, 0.025, 0.22, 16);
    scopeBody.rotateX(Math.PI / 2);
    const scopeMesh = new THREE.Mesh(scopeBody, metalDark);
    scopeMesh.position.set(0, 0.038, 0);
    opticGroup.add(scopeMesh);

    const glassMat = new THREE.MeshBasicMaterial({
      map: createAcogTexture(),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.046), glassMat);
    glass.position.set(0, 0.038, -0.08);
    opticGroup.add(glass);
  } else {
    // Iron Sights
    const rear = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.02), metalDark);
    rear.position.set(0, 0.012, 0.08);
    opticGroup.add(rear);

    const frontMat = new THREE.MeshBasicMaterial({ color: 0xff3333 });
    const front = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.025, 8), frontMat);
    front.position.set(0, 0.022, -barrelLength * 0.45);
    opticGroup.add(front);
  }
  gunGroup.add(opticGroup);

  // 10. Underbarrel
  if (attachments.underbarrel === 'foregrip') {
    const fg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.12, 12), polymerBlack);
    fg.position.set(0, -0.09, -0.22);
    gunGroup.add(fg);
  } else if (attachments.underbarrel === 'angled_grip') {
    const agGeom = new THREE.BoxGeometry(0.045, 0.07, 0.14);
    agGeom.rotateX(-0.4);
    const ag = new THREE.Mesh(agGeom, polymerBlack);
    ag.position.set(0, -0.06, -0.22);
    gunGroup.add(ag);
  } else if (attachments.underbarrel === 'laser_pointer') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.08), metalDark);
    box.position.set(0.04, 0.02, -0.2);
    gunGroup.add(box);

    const laserMat = new THREE.MeshBasicMaterial({ color: 0x00ff66, transparent: true, opacity: 0.75 });
    const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 50, 6), laserMat);
    laserBeam.geometry.rotateX(Math.PI / 2);
    laserBeam.position.set(0.04, 0.02, -25.24);
    gunGroup.add(laserBeam);
  }

  // 11. Tactical Arms
  const armsGroup = new THREE.Group();
  armsGroup.name = 'fps_arms';
  const armMat = new THREE.MeshStandardMaterial({ color: 0x2e353b, roughness: 0.8 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.5, metalness: 0.3 });

  // Right Hand & Arm
  const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.11), gloveMat);
  rHand.position.set(0.02, -0.11, 0.08);
  armsGroup.add(rHand);

  const rArmGeom = new THREE.CylinderGeometry(0.06, 0.07, 0.42, 10);
  rArmGeom.rotateX(0.7);
  rArmGeom.rotateZ(-0.25);
  const rArm = new THREE.Mesh(rArmGeom, armMat);
  rArm.position.set(0.18, -0.28, 0.28);
  armsGroup.add(rArm);

  // Left Hand & Arm
  const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), gloveMat);
  lHand.position.set(0, -0.06, weaponId === 'glock19' ? 0.04 : -0.22);
  armsGroup.add(lHand);

  const lArmGeom = new THREE.CylinderGeometry(0.055, 0.065, 0.45, 10);
  lArmGeom.rotateX(0.5);
  lArmGeom.rotateZ(0.5);
  const lArm = new THREE.Mesh(lArmGeom, armMat);
  lArm.position.set(-0.22, -0.25, -0.04);
  armsGroup.add(lArm);

  root.add(gunGroup);
  root.add(armsGroup);
  root.position.set(0.22, -0.22, -0.42);

  return root;
}

/**
 * Creates 3D Zombie Model (with support for 'overlord' mega-boss)
 */
export function createZombieModel(type: ZombieType): THREE.Group {
  const root = new THREE.Group();
  root.name = `zombie_${type}`;

  const skinTex = createZombieSkinTexture(type);
  const skinMat = new THREE.MeshStandardMaterial({
    map: skinTex,
    roughness: 0.85,
    metalness: 0.1,
  });

  const clothesMat = new THREE.MeshStandardMaterial({
    color: type === 'overlord' ? 0x111115 : type === 'brute' ? 0x252a30 : type === 'runner' ? 0x6e2c24 : 0x3d4838,
    roughness: 0.9,
  });

  let scale = 1.0;
  if (type === 'overlord') scale = 1.85;
  else if (type === 'brute') scale = 1.45;
  else if (type === 'runner') scale = 0.92;
  else if (type === 'crawler') scale = 0.8;

  // 1. Torso
  const torsoGeom = new THREE.BoxGeometry(0.48 * scale, 0.65 * scale, 0.28 * scale);
  const torso = new THREE.Mesh(torsoGeom, clothesMat);
  torso.name = 'torso';
  torso.position.set(0, 1.25 * scale, 0);
  torso.castShadow = true;
  root.add(torso);

  // 2. Head with Glowing Eyes
  const headGroup = new THREE.Group();
  headGroup.name = 'head';
  headGroup.position.set(0, 1.72 * scale, 0);

  const headGeom = new THREE.BoxGeometry(0.3 * scale, 0.32 * scale, 0.32 * scale);
  const head = new THREE.Mesh(headGeom, skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Glowing eyes
  const eyeColor = type === 'overlord' ? 0xd946ef : type === 'brute' ? 0xffaa00 : type === 'runner' ? 0xff0044 : 0xffee44;
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
  const eyeGeom = new THREE.SphereGeometry(0.038 * scale, 6, 6);
  const lEye = new THREE.Mesh(eyeGeom, eyeMat);
  lEye.position.set(-0.08 * scale, 0.02 * scale, 0.16 * scale);
  const rEye = new THREE.Mesh(eyeGeom, eyeMat);
  rEye.position.set(0.08 * scale, 0.02 * scale, 0.16 * scale);
  headGroup.add(lEye);
  headGroup.add(rEye);

  root.add(headGroup);

  // 3. Arms (Pivot at shoulder for animations)
  const lShoulder = new THREE.Group();
  lShoulder.name = 'l_arm';
  lShoulder.position.set(-0.32 * scale, 1.5 * scale, 0);
  const lArmGeom = new THREE.BoxGeometry(0.15 * scale, 0.65 * scale, 0.15 * scale);
  lArmGeom.translate(0, -0.3 * scale, 0);
  const lArm = new THREE.Mesh(lArmGeom, skinMat);
  lArm.castShadow = true;
  lShoulder.add(lArm);
  root.add(lShoulder);

  const rShoulder = new THREE.Group();
  rShoulder.name = 'r_arm';
  rShoulder.position.set(0.32 * scale, 1.5 * scale, 0);
  const rArmGeom = new THREE.BoxGeometry(0.15 * scale, 0.65 * scale, 0.15 * scale);
  rArmGeom.translate(0, -0.3 * scale, 0);
  const rArm = new THREE.Mesh(rArmGeom, skinMat);
  rArm.castShadow = true;
  rShoulder.add(rArm);
  root.add(rShoulder);

  // 4. Legs
  const lHip = new THREE.Group();
  lHip.name = 'l_leg';
  lHip.position.set(-0.16 * scale, 0.95 * scale, 0);
  const lLegGeom = new THREE.BoxGeometry(0.16 * scale, 0.95 * scale, 0.18 * scale);
  lLegGeom.translate(0, -0.45 * scale, 0);
  const lLeg = new THREE.Mesh(lLegGeom, clothesMat);
  lLeg.castShadow = true;
  lHip.add(lLeg);
  root.add(lHip);

  const rHip = new THREE.Group();
  rHip.name = 'r_leg';
  rHip.position.set(0.16 * scale, 0.95 * scale, 0);
  const rLegGeom = new THREE.BoxGeometry(0.16 * scale, 0.95 * scale, 0.18 * scale);
  rLegGeom.translate(0, -0.45 * scale, 0);
  const rLeg = new THREE.Mesh(rLegGeom, clothesMat);
  rLeg.castShadow = true;
  rHip.add(rLeg);
  root.add(rHip);

  // Overlord / Brute Spiked Carapace Armor
  if (type === 'brute' || type === 'overlord') {
    const plateMat = new THREE.MeshStandardMaterial({
      color: type === 'overlord' ? 0x221133 : 0x1f2228,
      metalness: 0.8,
      roughness: 0.35,
    });
    const shoulderPlate = new THREE.BoxGeometry(0.38 * scale, 0.24 * scale, 0.38 * scale);
    const spL = new THREE.Mesh(shoulderPlate, plateMat);
    spL.position.set(-0.35 * scale, 1.6 * scale, 0);
    const spR = new THREE.Mesh(shoulderPlate, plateMat);
    spR.position.set(0.35 * scale, 1.6 * scale, 0);
    root.add(spL);
    root.add(spR);

    if (type === 'overlord') {
      // Glowing purple chest core
      const coreMat = new THREE.MeshBasicMaterial({ color: 0xd946ef });
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 * scale, 0), coreMat);
      core.position.set(0, 1.35 * scale, 0.16 * scale);
      root.add(core);
    }
  }

  return root;
}

/**
 * Creates 3D Drop Pickups (Ammo, Medkit, Coins) with glowing aura
 */
export function createDropPickupModel(type: 'ammo' | 'health' | 'coins'): THREE.Group {
  const root = new THREE.Group();
  root.name = `drop_${type}`;

  if (type === 'ammo') {
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x3d4f3b, metalness: 0.4, roughness: 0.5 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.28), boxMat);
    box.castShadow = true;
    root.add(box);

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.3), stripeMat);
    root.add(stripe);
  } else if (type === 'health') {
    const medMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4 });
    const medBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.24), medMat);
    medBox.castShadow = true;
    root.add(medBox);

    const crossMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.04), crossMat);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.04), crossMat);
    crossV.position.set(0, 0, 0.11);
    crossH.position.set(0, 0, 0.11);
    root.add(crossV);
    root.add(crossH);
  } else {
    // Coins
    const coinMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 });
    const coinGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16);
    coinGeom.rotateX(Math.PI / 2);
    const coin = new THREE.Mesh(coinGeom, coinMat);
    coin.castShadow = true;
    root.add(coin);
  }

  return root;
}

/**
 * Creates Outpost Generator Core
 */
export function createGeneratorCore(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'generator_core';

  const baseMat = new THREE.MeshStandardMaterial({ color: 0x22262a, metalness: 0.7, roughness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 1.2, 12), baseMat);
  base.position.set(0, 0.6, 0);
  base.castShadow = true;
  root.add(base);

  const coreMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
  const corePillar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 12), coreMat);
  corePillar.position.set(0, 2.0, 0);
  root.add(corePillar);

  // Outer safety cage
  const cageMat = new THREE.MeshStandardMaterial({ color: 0x444b54, metalness: 0.8, roughness: 0.3 });
  for (let a = 0; a < 6; a++) {
    const angle = (a * Math.PI) / 3;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), cageMat);
    rib.position.set(Math.cos(angle) * 1.2, 2.0, Math.sin(angle) * 1.2);
    root.add(rib);
  }

  // Glowing status beacon
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 8), beaconMat);
  beacon.position.set(0, 3.0, 0);
  beacon.name = 'generator_beacon';
  root.add(beacon);

  return root;
}

export function createWatchtowerModel(): THREE.Group {
  const root = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2d, roughness: 0.9 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x33363b, metalness: 0.6, roughness: 0.4 });

  const legGeom = new THREE.CylinderGeometry(0.16, 0.2, 8, 8);
  const positions = [
    [-2.2, 4, -2.2],
    [2.2, 4, -2.2],
    [-2.2, 4, 2.2],
    [2.2, 4, 2.2],
  ];
  positions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeom, woodMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    root.add(leg);
  });

  const deckGeom = new THREE.BoxGeometry(5.2, 0.25, 5.2);
  const deck = new THREE.Mesh(deckGeom, woodMat);
  deck.position.set(0, 8, 0);
  deck.receiveShadow = true;
  root.add(deck);

  const roofGeom = new THREE.ConeGeometry(4.2, 1.8, 4);
  roofGeom.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeom, metalMat);
  roof.position.set(0, 11, 0);
  roof.castShadow = true;
  root.add(roof);

  return root;
}

export function createShippingContainer(colorHex: number): THREE.Group {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.7, metalness: 0.4 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 6.4), mat);
  body.position.set(0, 1.4, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  return root;
}

export function createHumveeModel(): THREE.Group {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x5a5445, roughness: 0.7 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.9 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 4.6), bodyMat);
  chassis.position.set(0, 0.9, 0);
  chassis.castShadow = true;
  root.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.6), bodyMat);
  cabin.position.set(0, 1.8, -0.2);
  cabin.castShadow = true;
  root.add(cabin);

  const wheelGeom = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 12);
  wheelGeom.rotateZ(Math.PI / 2);
  const wheelCoords = [
    [-1.25, 0.48, -1.5],
    [1.25, 0.48, -1.5],
    [-1.25, 0.48, 1.5],
    [1.25, 0.48, 1.5],
  ];
  wheelCoords.forEach(([x, y, z]) => {
    const wheel = new THREE.Mesh(wheelGeom, wheelMat);
    wheel.position.set(x, y, z);
    wheel.castShadow = true;
    root.add(wheel);
  });

  return root;
}

export function createLootCrateModel(type: 'ammo' | 'medical' | 'weapon_case' | 'attachment' | 'keycard'): THREE.Group {
  const root = new THREE.Group();
  let boxColor = 0x3d4f3b;
  if (type === 'medical') boxColor = 0xd4d8d2;
  if (type === 'weapon_case') boxColor = 0x242426;
  if (type === 'attachment') boxColor = 0x82643a;
  if (type === 'keycard') boxColor = 0xb91c1c;

  const mat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.6, metalness: 0.3 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.7), mat);
  box.position.set(0, 0.325, 0);
  box.castShadow = true;
  root.add(box);

  const ledColor = type === 'keycard' ? 0xff0000 : type === 'medical' ? 0x00ff88 : type === 'weapon_case' ? 0xffaa00 : 0x00d4ff;
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.1), new THREE.MeshBasicMaterial({ color: ledColor }));
  led.position.set(0, 0.66, 0);
  root.add(led);

  return root;
}

export function createBurningBarrel(): { group: THREE.Group; light: THREE.PointLight } {
  const group = new THREE.Group();
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x3d302a, roughness: 0.8, metalness: 0.4 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 14), drumMat);
  drum.position.set(0, 0.55, 0);
  drum.castShadow = true;
  group.add(drum);

  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), new THREE.MeshBasicMaterial({ color: 0xff6600 }));
  fire.position.set(0, 1.4, 0);
  group.add(fire);

  const light = new THREE.PointLight(0xff6611, 2.5, 12);
  light.position.set(0, 1.5, 0);
  group.add(light);

  return { group, light };
}

export function createRadioTower(): THREE.Group {
  const root = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcc3322, metalness: 0.8, roughness: 0.3 });

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.4, 28, 4), steelMat);
  mast.position.set(0, 14, 0);
  mast.castShadow = true;
  root.add(mast);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
  beacon.position.set(0, 28.2, 0);
  beacon.name = 'beacon_light';
  root.add(beacon);

  return root;
}
