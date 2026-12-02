import * as THREE from 'three';
import { LootCrate } from './types';
import {
  createWatchtowerModel,
  createShippingContainer,
  createHumveeModel,
  createLootCrateModel,
  createBurningBarrel,
  createRadioTower,
  createGeneratorCore,
} from './models';

/**
 * Calculates continuous ground elevation at (x, z)
 */
export function getTerrainHeight(x: number, z: number): number {
  const distFromCenter = Math.sqrt(x * x + z * z);
  
  // Natural perimeter: steep mountain cliffs bounding the open-world map past 180m
  if (distFromCenter > 180) {
    const cliffFactor = (distFromCenter - 180) / 40;
    return Math.pow(cliffFactor, 1.8) * 28 + Math.sin(x * 0.1) * 3;
  }

  // Flattened building pads for POIs
  // Outpost at (0, -80)
  const dOutpost = Math.hypot(x, z - (-80));
  if (dOutpost < 35) return 0.2;

  // Gas station at (-100, 20)
  const dGas = Math.hypot(x - (-100), z - 20);
  if (dGas < 28) return 0.2;

  // Helipad / Radio Tower at (10, 110)
  const dRadio = Math.hypot(x - 10, z - 110);
  if (dRadio < 25) return 0.1;

  // Quarantine Zone at (90, 40)
  const dQuarantine = Math.hypot(x - 90, z - 40);
  if (dQuarantine < 28) return 0.15;

  // Rolling terrain waves
  const wave1 = Math.sin(x * 0.035) * Math.cos(z * 0.035) * 2.4;
  const wave2 = Math.sin(x * 0.08 + z * 0.04) * 1.1;
  const wave3 = Math.cos(x * 0.02 - z * 0.03) * 1.8;

  return Math.max(-0.5, wave1 + wave2 + wave3);
}

export interface WorldData {
  terrain: THREE.Mesh;
  propsGroup: THREE.Group;
  instancedGroup: THREE.Group;
  lootCrates: LootCrate[];
  burningBarrels: { group: THREE.Group; light: THREE.PointLight }[];
  pois: { name: string; x: number; z: number; type: string }[];
  radioTowerBeacon: THREE.Object3D | null;
  generatorCore: THREE.Group | null;
}

/**
 * Procedurally generates the 440m x 440m Open-World Survival Map with InstancedMesh optimizations
 */
export function buildOpenWorld(scene?: THREE.Scene): WorldData {
  const propsGroup = new THREE.Group();
  propsGroup.name = 'world_props';
  const instancedGroup = new THREE.Group();
  instancedGroup.name = 'instanced_props';

  const lootCrates: LootCrate[] = [];
  const burningBarrels: { group: THREE.Group; light: THREE.PointLight }[] = [];

  const pois = [
    { name: 'Forward Outpost Echo', x: 0, z: -80, type: 'military' },
    { name: 'Derelict Gas & Fuel Depot', x: -100, z: 20, type: 'depot' },
    { name: 'Medical Quarantine Zone', x: 90, z: 40, type: 'medical' },
    { name: 'Extraction Beacon Tower', x: 10, z: 110, type: 'radio' },
  ];

  // 1. Terrain Mesh
  const terrainSize = 440;
  const segments = 96; // Optimized segment density
  const geom = new THREE.PlaneGeometry(terrainSize, terrainSize, segments, segments);
  geom.rotateX(-Math.PI / 2);

  const posAttr = geom.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    posAttr.setY(i, vy);
  }
  geom.computeVertexNormals();

  // Procedural Ground Grass & Mud Texture
  const groundCanvas = document.createElement('canvas');
  groundCanvas.width = 512;
  groundCanvas.height = 512;
  const gCtx = groundCanvas.getContext('2d')!;
  gCtx.fillStyle = '#263122';
  gCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2500; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    const s = 1 + Math.random() * 4;
    gCtx.fillStyle = Math.random() > 0.5 ? '#1b2216' : '#384230';
    gCtx.fillRect(gx, gy, s, s);
  }

  const groundTex = new THREE.CanvasTexture(groundCanvas);
  groundTex.wrapS = THREE.RepeatWrapping;
  groundTex.wrapT = THREE.RepeatWrapping;
  groundTex.repeat.set(32, 32);
  groundTex.colorSpace = THREE.SRGBColorSpace;

  const groundMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.92,
    metalness: 0.05,
  });

  const terrain = new THREE.Mesh(geom, groundMat);
  terrain.name = 'terrain_mesh';
  terrain.receiveShadow = true;

  // 2. Outpost Echo Fortifications
  const towerPositions = [
    [-24, -100],
    [24, -100],
    [-24, -60],
    [24, -60],
  ];
  towerPositions.forEach(([tx, tz]) => {
    const wt = createWatchtowerModel();
    wt.position.set(tx, getTerrainHeight(tx, tz), tz);
    propsGroup.add(wt);
  });

  // Shipping containers
  const containerCoords = [
    { x: -16, z: -94, rot: 0, col: 0x2c435e },
    { x: 16, z: -94, rot: 0, col: 0x823b2d },
    { x: -22, z: -78, rot: Math.PI / 2, col: 0x3d4a34 },
    { x: 22, z: -78, rot: Math.PI / 2, col: 0x5c5039 },
  ];
  containerCoords.forEach((c) => {
    const cont = createShippingContainer(c.col);
    cont.position.set(c.x, getTerrainHeight(c.x, c.z), c.z);
    cont.rotation.y = c.rot;
    propsGroup.add(cont);
  });

  // Humvees
  const hv1 = createHumveeModel();
  hv1.position.set(-6, getTerrainHeight(-6, -75), -75);
  hv1.rotation.y = 0.4;
  propsGroup.add(hv1);

  const hv2 = createHumveeModel();
  hv2.position.set(10, getTerrainHeight(10, -78), -78);
  hv2.rotation.y = -0.7;
  propsGroup.add(hv2);

  // Central Generator Core at Outpost Echo (for Outpost Lockdown mode)
  const generatorCore = createGeneratorCore();
  generatorCore.position.set(0, getTerrainHeight(0, -80), -80);
  propsGroup.add(generatorCore);

  // Burning barrels
  const bbOutpost = createBurningBarrel();
  bbOutpost.group.position.set(2, getTerrainHeight(2, -82), -82);
  propsGroup.add(bbOutpost.group);
  burningBarrels.push(bbOutpost);

  // 3. Gas & Fuel Depot
  const gasCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x444b52, roughness: 0.6 })
  );
  gasCanopy.position.set(-100, 5.2, 20);
  gasCanopy.castShadow = true;
  propsGroup.add(gasCanopy);

  const pillarGeom = new THREE.CylinderGeometry(0.3, 0.3, 5, 8);
  const pMat = new THREE.MeshStandardMaterial({ color: 0x22262a });
  const p1 = new THREE.Mesh(pillarGeom, pMat); p1.position.set(-106, 2.5, 16); propsGroup.add(p1);
  const p2 = new THREE.Mesh(pillarGeom, pMat); p2.position.set(-94, 2.5, 16); propsGroup.add(p2);
  const p3 = new THREE.Mesh(pillarGeom, pMat); p3.position.set(-106, 2.5, 24); propsGroup.add(p3);
  const p4 = new THREE.Mesh(pillarGeom, pMat); p4.position.set(-94, 2.5, 24); propsGroup.add(p4);

  const bbGas = createBurningBarrel();
  bbGas.group.position.set(-98, getTerrainHeight(-98, 26), 26);
  propsGroup.add(bbGas.group);
  burningBarrels.push(bbGas);

  const hvGas = createHumveeModel();
  hvGas.position.set(-108, getTerrainHeight(-108, 12), 12);
  hvGas.rotation.y = 1.8;
  propsGroup.add(hvGas);

  // 4. Medical Quarantine Zone
  for (let i = 0; i < 3; i++) {
    const tentGeom = new THREE.ConeGeometry(4.5, 3.2, 4);
    tentGeom.rotateY(Math.PI / 4);
    const tentMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.9 });
    const tent = new THREE.Mesh(tentGeom, tentMat);
    const tx = 80 + i * 14;
    const tz = 35 + (i % 2) * 8;
    tent.position.set(tx, getTerrainHeight(tx, tz) + 1.6, tz);
    tent.castShadow = true;
    propsGroup.add(tent);
  }

  // 5. Radio Tower & Extraction Helipad
  const radioTower = createRadioTower();
  const rY = getTerrainHeight(10, 110);
  radioTower.position.set(10, rY, 110);
  propsGroup.add(radioTower);

  const radioTowerBeacon = radioTower.getObjectByName('beacon_light') || null;

  // Helipad Decal
  const padCanvas = document.createElement('canvas');
  padCanvas.width = 256;
  padCanvas.height = 256;
  const pCtx = padCanvas.getContext('2d')!;
  pCtx.fillStyle = '#202224';
  pCtx.beginPath();
  pCtx.arc(128, 128, 120, 0, Math.PI * 2);
  pCtx.fill();

  pCtx.strokeStyle = '#e6b800';
  pCtx.lineWidth = 10;
  pCtx.beginPath();
  pCtx.arc(128, 128, 108, 0, Math.PI * 2);
  pCtx.stroke();

  pCtx.fillStyle = '#e6b800';
  pCtx.fillRect(78, 64, 20, 128);
  pCtx.fillRect(158, 64, 20, 128);
  pCtx.fillRect(78, 118, 100, 20);

  const padTex = new THREE.CanvasTexture(padCanvas);
  padTex.colorSpace = THREE.SRGBColorSpace;
  const padMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshStandardMaterial({
      map: padTex,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  padMesh.rotateX(-Math.PI / 2);
  padMesh.position.set(24, rY + 0.05, 110);
  propsGroup.add(padMesh);

  // 6. Loot Crates (including Keycard Crate at Outpost)
  const crateDefs: { x: number; z: number; type: 'ammo' | 'medical' | 'weapon_case' | 'attachment' | 'keycard'; label: string }[] = [
    { x: -5, z: -85, type: 'ammo', label: 'Military Ammo Crate' },
    { x: 4, z: -88, type: 'keycard', label: 'Command Keycard Safe' },
    { x: -14, z: -76, type: 'attachment', label: 'Tactical Attachments Cache' },
    { x: 12, z: -68, type: 'medical', label: 'Combat Medical Kit' },
    { x: -96, z: 18, type: 'ammo', label: 'Surplus Munitions Box' },
    { x: -104, z: 24, type: 'weapon_case', label: 'Survivalist Weapons Stash' },
    { x: -112, z: 14, type: 'attachment', label: 'Gunsmith Parts Box' },
    { x: 86, z: 38, type: 'medical', label: 'Field Trauma Supplies' },
    { x: 98, z: 46, type: 'medical', label: 'Hazmat First-Aid Stash' },
    { x: 92, z: 28, type: 'ammo', label: 'Security Ammo Box' },
    { x: 18, z: 114, type: 'attachment', label: 'Spec-Ops Optics Crate' },
    { x: 6, z: 106, type: 'weapon_case', label: 'Air-Drop Weapon Container' },
    { x: 28, z: 118, type: 'ammo', label: 'Heavy Munitions Cache' },
    { x: 45, z: -35, type: 'ammo', label: 'Hidden Survivor Supply' },
    { x: -55, z: 65, type: 'medical', label: 'Emergency First-Aid Pack' },
    { x: -40, z: -40, type: 'attachment', label: 'Field Modification Kit' },
  ];

  crateDefs.forEach((def, index) => {
    const cMesh = createLootCrateModel(def.type);
    const cy = getTerrainHeight(def.x, def.z);
    cMesh.position.set(def.x, cy, def.z);
    propsGroup.add(cMesh);

    lootCrates.push({
      id: `crate_${index}`,
      position: { x: def.x, y: cy, z: def.z },
      type: def.type,
      opened: false,
      label: def.label,
      mesh: cMesh,
    });
  });

  // 7. InstancedMesh Optimization for Trees, Boulders & Sandbags
  const TREE_COUNT = 150;
  const trunkGeom = new THREE.CylinderGeometry(0.24, 0.35, 3.0, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d291a, roughness: 0.95 });
  const trunkMesh = new THREE.InstancedMesh(trunkGeom, trunkMat, TREE_COUNT);
  trunkMesh.castShadow = true;

  const f1Geom = new THREE.ConeGeometry(2.4, 3.2, 6);
  const f2Geom = new THREE.ConeGeometry(1.8, 2.8, 6);
  const f3Geom = new THREE.ConeGeometry(1.2, 2.2, 6);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x223620, roughness: 0.85 });

  const f1Mesh = new THREE.InstancedMesh(f1Geom, foliageMat, TREE_COUNT);
  const f2Mesh = new THREE.InstancedMesh(f2Geom, foliageMat, TREE_COUNT);
  const f3Mesh = new THREE.InstancedMesh(f3Geom, foliageMat, TREE_COUNT);
  f1Mesh.castShadow = true;
  f2Mesh.castShadow = true;
  f3Mesh.castShadow = true;

  const dummy = new THREE.Object3D();
  let treeIdx = 0;

  for (let i = 0; i < TREE_COUNT * 2 && treeIdx < TREE_COUNT; i++) {
    const rx = (Math.random() - 0.5) * 320;
    const rz = (Math.random() - 0.5) * 320;

    // Clearings around POIs
    if (Math.hypot(rx, rz - (-80)) < 30) continue;
    if (Math.hypot(rx - (-100), rz - 20) < 25) continue;
    if (Math.hypot(rx - 10, rz - 110) < 22) continue;
    if (Math.hypot(rx - 90, rz - 40) < 22) continue;

    const ry = getTerrainHeight(rx, rz);
    const s = 0.85 + Math.random() * 0.35;
    const rotY = Math.random() * Math.PI * 2;

    // Trunk
    dummy.position.set(rx, ry + 1.5 * s, rz);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(treeIdx, dummy.matrix);

    // Tier 1
    dummy.position.set(rx, ry + 3.6 * s, rz);
    dummy.updateMatrix();
    f1Mesh.setMatrixAt(treeIdx, dummy.matrix);

    // Tier 2
    dummy.position.set(rx, ry + 5.4 * s, rz);
    dummy.updateMatrix();
    f2Mesh.setMatrixAt(treeIdx, dummy.matrix);

    // Tier 3
    dummy.position.set(rx, ry + 7.0 * s, rz);
    dummy.updateMatrix();
    f3Mesh.setMatrixAt(treeIdx, dummy.matrix);

    treeIdx++;
  }

  trunkMesh.instanceMatrix.needsUpdate = true;
  f1Mesh.instanceMatrix.needsUpdate = true;
  f2Mesh.instanceMatrix.needsUpdate = true;
  f3Mesh.instanceMatrix.needsUpdate = true;

  instancedGroup.add(trunkMesh);
  instancedGroup.add(f1Mesh);
  instancedGroup.add(f2Mesh);
  instancedGroup.add(f3Mesh);

  // Instanced Boulders
  const ROCK_COUNT = 45;
  const rockGeom = new THREE.DodecahedronGeometry(1.4, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x44484b, roughness: 0.95 });
  const rockMesh = new THREE.InstancedMesh(rockGeom, rockMat, ROCK_COUNT);
  rockMesh.castShadow = true;

  for (let r = 0; r < ROCK_COUNT; r++) {
    const rx = (Math.random() - 0.5) * 310;
    const rz = (Math.random() - 0.5) * 310;
    const ry = getTerrainHeight(rx, rz);
    const s = 0.8 + Math.random() * 1.4;

    dummy.position.set(rx, ry + s * 0.4, rz);
    dummy.scale.set(s, s * 0.7, s);
    dummy.rotation.set(Math.random(), Math.random(), Math.random());
    dummy.updateMatrix();
    rockMesh.setMatrixAt(r, dummy.matrix);
  }
  rockMesh.instanceMatrix.needsUpdate = true;
  instancedGroup.add(rockMesh);

  // Instanced Sandbag Barricades at Outpost
  const BAG_COUNT = 60;
  const bagGeom = new THREE.BoxGeometry(0.8, 0.28, 0.42);
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x9e8f6e, roughness: 0.95 });
  const sandbagsMesh = new THREE.InstancedMesh(bagGeom, bagMat, BAG_COUNT);
  sandbagsMesh.castShadow = true;

  let bIdx = 0;
  for (let y = 0; y < 3; y++) {
    for (let i = 0; i < 20 && bIdx < BAG_COUNT; i++) {
      const bx = -8 + i * 0.8 + (y % 2 === 0 ? 0 : 0.4);
      const bz = -66;
      dummy.position.set(bx, getTerrainHeight(bx, bz) + 0.14 + y * 0.26, bz);
      dummy.scale.set(1, 1, 1);
      dummy.rotation.set(0, (Math.random() - 0.5) * 0.08, 0);
      dummy.updateMatrix();
      sandbagsMesh.setMatrixAt(bIdx++, dummy.matrix);
    }
  }
  sandbagsMesh.instanceMatrix.needsUpdate = true;
  instancedGroup.add(sandbagsMesh);

  if (scene) {
    scene.add(terrain);
    scene.add(propsGroup);
    scene.add(instancedGroup);
  }

  return {
    terrain,
    propsGroup,
    instancedGroup,
    lootCrates,
    burningBarrels,
    pois,
    radioTowerBeacon,
    generatorCore,
  };
}
