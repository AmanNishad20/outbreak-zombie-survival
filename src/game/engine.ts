import * as THREE from 'three';
import {
  WeaponId,
  WeaponAttachments,
  WeaponRuntimeStats,
  ZombieInstance,
  ZombieType,
  PlayerStats,
  GameState,
  KillfeedEntry,
  LootCrate,
  GameSettings,
  GameMode,
  PerformanceMetrics,
  ZombieDrop,
  MatchSummary,
  WeaponUpgradeCategory,
  DEFAULT_SETTINGS,
} from './types';
import { WEAPON_REGISTRY, DEFAULT_ATTACHMENTS, calculateModifiedStats } from './weaponsData';
import { buildOpenWorld, getTerrainHeight } from './world';
import {
  createFirstPersonWeapon,
  createZombieModel,
  createDropPickupModel,
  createGeneratorCore,
} from './models';
import { createBallistics, BallisticsSystem } from './ballistics';
import { soundEngine } from './audio';
import { createMuzzleFlashTexture } from './textures';

export interface GameEngineCallbacks {
  onPlayerStatsChange: (stats: PlayerStats) => void;
  onWeaponStatsChange: (weapon: WeaponRuntimeStats) => void;
  onGameStateChange: (state: GameState) => void;
  onHitmarker: (isHeadshot: boolean, isKill?: boolean) => void;
  onPlayerDamage: (attackerPos: { x: number; z: number }) => void;
  onKillfeed: (entry: KillfeedEntry) => void;
  onInteractPrompt: (prompt: string | null) => void;
  onExtractionTimerChange: (secondsLeft: number | null) => void;
  onPerformanceMetrics?: (metrics: PerformanceMetrics) => void;
  onCameraShake?: (intensity: number) => void;
  onMatchSummary?: (summary: MatchSummary) => void;
  onLoadingProgress?: (progress: number, label: string) => void;
  onAlarmChange?: (alarmLevel: number) => void;
  onGeneratorHpChange?: (hp: number, maxHp: number) => void;
  onComboChange?: (combo: number, multiplier: number, timer: number) => void;
  onDataDrivesChange?: (collected: number, total: number) => void;
  onThermalToggle?: (active: boolean) => void;
  onWaveModifierChange?: (modifier: string | null) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: GameEngineCallbacks;

  public renderer!: THREE.WebGLRenderer;
  public scene!: THREE.Scene;
  public camera!: THREE.PerspectiveCamera;
  private dirLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private frameId: number = 0;
  private clock: THREE.Clock = new THREE.Clock();

  // Settings
  public settings: GameSettings = { ...DEFAULT_SETTINGS };

  // Current Game Mode
  public currentMode: GameMode = 'extraction';
  public modeTimer: number = 0;
  public extractionActive: boolean = false;
  public extractionTimer: number = 0;

  // Objective & Mode States
  public outpostWave: number = 1;
  public isWaveIntermission: boolean = false;
  public intermissionTimer: number = 0;
  public generatorHp: number = 1000;
  public maxGeneratorHp: number = 1000;
  public generatorMesh: THREE.Group | null = null;

  public keycardFound: boolean = false;
  public radioActivated: boolean = false;
  public playerLivesRemaining: number = 2;

  public alarmLevel: number = 0;
  public dataDrivesCollected: number = 0;
  public totalDataDrives: number = 3;
  public thermalActive: boolean = false;

  public comboCount: number = 0;
  public comboTimer: number = 0;
  public comboMultiplier: number = 1.0;

  public currentModifier: string | null = null;

  // Player State
  public playerStats: PlayerStats = {
    health: 100,
    maxHealth: 100,
    armor: 50,
    maxArmor: 100,
    stamina: 100,
    maxStamina: 100,
    isSprinting: false,
    isCrouching: false,
    isAiming: false,
    isGrounded: true,
    kills: 0,
    headshots: 0,
    score: 0,
    wave: 1,
    medkits: 2,
    armorPlates: 1,
    grenades: 2,
    maxGrenades: 4,
    flashlightOn: true,
    mode: 'extraction',
    defensePoints: 0,
    elapsedTime: 0,
    totalShots: 0,
    shotsHit: 0,
  };

  // Player Movement & Physics
  public playerPos: THREE.Vector3 = new THREE.Vector3(0, 2, -60);
  private playerVel: THREE.Vector3 = new THREE.Vector3();
  private pitch: number = 0;
  private yaw: number = 0;
  private keys: Record<string, boolean> = {};
  private mouseButtons: { left: boolean; right: boolean } = { left: false, right: false };
  private footstepTimer: number = 0;

  // Camera Shake & Recoil
  private cameraShakeIntensity: number = 0;
  private recoilPitch: number = 0;
  private recoilYaw: number = 0;
  private recoilZ: number = 0;
  private timeSinceLastShot: number = 0;
  private walkBobTimer: number = 0;

  // Melee Knife & Grenade Cooldowns
  private isMeleeSlashing: boolean = false;
  private meleeTimer: number = 0;
  private grenadeCooldown: number = 0;

  // Weapons & Inventory
  public weapons: WeaponId[] = ['glock19', 'vector', 'm4a1', 'spas12', 'awm'];
  public currentWeaponIndex: number = 0;
  public attachments: Record<WeaponId, WeaponAttachments> = { ...DEFAULT_ATTACHMENTS };
  public weaponUpgradeTiers: Record<WeaponId, Record<WeaponUpgradeCategory, number>> = {} as any;
  public currentWeaponRuntime!: WeaponRuntimeStats;

  // Viewmodel & Gun Rig
  private fpsRig: THREE.Group | null = null;
  private muzzleFlashSprite: THREE.Sprite | null = null;
  private muzzleFlashLight: THREE.PointLight | null = null;
  private muzzleFlashTime: number = 0;

  // Flashlight & Night Lights
  private flashlight: THREE.SpotLight | null = null;

  // Systems
  private ballistics!: BallisticsSystem;
  private zombiePool: ZombieInstance[] = [];
  private activeDrops: ZombieDrop[] = [];
  private lootCrates: LootCrate[] = [];
  private burningBarrels: { group: THREE.Group; light: THREE.PointLight }[] = [];
  private radioTowerBeacon: THREE.Object3D | null = null;

  // Game State
  public gameState: GameState = 'title';
  private waveSpawnTimer: number = 0;
  private nearbyInteractable: LootCrate | 'radio' | 'keycard' | 'drive' | null = null;

  // Performance Profiling & Auto-Graphics Benchmark
  private frameCount: number = 0;
  private lastFpsUpdateTime: number = 0;
  private currentFps: number = 60;
  private currentFrameTimeMs: number = 16.6;
  private benchmarkStartTime: number = 0;
  private benchmarkFrameCount: number = 0;
  private benchmarkComplete: boolean = false;
  private dynamicAdjustmentTimer: number = 0;

  // Spatial Grid for collision / search
  private readonly GRID_CELL_SIZE = 16;
  private spatialGrid: Map<string, ZombieInstance[]> = new Map();

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
  }

  public async initEngine() {
    this.callbacks.onLoadingProgress?.(10, 'Initializing 3D Renderer...');

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: false,
      depth: true,
      stencil: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0c10);
    this.scene.fog = new THREE.FogExp2(0x0a0c10, 0.016);

    this.camera = new THREE.PerspectiveCamera(75, width / height, 0.08, 300);
    this.camera.position.set(0, 2, -60);
    this.scene.add(this.camera);

    this.callbacks.onLoadingProgress?.(25, 'Configuring Lighting & Shadows...');
    // Ambient & Directional Lights
    this.hemiLight = new THREE.HemisphereLight(0x445566, 0x111122, 0.45);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff0dd, 0.9);
    this.dirLight.position.set(40, 70, -30);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 160;
    this.dirLight.shadow.camera.left = -60;
    this.dirLight.shadow.camera.right = 60;
    this.dirLight.shadow.camera.top = 60;
    this.dirLight.shadow.camera.bottom = -60;
    this.scene.add(this.dirLight);

    // Player Flashlight
    this.flashlight = new THREE.SpotLight(0xffffff, 4.2, 50, Math.PI / 5.5, 0.35, 1.2);
    this.flashlight.position.set(0.2, -0.15, 0.1);
    this.flashlight.target.position.set(0, 0, -25);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlight.target);

    this.callbacks.onLoadingProgress?.(45, 'Generating Open-World Outpost...');
    // Build World Geometry (uses InstancedMesh for trees/boulders/barricades)
    const worldData = buildOpenWorld(this.scene);
    this.lootCrates = worldData.lootCrates;
    this.burningBarrels = worldData.burningBarrels;
    this.radioTowerBeacon = worldData.radioTowerBeacon;

    // Outpost Generator Core
    this.generatorMesh = createGeneratorCore();
    this.generatorMesh.position.set(0, getTerrainHeight(0, 0), 0);
    this.scene.add(this.generatorMesh);

    this.callbacks.onLoadingProgress?.(60, 'Initializing Ballistics & Object Pools...');
    // Ballistics
    this.ballistics = createBallistics(this.scene);

    // Zombie Object Pool: Pre-allocate 35 zombies to guarantee zero GC during gameplay
    const zombiePoolSpecs: { type: ZombieType; count: number }[] = [
      { type: 'walker', count: 18 },
      { type: 'runner', count: 8 },
      { type: 'crawler', count: 5 },
      { type: 'brute', count: 3 },
      { type: 'overlord', count: 1 },
    ];

    let zIdCounter = 1;
    for (const spec of zombiePoolSpecs) {
      for (let k = 0; k < spec.count; k++) {
        const mesh = createZombieModel(spec.type);
        mesh.visible = false;
        mesh.position.set(0, -100, 0);
        this.scene.add(mesh);

        this.zombiePool.push({
          id: `z_pool_${zIdCounter++}`,
          poolIndex: zIdCounter,
          type: spec.type,
          health: 100,
          maxHealth: 100,
          speed: 2.2,
          damage: 15,
          attackRange: spec.type === 'overlord' ? 3.4 : spec.type === 'brute' ? 2.6 : 2.0,
          attackCooldown: spec.type === 'runner' ? 0.9 : 1.4,
          timeSinceLastAttack: 0,
          position: { x: 0, y: -100, z: 0 },
          velocity: { x: 0, y: 0, z: 0 },
          targetOffset: { x: 0, z: 0 },
          active: false,
          rotationY: 0,
          state: 'dead',
          stateTimer: 0,
          meshGroup: mesh,
        });
      }
    }

    this.callbacks.onLoadingProgress?.(80, 'Assembling Weapon Viewmodels...');
    // Setup Viewmodel Rig
    this.setupViewmodelRig();

    // Select initial weapon
    this.switchWeapon(0);

    // Apply Graphics Quality Settings
    this.applyGraphicsQuality(this.settings.graphicsQuality);

    this.callbacks.onLoadingProgress?.(95, 'Binding Controls & Audio...');
    this.setupEventListeners();

    this.callbacks.onLoadingProgress?.(100, 'Deployment Ready.');

    this.benchmarkStartTime = performance.now();
    this.startLoop();
  }

  // --- GRAPHICS QUALITY PRESETS & BENCHMARK ---
  public applyGraphicsQuality(quality: 'low' | 'medium' | 'high' | 'auto') {
    this.settings.graphicsQuality = quality;

    if (quality === 'auto') {
      this.benchmarkComplete = false;
      this.benchmarkStartTime = performance.now();
      this.benchmarkFrameCount = 0;
      return;
    }

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    if (quality === 'low') {
      this.renderer.setPixelRatio(0.75);
      this.renderer.setSize(w, h);
      this.renderer.shadowMap.enabled = false;
      this.dirLight.castShadow = false;
      this.scene.fog = new THREE.Fog(0x0a0c10, 25, 90);
      this.ballistics.setParticleQuality('low');
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(0.9);
      this.renderer.setSize(w, h);
      this.renderer.shadowMap.enabled = true;
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.width = 512;
      this.dirLight.shadow.mapSize.height = 512;
      this.scene.fog = new THREE.FogExp2(0x0a0c10, 0.018);
      this.ballistics.setParticleQuality('medium');
    } else {
      // High
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      this.renderer.setSize(w, h);
      this.renderer.shadowMap.enabled = true;
      this.dirLight.castShadow = true;
      this.dirLight.shadow.mapSize.width = 1024;
      this.dirLight.shadow.mapSize.height = 1024;
      this.scene.fog = new THREE.FogExp2(0x0a0c10, 0.014);
      this.ballistics.setParticleQuality('high');
    }
  }

  private updateAutoGraphics(dt: number) {
    if (this.settings.graphicsQuality !== 'auto') return;

    if (!this.benchmarkComplete) {
      this.benchmarkFrameCount++;
      const elapsedMs = performance.now() - this.benchmarkStartTime;
      if (elapsedMs >= 5000) {
        this.benchmarkComplete = true;
        const avgFps = (this.benchmarkFrameCount / elapsedMs) * 1000;
        if (avgFps < 38) {
          this.applyGraphicsQuality('low');
          this.settings.graphicsQuality = 'auto'; // Keep auto tag
        } else if (avgFps < 52) {
          this.applyGraphicsQuality('medium');
          this.settings.graphicsQuality = 'auto';
        } else {
          this.applyGraphicsQuality('high');
          this.settings.graphicsQuality = 'auto';
        }
      }
      return;
    }

    // Dynamic adjustment every 6 seconds if under severe lag
    this.dynamicAdjustmentTimer += dt;
    if (this.dynamicAdjustmentTimer > 6.0) {
      this.dynamicAdjustmentTimer = 0;
      if (this.currentFps < 30) {
        this.renderer.setPixelRatio(0.7);
        this.renderer.shadowMap.enabled = false;
        this.dirLight.castShadow = false;
      } else if (this.currentFps > 55) {
        this.renderer.setPixelRatio(1.0);
      }
    }
  }

  // --- VIEWMODEL RIG ---
  private setupViewmodelRig() {
    this.fpsRig = new THREE.Group();
    this.fpsRig.position.set(0.24, -0.26, -0.42);
    this.camera.add(this.fpsRig);

    // Muzzle Flash Sprite
    const flashTex = createMuzzleFlashTexture();
    const flashMat = new THREE.SpriteMaterial({
      map: flashTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0,
    });
    this.muzzleFlashSprite = new THREE.Sprite(flashMat);
    this.muzzleFlashSprite.scale.set(0.35, 0.35, 0.35);
    this.muzzleFlashSprite.position.set(0, 0.06, -0.65);
    this.fpsRig.add(this.muzzleFlashSprite);

    // Muzzle Flash PointLight
    this.muzzleFlashLight = new THREE.PointLight(0xffa500, 0, 8);
    this.muzzleFlashLight.position.set(0, 0.06, -0.6);
    this.fpsRig.add(this.muzzleFlashLight);
  }

  public rebuildViewmodel() {
    if (!this.fpsRig) return;

    for (let i = this.fpsRig.children.length - 1; i >= 0; i--) {
      const child = this.fpsRig.children[i];
      if (child !== this.muzzleFlashSprite && child !== this.muzzleFlashLight) {
        this.fpsRig.remove(child);
      }
    }

    const currentWepId = this.weapons[this.currentWeaponIndex];
    const userAttach = this.attachments[currentWepId] || DEFAULT_ATTACHMENTS[currentWepId];
    const weaponModel = createFirstPersonWeapon(currentWepId, userAttach);
    this.fpsRig.add(weaponModel);
  }

  // --- WEAPON MANAGEMENT ---
  public switchWeapon(index: number) {
    if (index < 0 || index >= this.weapons.length) return;
    this.currentWeaponIndex = index;
    const wepId = this.weapons[index];

    const currentUpgrade = this.weaponUpgradeTiers[wepId] || {
      damage: 0,
      fireRate: 0,
      magSize: 0,
      reloadSpeed: 0,
      recoil: 0,
      accuracy: 0,
    };

    const userAttach = this.attachments[wepId] || DEFAULT_ATTACHMENTS[wepId];
    const baseStats = WEAPON_REGISTRY[wepId];
    const modified = calculateModifiedStats(baseStats, userAttach, currentUpgrade);
    this.currentWeaponRuntime = {
      ...modified,
      currentMag: modified.magCapacity,
      reserveAmmo: modified.reserveAmmoMax,
      isReloading: false,
      reloadProgress: 0,
      attachments: userAttach,
    };

    soundEngine.playWeaponAction(wepId, 'swap');
    this.rebuildViewmodel();
    this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);
  }

  public setEquippedWeapons(weaponList: WeaponId[]) {
    if (weaponList.length > 0) {
      this.weapons = weaponList;
      this.switchWeapon(0);
    }
  }

  public setWeaponAttachments(weaponId: WeaponId, attachments: WeaponAttachments) {
    this.attachments[weaponId] = attachments;
    if (this.weapons[this.currentWeaponIndex] === weaponId) {
      this.switchWeapon(this.currentWeaponIndex);
    }
  }

  public setWeaponUpgradeTiers(tiers: Record<WeaponId, Record<WeaponUpgradeCategory, number>>) {
    this.weaponUpgradeTiers = tiers;
    if (this.currentWeaponRuntime) {
      this.switchWeapon(this.currentWeaponIndex);
    }
  }

  // --- GAME MODE SETUP & LIFECYCLE ---
  public startMode(mode: GameMode, difficultyMultiplier: number = 1.0) {
    this.currentMode = mode;
    this.gameState = 'playing';
    this.callbacks.onGameStateChange('playing');

    // Reset player session stats
    this.playerStats.kills = 0;
    this.playerStats.headshots = 0;
    this.playerStats.score = 0;
    this.playerStats.wave = 1;
    this.playerStats.elapsedTime = 0;
    this.playerStats.totalShots = 0;
    this.playerStats.shotsHit = 0;
    this.playerStats.mode = mode;
    this.playerLivesRemaining = 2;

    // Reset mode specifics
    this.keycardFound = false;
    this.radioActivated = false;
    this.extractionActive = false;
    this.extractionTimer = 0;
    this.alarmLevel = 0;
    this.dataDrivesCollected = 0;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboMultiplier = 1.0;
    this.currentModifier = null;
    this.isWaveIntermission = false;
    this.intermissionTimer = 0;
    this.outpostWave = 1;
    this.generatorHp = 1000;
    this.maxGeneratorHp = 1000;

    // Return all pooled zombies to inactive
    this.clearAllZombies();
    this.clearAllDrops();

    // Mode specific setups
    if (mode === 'extraction') {
      this.playerPos.set(0, getTerrainHeight(0, -60) + 1.8, -60);
      this.modeTimer = 600; // 10 minute limit
      this.spawnZombieWave(10);
    } else if (mode === 'outpost_defense') {
      this.playerPos.set(0, getTerrainHeight(0, 0) + 1.8, 8);
      this.outpostWave = 1;
      this.spawnOutpostWave(1);
      this.callbacks.onGeneratorHpChange?.(this.generatorHp, this.maxGeneratorHp);
    } else if (mode === 'night_stalker') {
      this.playerPos.set(-70, getTerrainHeight(-70, -70) + 1.8, -70);
      this.modeTimer = 480;
      this.spawnZombieWave(8);
      this.callbacks.onAlarmChange?.(this.alarmLevel);
      this.callbacks.onDataDrivesChange?.(0, this.totalDataDrives);
    } else if (mode === 'cqb_blitz') {
      this.playerPos.set(0, getTerrainHeight(0, -30) + 1.8, -30);
      this.modeTimer = 240; // 4 minutes
      this.spawnZombieWave(14);
    } else if (mode === 'endless') {
      this.playerPos.set(0, getTerrainHeight(0, -40) + 1.8, -40);
      this.playerStats.wave = 1;
      this.spawnZombieWave(6);
    }

    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  private clearAllZombies() {
    for (let i = 0; i < this.zombiePool.length; i++) {
      const z = this.zombiePool[i];
      z.state = 'dead';
      z.meshGroup.visible = false;
      z.position.y = -100;
      z.meshGroup.position.set(0, -100, 0);
    }
  }

  private clearAllDrops() {
    for (const drop of this.activeDrops) {
      this.scene.remove(drop.mesh);
    }
    this.activeDrops = [];
  }

  // --- ZOMBIE OBJECT POOL SPAWNING ---
  public spawnZombieWave(count: number, forceType?: ZombieType) {
    const maxActive =
      this.settings.graphicsQuality === 'low'
        ? 15
        : this.settings.graphicsQuality === 'medium'
        ? 25
        : 35;

    const currentActive = this.zombiePool.filter((z) => z.state !== 'dead').length;
    const canSpawn = Math.min(count, maxActive - currentActive);
    if (canSpawn <= 0) return;

    for (let i = 0; i < canSpawn; i++) {
      let desiredType: ZombieType = forceType || 'walker';
      if (!forceType) {
        const rand = Math.random();
        if (rand > 0.88) desiredType = 'brute';
        else if (rand > 0.58) desiredType = 'runner';
        else if (rand > 0.42) desiredType = 'crawler';
      }

      // Find an available inactive zombie matching desired type (or fallback to any inactive)
      let candidate: ZombieInstance | null = null;
      for (let k = 0; k < this.zombiePool.length; k++) {
        const z = this.zombiePool[k];
        if (z.state === 'dead' && z.type === desiredType) {
          candidate = z;
          break;
        }
      }
      if (!candidate) {
        for (let k = 0; k < this.zombiePool.length; k++) {
          if (this.zombiePool[k].state === 'dead' && this.zombiePool[k].type !== 'overlord') {
            candidate = this.zombiePool[k];
            break;
          }
        }
      }
      if (!candidate) continue;

      // Position along perimeter
      const angle = Math.random() * Math.PI * 2;
      const dist = 35 + Math.random() * 45;
      const x = this.playerPos.x + Math.cos(angle) * dist;
      const z = this.playerPos.z + Math.sin(angle) * dist;
      const y = getTerrainHeight(x, z);

      let hp = 100;
      let spd = 2.4;
      let dmg = 15;

      if (candidate.type === 'overlord') {
        hp = 1200;
        spd = 1.9;
        dmg = 50;
      } else if (candidate.type === 'brute') {
        hp = 380;
        spd = 1.6;
        dmg = 35;
      } else if (candidate.type === 'runner') {
        hp = 75;
        spd = 4.8;
        dmg = 18;
      } else if (candidate.type === 'crawler') {
        hp = 60;
        spd = 2.0;
        dmg = 12;
      }

      // Apply Endless Modifiers if active
      if (this.currentModifier === 'Sprint Frenzy') spd *= 1.35;
      if (this.currentModifier === 'Double Damage') dmg *= 2.0;

      candidate.health = hp;
      candidate.maxHealth = hp;
      candidate.speed = spd;
      candidate.damage = dmg;
      candidate.state = 'chase';
      candidate.stateTimer = 0;
      candidate.timeSinceLastAttack = 0;
      candidate.position.x = x;
      candidate.position.y = y;
      candidate.position.z = z;

      candidate.meshGroup.position.set(x, y, z);
      candidate.meshGroup.visible = true;
    }
  }

  public spawnOutpostWave(waveNum: number) {
    this.outpostWave = waveNum;
    this.playerStats.wave = waveNum;

    if (waveNum === 5) {
      // Wave 5: Brute Boss
      this.spawnZombieWave(1, 'brute');
      this.spawnZombieWave(10, 'walker');
      this.callbacks.onKillfeed({
        id: `kf_${Date.now()}`,
        text: 'WARNING: OUTPOST BREACH DETECTED - BRUTE INCOMING!',
        isHeadshot: false,
        weaponName: 'ALERT',
        time: Date.now(),
      });
    } else if (waveNum === 10) {
      // Wave 10: Overlord Mega-Boss
      this.spawnZombieWave(1, 'overlord');
      this.spawnZombieWave(12, 'runner');
      this.callbacks.onKillfeed({
        id: `kf_${Date.now()}`,
        text: 'OVERLORD DETECTED: PROTECT THE CORE AT ALL COSTS!',
        isHeadshot: false,
        weaponName: 'BOSS',
        time: Date.now(),
      });
    } else {
      this.spawnZombieWave(6 + waveNum * 2);
    }
  }

  // --- ZOMBIE LOOT DROPS (Ammo, Health, Coins) ---
  private spawnZombieDrop(pos: THREE.Vector3) {
    const roll = Math.random();
    if (roll > 0.45) return; // 45% drop rate

    const typeRoll = Math.random();
    let type: 'ammo' | 'health' | 'coins' = 'ammo';
    let val = 30;

    if (typeRoll > 0.65) {
      type = 'coins';
      val = Math.floor(Math.random() * 40) + 25;
    } else if (typeRoll > 0.35) {
      type = 'health';
      val = 25;
    }

    const mesh = createDropPickupModel(type);
    mesh.position.set(pos.x, getTerrainHeight(pos.x, pos.z) + 0.35, pos.z);
    this.scene.add(mesh);

    this.activeDrops.push({
      id: `drop_${Date.now()}_${Math.random()}`,
      type,
      value: val,
      position: { x: pos.x, y: mesh.position.y, z: pos.z },
      life: 0,
      maxLife: 20.0,
      lifeTime: 0,
      maxLifeTime: 20.0,
      alive: true,
      mesh,
    });
  }

  private updateDrops(dt: number) {
    for (let i = this.activeDrops.length - 1; i >= 0; i--) {
      const drop = this.activeDrops[i];
      drop.lifeTime = (drop.lifeTime || 0) + dt;
      drop.life = drop.lifeTime;

      // Spin & Bob
      drop.mesh.rotation.y += dt * 2.5;
      drop.mesh.position.y =
        getTerrainHeight(drop.position.x, drop.position.z) +
        0.35 +
        Math.sin(drop.lifeTime * 4) * 0.1;

      // Check distance to player
      const dist = Math.hypot(
        this.playerPos.x - drop.position.x,
        this.playerPos.z - drop.position.z
      );

      if (dist < 2.0) {
        // Collect!
        if (drop.type === 'ammo') {
          this.currentWeaponRuntime.reserveAmmo = Math.min(
            this.currentWeaponRuntime.reserveAmmoMax,
            this.currentWeaponRuntime.reserveAmmo + drop.value
          );
          soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'reload');
          this.callbacks.onKillfeed({
            id: `kf_${Date.now()}`,
            text: `+${drop.value} AMMO REPLENISHED`,
            isHeadshot: false,
            weaponName: 'SUPPLY',
            time: Date.now(),
          });
        } else if (drop.type === 'health') {
          this.playerStats.health = Math.min(
            this.playerStats.maxHealth,
            this.playerStats.health + drop.value
          );
          soundEngine.playMedkitUse();
          this.callbacks.onKillfeed({
            id: `kf_${Date.now()}`,
            text: `+${drop.value} HEALTH RESTORED`,
            isHeadshot: false,
            weaponName: 'MEDIC',
            time: Date.now(),
          });
        } else if (drop.type === 'coins') {
          this.playerStats.score += drop.value * 2;
          this.callbacks.onKillfeed({
            id: `kf_${Date.now()}`,
            text: `+${drop.value} COINS ACQUIRED`,
            isHeadshot: false,
            weaponName: 'BOUNTY',
            time: Date.now(),
          });
        }

        this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);
        this.callbacks.onPlayerStatsChange(this.playerStats);

        this.scene.remove(drop.mesh);
        this.activeDrops.splice(i, 1);
        continue;
      }

      if ((drop.lifeTime || 0) >= (drop.maxLifeTime || 20)) {
        this.scene.remove(drop.mesh);
        this.activeDrops.splice(i, 1);
      }
    }
  }

  // --- SHOOTING & WEAPON ACTIONS ---
  public shoot() {
    if (this.gameState !== 'playing') return;
    if (this.currentWeaponRuntime.isReloading) return;
    if (this.currentWeaponRuntime.currentMag <= 0) {
      soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'dry');
      this.reload();
      return;
    }

    const fireInterval = 60 / this.currentWeaponRuntime.fireRateRPM;
    if (this.timeSinceLastShot < fireInterval) return;

    this.timeSinceLastShot = 0;
    this.currentWeaponRuntime.currentMag--;
    this.playerStats.totalShots = (this.playerStats.totalShots || 0) + 1;

    // Mode-specific noise in stealth mode
    if (this.currentMode === 'night_stalker') {
      const isSuppressed = this.currentWeaponRuntime.attachments.muzzle === 'suppressor';
      const noise = isSuppressed ? 3 : 18;
      this.alarmLevel = Math.min(100, this.alarmLevel + noise);
      this.callbacks.onAlarmChange?.(this.alarmLevel);
    }

    soundEngine.playWeaponShot(
      this.weapons[this.currentWeaponIndex],
      this.currentWeaponRuntime.attachments.muzzle === 'suppressor'
    );

    // Muzzle flash FX
    if (this.muzzleFlashSprite && this.muzzleFlashLight) {
      (this.muzzleFlashSprite.material as THREE.SpriteMaterial).opacity = 1;
      this.muzzleFlashLight.intensity = 5.0;
      this.muzzleFlashTime = 0.04;
    }

    // Viewmodel Recoil impulse
    const recoil = this.currentWeaponRuntime.recoilVertical;
    this.recoilPitch += 0.018 * recoil;
    this.recoilYaw += (Math.random() - 0.5) * 0.012 * recoil;
    this.recoilZ += 0.04;
    this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.012);

    // Camera ray direction
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    const origin = this.camera.position.clone().addScaledVector(camDir, 0.4);

    const isPellet = this.weapons[this.currentWeaponIndex] === 'spas12';
    const isEnergy = this.weapons[this.currentWeaponIndex] === 'plasma_arc';
    const pellets = isPellet ? 8 : 1;

    const baseSpread = this.currentWeaponRuntime.hipfireSpread;
    const spread = this.playerStats.isAiming ? this.currentWeaponRuntime.adsSpread : baseSpread;

    for (let p = 0; p < pellets; p++) {
      this.ballistics.spawnBullet(
        origin,
        camDir,
        this.currentWeaponRuntime.muzzleVelocity,
        isPellet
          ? this.currentWeaponRuntime.baseDamage / 4.5
          : this.currentWeaponRuntime.baseDamage,
        this.currentWeaponRuntime.headshotMultiplier,
        this.currentWeaponRuntime.effectiveRange,
        spread,
        isPellet,
        isEnergy
      );
    }

    this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);
  }

  public reload() {
    if (this.currentWeaponRuntime.isReloading) return;
    if (this.currentWeaponRuntime.reserveAmmo <= 0) return;
    if (this.currentWeaponRuntime.currentMag >= this.currentWeaponRuntime.magCapacity)
      return;

    this.currentWeaponRuntime.isReloading = true;
    soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'reload');
    this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);

    setTimeout(() => {
      const needed =
        this.currentWeaponRuntime.magCapacity - this.currentWeaponRuntime.currentMag;
      const toLoad = Math.min(needed, this.currentWeaponRuntime.reserveAmmo);

      this.currentWeaponRuntime.currentMag += toLoad;
      this.currentWeaponRuntime.reserveAmmo -= toLoad;
      this.currentWeaponRuntime.isReloading = false;

      this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);
    }, this.currentWeaponRuntime.reloadTime * 1000);
  }

  public melee() {
    if (this.isMeleeSlashing) return;
    this.isMeleeSlashing = true;
    this.meleeTimer = 0.45;

    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    this.ballistics.performKnifeSlash(
      this.camera.position,
      camDir,
      this.zombiePool,
      (z, dmg, isHeadshot) => {
        soundEngine.playHitmarker(isHeadshot);
        this.callbacks.onHitmarker(isHeadshot);
      },
      (z, isHeadshot, hitPos) => {
        this.handleZombieKill(z, isHeadshot, hitPos);
      }
    );
  }

  public throwGrenade() {
    if (this.playerStats.grenades <= 0 || this.grenadeCooldown > 0) return;
    this.playerStats.grenades--;
    this.grenadeCooldown = 1.4;

    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    const origin = this.camera.position.clone().addScaledVector(camDir, 0.5);
    this.ballistics.throwGrenade(origin, camDir);
    soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'dry');

    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  public useMedkit() {
    if (this.playerStats.medkits <= 0 || this.playerStats.health >= this.playerStats.maxHealth)
      return;
    this.playerStats.medkits--;
    this.playerStats.health = Math.min(
      this.playerStats.maxHealth,
      this.playerStats.health + 50
    );
    soundEngine.playMedkitUse();
    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  public useArmorPlate() {
    if (this.playerStats.armorPlates <= 0 || this.playerStats.armor >= this.playerStats.maxArmor)
      return;
    this.playerStats.armorPlates--;
    this.playerStats.armor = Math.min(this.playerStats.maxArmor, this.playerStats.armor + 50);
    soundEngine.playMedkitUse();
    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  public toggleFlashlight() {
    if (!this.flashlight) return;
    this.playerStats.flashlightOn = !this.playerStats.flashlightOn;
    this.flashlight.visible = this.playerStats.flashlightOn;
    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  public toggleThermal() {
    this.thermalActive = !this.thermalActive;
    this.callbacks.onThermalToggle?.(this.thermalActive);
    soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'swap');
  }

  // --- ZOMBIE KILL & REWARD HANDLING ---
  private handleZombieKill(z: ZombieInstance, isHeadshot: boolean, hitPos: THREE.Vector3) {
    this.playerStats.kills++;
    if (isHeadshot) this.playerStats.headshots++;
    this.playerStats.shotsHit = (this.playerStats.shotsHit || 0) + 1;

    // CQB Combo Meter
    this.comboCount++;
    this.comboTimer = 3.5;
    this.comboMultiplier = Math.min(5.0, 1.0 + (this.comboCount - 1) * 0.5);
    this.callbacks.onComboChange?.(this.comboCount, this.comboMultiplier, this.comboTimer);

    if (this.currentMode === 'cqb_blitz') {
      this.modeTimer += 3.0; // +3 seconds per kill in Blitz!
    }

    const baseScore = isHeadshot ? 150 : 100;
    const finalScore = Math.round(baseScore * this.comboMultiplier);
    this.playerStats.score += finalScore;

    soundEngine.playZombieSound('death');
    this.callbacks.onHitmarker(isHeadshot, true);

    this.spawnZombieDrop(hitPos);

    this.callbacks.onKillfeed({
      id: `kf_${Date.now()}_${Math.random()}`,
      text: `ELIMINATED: ${z.type.toUpperCase()}${isHeadshot ? ' [HEADSHOT]' : ''}`,
      isHeadshot,
      weaponName: this.currentWeaponRuntime.name,
      time: Date.now(),
    });
    this.callbacks.onPlayerStatsChange(this.playerStats);
  }

  // --- MATCH END & SUMMARIES ---
  public endMatch(result: 'victory' | 'defeat' | 'time_up') {
    this.gameState = result === 'victory' ? 'victory' : 'game_over';
    this.callbacks.onGameStateChange(this.gameState);

    const shots = Math.max(1, this.playerStats.totalShots || 1);
    const hits = this.playerStats.shotsHit || this.playerStats.kills;
    const accuracy = Math.min(100, Math.round((hits / shots) * 100));

    // Star calculation
    let stars = 1;
    if (result === 'victory') {
      stars = 2;
      if (this.playerStats.health >= 70 && accuracy >= 40) stars = 3;
    }

    // Rewards
    const completionMult = result === 'victory' ? 1.0 : 0.35;
    const xpEarned = Math.round(
      (this.playerStats.kills * 40 +
        this.playerStats.headshots * 30 +
        (result === 'victory' ? 600 : 150)) *
        completionMult
    );
    const coinsEarned = Math.round(
      (this.playerStats.kills * 15 +
        this.playerStats.headshots * 10 +
        (result === 'victory' ? 400 : 80)) *
        completionMult
    );

    const summary: MatchSummary = {
      result,
      victory: result === 'victory',
      reason: result === 'victory' ? 'victory' : result === 'time_up' ? 'timeout' : 'defeat',
      mode: this.currentMode,
      kills: this.playerStats.kills,
      headshots: this.playerStats.headshots,
      accuracy,
      timeSeconds: Math.round(this.playerStats.elapsedTime || 0),
      timeElapsed: Math.round(this.playerStats.elapsedTime || 0),
      xpGained: xpEarned,
      xpEarned,
      coinsGained: coinsEarned,
      coinsEarned,
      stars,
      score: this.playerStats.score,
    };

    this.callbacks.onMatchSummary?.(summary);
  }

  // --- PLAYER & MOVEMENT UPDATE ---
  private updatePlayer(dt: number) {
    // Gamepad input polling
    this.pollGamepad();

    const forward = (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const strafe = (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);

    const isSprintKey = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
    const isCrouchKey = this.keys['KeyC'] || this.keys['ControlLeft'];

    this.playerStats.isCrouching = isCrouchKey;

    if (isSprintKey && forward > 0 && !this.playerStats.isAiming && this.playerStats.stamina > 5) {
      this.playerStats.isSprinting = true;
      this.playerStats.stamina = Math.max(0, this.playerStats.stamina - dt * 22);

      // Noise raises alarm in stealth mode
      if (this.currentMode === 'night_stalker') {
        this.alarmLevel = Math.min(100, this.alarmLevel + dt * 6);
        this.callbacks.onAlarmChange?.(this.alarmLevel);
      }
    } else {
      this.playerStats.isSprinting = false;
      this.playerStats.stamina = Math.min(
        this.playerStats.maxStamina,
        this.playerStats.stamina + dt * 14
      );
    }

    let moveSpeed = this.playerStats.isSprinting ? 7.6 : 4.4;
    if (this.playerStats.isCrouching) moveSpeed = 2.4;
    if (this.playerStats.isAiming) moveSpeed = 2.8;

    const camYaw = this.yaw;
    const sinYaw = Math.sin(camYaw);
    const cosYaw = Math.cos(camYaw);

    const dirX = -sinYaw * forward + cosYaw * strafe;
    const dirZ = -cosYaw * forward - sinYaw * strafe;
    const dirLen = Math.hypot(dirX, dirZ);

    if (dirLen > 0.01) {
      this.playerVel.x = (dirX / dirLen) * moveSpeed;
      this.playerVel.z = (dirZ / dirLen) * moveSpeed;

      this.footstepTimer += dt * (this.playerStats.isSprinting ? 2.8 : 1.8);
      if (this.footstepTimer > 1.0) {
        this.footstepTimer = 0;
        soundEngine.playFootstep();
      }

      this.walkBobTimer += dt * (this.playerStats.isSprinting ? 14 : 9);
    } else {
      this.playerVel.x *= 0.65;
      this.playerVel.z *= 0.65;
    }

    // Apply movement
    this.playerPos.x += this.playerVel.x * dt;
    this.playerPos.z += this.playerVel.z * dt;

    // Boundary clamp
    this.playerPos.x = Math.max(-145, Math.min(145, this.playerPos.x));
    this.playerPos.z = Math.max(-145, Math.min(145, this.playerPos.z));

    const terrainY = getTerrainHeight(this.playerPos.x, this.playerPos.z);
    const targetHeight = this.playerStats.isCrouching ? 1.1 : 1.8;
    this.playerPos.y = terrainY + targetHeight;

    // Smooth Recoil recovery
    this.recoilPitch = THREE.MathUtils.lerp(this.recoilPitch, 0, dt * 16);
    this.recoilYaw = THREE.MathUtils.lerp(this.recoilYaw, 0, dt * 16);
    this.recoilZ = THREE.MathUtils.lerp(this.recoilZ, 0, dt * 14);

    // Camera Positioning
    const finalPitch = THREE.MathUtils.clamp(
      this.pitch + this.recoilPitch,
      -Math.PI / 2.15,
      Math.PI / 2.15
    );
    const finalYaw = this.yaw + this.recoilYaw;

    this.camera.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = finalYaw;
    this.camera.rotation.x = finalPitch;

    // Viewmodel Weapon Sway & Bob
    if (this.fpsRig) {
      const bobAmount = dirLen > 0.01 ? 0.008 : 0.0015;
      const bobX = Math.cos(this.walkBobTimer * 0.5) * bobAmount;
      const bobY = Math.sin(this.walkBobTimer) * bobAmount;

      const baseRigZ = this.playerStats.isAiming ? -0.32 : -0.42;
      const baseRigX = this.playerStats.isAiming ? 0 : 0.24;
      const baseRigY = this.playerStats.isAiming ? -0.16 : -0.26;

      this.fpsRig.position.x = THREE.MathUtils.lerp(
        this.fpsRig.position.x,
        baseRigX + bobX,
        dt * 15
      );
      this.fpsRig.position.y = THREE.MathUtils.lerp(
        this.fpsRig.position.y,
        baseRigY + bobY,
        dt * 15
      );
      this.fpsRig.position.z = THREE.MathUtils.lerp(
        this.fpsRig.position.z,
        baseRigZ + this.recoilZ,
        dt * 20
      );
    }

    // Muzzle Flash Fading
    if (this.muzzleFlashSprite && this.muzzleFlashLight) {
      if (this.muzzleFlashTime > 0) {
        this.muzzleFlashTime -= dt;
        if (this.muzzleFlashTime <= 0) {
          (this.muzzleFlashSprite.material as THREE.SpriteMaterial).opacity = 0;
          this.muzzleFlashLight.intensity = 0;
        }
      }
    }

    // CQB Combo Timer decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 0;
        this.comboMultiplier = 1.0;
        this.callbacks.onComboChange?.(0, 1.0, 0);
      }
    }
  }

  // --- GAMEPAD POLLING ---
  private pollGamepad() {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (!gamepads || !gamepads[0]) return;
    const gp = gamepads[0];
    if (!gp) return;

    const deadzone = 0.18;
    // Left Stick: Movement
    const lx = Math.abs(gp.axes[0]) > deadzone ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1]) > deadzone ? gp.axes[1] : 0;
    this.keys['KeyD'] = lx > 0.3;
    this.keys['KeyA'] = lx < -0.3;
    this.keys['KeyS'] = ly > 0.3;
    this.keys['KeyW'] = ly < -0.3;

    // Right Stick: Look
    const rx = Math.abs(gp.axes[2]) > deadzone ? gp.axes[2] : 0;
    const ry = Math.abs(gp.axes[3]) > deadzone ? gp.axes[3] : 0;
    const padSens = this.settings.mouseSensitivity || 1.0;
    this.yaw -= rx * padSens * 0.04;
    this.pitch -= ry * padSens * 0.04;

    // Triggers: RT (shoot), LT (aim)
    if (gp.buttons[7] && gp.buttons[7].pressed) {
      this.shoot();
    }
    this.playerStats.isAiming = Boolean(gp.buttons[6] && gp.buttons[6].pressed);

    // Buttons
    if (gp.buttons[2] && gp.buttons[2].pressed) this.reload(); // X
    if (gp.buttons[1] && gp.buttons[1].pressed) this.melee(); // B
    if (gp.buttons[4] && gp.buttons[4].pressed) this.throwGrenade(); // LB
    if (gp.buttons[3] && gp.buttons[3].pressed) {
      // Y - Switch weapon
      const nextIdx = (this.currentWeaponIndex + 1) % this.weapons.length;
      this.switchWeapon(nextIdx);
    }
  }

  // --- ZOMBIE AI & SPATIAL CULLING ---
  private updateZombies(dt: number) {
    const pX = this.playerPos.x;
    const pZ = this.playerPos.z;
    const frame = this.frameCount;

    let activeCount = 0;

    for (let i = 0; i < this.zombiePool.length; i++) {
      const z = this.zombiePool[i];
      if (z.state === 'dead') continue;
      activeCount++;

      const dx = pX - z.position.x;
      const dz = pZ - z.position.z;
      const dist = Math.hypot(dx, dz);
      z.distanceToPlayer = dist;

      // Distance AI throttling: update far zombies every 4 frames
      if (dist > 120) {
        if (frame % 4 !== i % 4) continue;
      } else if (dist > 60) {
        if (frame % 2 !== i % 2) continue;
      }

      z.timeSinceLastAttack += dt;

      // In Outpost Defense mode, zombies may prioritize the Generator Core!
      let targetX = pX;
      let targetZ = pZ;
      let isTargetingCore = false;

      if (this.currentMode === 'outpost_defense') {
        const distToCore = Math.hypot(z.position.x, z.position.z);
        if (distToCore < dist * 0.85) {
          targetX = 0;
          targetZ = 0;
          isTargetingCore = true;
        }
      }

      const toTarX = targetX - z.position.x;
      const toTarZ = targetZ - z.position.z;
      const tarDist = Math.hypot(toTarX, toTarZ);

      z.rotationY = Math.atan2(toTarX, toTarZ);
      z.meshGroup.rotation.y = z.rotationY;

      if (tarDist <= z.attackRange) {
        if (z.timeSinceLastAttack >= z.attackCooldown) {
          z.timeSinceLastAttack = 0;
          soundEngine.playZombieSound('attack');

          if (isTargetingCore) {
            // Attack Generator Core!
            this.generatorHp = Math.max(0, this.generatorHp - z.damage * 1.5);
            this.callbacks.onGeneratorHpChange?.(this.generatorHp, this.maxGeneratorHp);
            soundEngine.playHurt();
            if (this.generatorHp <= 0) {
              this.endMatch('defeat');
              return;
            }
          } else {
            // Attack Player!
            const rawDmg = z.damage;
            if (this.playerStats.armor > 0) {
              const absorbed = Math.min(this.playerStats.armor, rawDmg * 0.7);
              this.playerStats.armor -= absorbed;
              this.playerStats.health -= rawDmg - absorbed;
            } else {
              this.playerStats.health -= rawDmg;
            }

            soundEngine.playHurt();
            this.cameraShakeIntensity = 0.05;
            this.callbacks.onPlayerDamage({ x: z.position.x, z: z.position.z });
            this.callbacks.onPlayerStatsChange(this.playerStats);

            if (this.playerStats.health <= 0) {
              if (this.currentMode === 'extraction' && this.playerLivesRemaining > 0) {
                // Respawn
                this.playerLivesRemaining--;
                this.playerStats.health = 100;
                this.playerPos.set(0, getTerrainHeight(0, -60) + 1.8, -60);
                this.callbacks.onKillfeed({
                  id: `kf_${Date.now()}`,
                  text: `TACTICAL RESPAWN! (${this.playerLivesRemaining} LIVES LEFT)`,
                  isHeadshot: false,
                  weaponName: 'REDEPLOY',
                  time: Date.now(),
                });
                this.callbacks.onPlayerStatsChange(this.playerStats);
              } else {
                this.endMatch('defeat');
                return;
              }
            }
          }
        }
      } else {
        const moveStep = z.speed * dt;
        z.position.x += (toTarX / tarDist) * moveStep;
        z.position.z += (toTarZ / tarDist) * moveStep;
        z.position.y = getTerrainHeight(z.position.x, z.position.z);

        z.meshGroup.position.set(z.position.x, z.position.y, z.position.z);

        // Animate joints if within 75m
        if (dist <= 75) {
          const walkCycle = Date.now() * 0.008 * (z.speed / 2.0);
          const lLeg = z.meshGroup.getObjectByName('l_leg');
          const rLeg = z.meshGroup.getObjectByName('r_leg');
          const lArm = z.meshGroup.getObjectByName('l_arm');
          const rArm = z.meshGroup.getObjectByName('r_arm');

          if (lLeg && rLeg) {
            lLeg.rotation.x = Math.sin(walkCycle) * 0.55;
            rLeg.rotation.x = -Math.sin(walkCycle) * 0.55;
          }
          if (lArm && rArm) {
            lArm.rotation.x = -0.8 + Math.sin(walkCycle) * 0.35;
            rArm.rotation.x = -0.8 - Math.sin(walkCycle) * 0.35;
          }
        }
      }
    }

    // Auto wave replenishment
    this.waveSpawnTimer += dt;
    if (this.currentMode === 'outpost_defense') {
      if (activeCount === 0 && !this.isWaveIntermission) {
        if (this.outpostWave >= 10) {
          this.endMatch('victory');
          return;
        }
        this.isWaveIntermission = true;
        this.intermissionTimer = 20.0; // 20s prep phase
        this.callbacks.onKillfeed({
          id: `kf_${Date.now()}`,
          text: `WAVE ${this.outpostWave} CLEARED! 20S PREP PHASE ACTIVE`,
          isHeadshot: false,
          weaponName: 'DEFENSE',
          time: Date.now(),
        });
      }

      if (this.isWaveIntermission) {
        this.intermissionTimer -= dt;
        if (this.intermissionTimer <= 0) {
          this.isWaveIntermission = false;
          this.spawnOutpostWave(this.outpostWave + 1);
        }
      }
    } else if (this.currentMode === 'endless') {
      if (activeCount < 4 && this.waveSpawnTimer > 4.0) {
        this.waveSpawnTimer = 0;
        this.playerStats.wave++;
        // Every 3 waves: random modifier
        if (this.playerStats.wave % 3 === 0) {
          const mods = ['Sprint Frenzy', 'Double Damage', 'Thick Fog'];
          this.currentModifier = mods[Math.floor(Math.random() * mods.length)];
          this.callbacks.onWaveModifierChange?.(this.currentModifier);
        }
        // Every 5 waves: boss
        if (this.playerStats.wave % 5 === 0) {
          this.spawnZombieWave(1, 'overlord');
          this.spawnZombieWave(8, 'runner');
        } else {
          this.spawnZombieWave(6 + Math.min(20, this.playerStats.wave * 2));
        }
        this.callbacks.onKillfeed({
          id: `kf_${Date.now()}`,
          text: `ENDLESS WAVE ${this.playerStats.wave} INCOMING!`,
          isHeadshot: false,
          weaponName: 'HORDE',
          time: Date.now(),
        });
        this.callbacks.onPlayerStatsChange(this.playerStats);
      }
    } else {
      // Open-World & Night & Blitz replenishment
      if (activeCount < 5 && this.waveSpawnTimer > 5.0) {
        this.waveSpawnTimer = 0;
        this.spawnZombieWave(6);
      }
    }
  }

  // --- INTERACTIONS ---
  private updateInteractions() {
    this.nearbyInteractable = null;

    if (this.currentMode === 'extraction') {
      // 1. Keycard outpost
      if (!this.keycardFound) {
        const distKeycard = Math.hypot(this.playerPos.x - (-45), this.playerPos.z - 20);
        if (distKeycard < 4.0) {
          this.nearbyInteractable = 'keycard';
          this.callbacks.onInteractPrompt('[E] RETRIEVE MILITARY KEYCARD');
          return;
        }
      }

      // 2. Radio Tower
      const distToRadio = Math.hypot(this.playerPos.x - 10, this.playerPos.z - 110);
      if (distToRadio < 6.0) {
        this.nearbyInteractable = 'radio';
        if (!this.keycardFound) {
          this.callbacks.onInteractPrompt('LOCKED: MILITARY KEYCARD REQUIRED');
        } else if (!this.extractionActive) {
          this.callbacks.onInteractPrompt('[E] ACTIVATE SIGNAL BEACON');
        } else {
          this.callbacks.onInteractPrompt('DEFEND HELIPAD AT (24, 110)');
        }
        return;
      }
    } else if (this.currentMode === 'night_stalker') {
      // Data drives search
      if (this.dataDrivesCollected < this.totalDataDrives) {
        const driveTargets = [
          { x: -30, z: -20 },
          { x: 30, z: 40 },
          { x: -10, z: 80 },
        ];
        const curTarget = driveTargets[this.dataDrivesCollected];
        const dist = Math.hypot(this.playerPos.x - curTarget.x, this.playerPos.z - curTarget.z);
        if (dist < 3.5) {
          this.nearbyInteractable = 'drive';
          this.callbacks.onInteractPrompt(
            `[E] DOWNLOAD DATA DRIVE (${this.dataDrivesCollected + 1}/${this.totalDataDrives})`
          );
          return;
        }
      }
    }

    // Loot crates
    for (const crate of this.lootCrates) {
      if (crate.opened) continue;
      const dist = Math.hypot(
        this.playerPos.x - crate.position.x,
        this.playerPos.z - crate.position.z
      );
      if (dist < 2.8) {
        this.nearbyInteractable = crate;
        this.callbacks.onInteractPrompt(`[E] SEARCH ${crate.label.toUpperCase()}`);
        return;
      }
    }

    this.callbacks.onInteractPrompt(null);
  }

  public interact() {
    if (!this.nearbyInteractable) return;

    if (this.nearbyInteractable === 'keycard') {
      this.keycardFound = true;
      soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'swap');
      this.callbacks.onKillfeed({
        id: `kf_${Date.now()}`,
        text: 'KEYCARD RETRIEVED - PROCEED TO RADIO TOWER (10, 110)',
        isHeadshot: false,
        weaponName: 'OBJECTIVE',
        time: Date.now(),
      });
      return;
    }

    if (this.nearbyInteractable === 'radio' && this.keycardFound && !this.extractionActive) {
      this.extractionActive = true;
      this.radioActivated = true;
      this.extractionTimer = 45.0; // 45-second horde defense
      this.spawnZombieWave(14);
      this.callbacks.onKillfeed({
        id: `kf_${Date.now()}`,
        text: 'BEACON ACTIVE: SURVIVE 45S AND BOARD HELICOPTER!',
        isHeadshot: false,
        weaponName: 'EVAC',
        time: Date.now(),
      });
      return;
    }

    if (this.nearbyInteractable === 'drive') {
      this.dataDrivesCollected++;
      this.callbacks.onDataDrivesChange?.(this.dataDrivesCollected, this.totalDataDrives);
      soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'swap');

      if (this.dataDrivesCollected >= this.totalDataDrives) {
        this.callbacks.onKillfeed({
          id: `kf_${Date.now()}`,
          text: 'ALL DATA RETRIEVED - ESCAPE TO EXTRACTION POINT (0, -60)!',
          isHeadshot: false,
          weaponName: 'STEALTH',
          time: Date.now(),
        });
      }
      return;
    }

    // Loot crate interaction
    if (typeof this.nearbyInteractable === 'object' && 'type' in this.nearbyInteractable) {
      const crate = this.nearbyInteractable as LootCrate;
      crate.opened = true;
      soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'reload');

      if (crate.type === 'ammo') {
        this.currentWeaponRuntime.reserveAmmo = this.currentWeaponRuntime.reserveAmmoMax;
        this.callbacks.onWeaponStatsChange(this.currentWeaponRuntime);
      } else if (crate.type === 'medical') {
        this.playerStats.medkits = Math.min(4, this.playerStats.medkits + 2);
        this.playerStats.armorPlates = Math.min(3, this.playerStats.armorPlates + 1);
      } else {
        this.playerStats.grenades = Math.min(
          this.playerStats.maxGrenades,
          this.playerStats.grenades + 2
        );
      }
      this.callbacks.onPlayerStatsChange(this.playerStats);
    }
  }

  // --- MODE TIMER & WIN/LOSE CHECKS ---
  private updateModeTimer(dt: number) {
    if (this.currentMode === 'cqb_blitz') {
      this.modeTimer -= dt;
      this.callbacks.onExtractionTimerChange(Math.max(0, Math.ceil(this.modeTimer)));
      if (this.modeTimer <= 0) {
        this.endMatch('victory');
      }
      return;
    }

    if (this.currentMode === 'night_stalker') {
      if (this.dataDrivesCollected >= this.totalDataDrives) {
        const distToEvac = Math.hypot(this.playerPos.x - 0, this.playerPos.z - (-60));
        if (distToEvac <= 8.0) {
          this.endMatch('victory');
          return;
        }
      }
      if (this.alarmLevel >= 100) {
        this.spawnZombieWave(4, 'runner');
      }
      return;
    }

    if (this.currentMode === 'extraction') {
      this.modeTimer -= dt;
      if (this.modeTimer <= 0) {
        this.endMatch('time_up');
        return;
      }

      if (this.extractionActive) {
        this.extractionTimer -= dt;
        this.callbacks.onExtractionTimerChange(Math.max(0, Math.ceil(this.extractionTimer)));

        if (this.extractionTimer <= 0) {
          const distToHelipad = Math.hypot(this.playerPos.x - 24, this.playerPos.z - 110);
          if (distToHelipad <= 14) {
            this.endMatch('victory');
          } else {
            this.extractionActive = false;
            this.callbacks.onExtractionTimerChange(null);
            this.callbacks.onKillfeed({
              id: `kf_${Date.now()}`,
              text: 'EVAC HELICOPTER MISSED! RECALL SIGNAL AT TOWER!',
              isHeadshot: false,
              weaponName: 'EVAC',
              time: Date.now(),
            });
          }
        }
      }
    }
  }

  // --- MAIN LOOP ---
  private startLoop() {
    const tick = () => {
      const rawDt = this.clock.getDelta();
      // Fixed timestep clamp to avoid spiral of death
      const dt = Math.min(rawDt, 0.0333);

      this.frameCount++;
      this.timeSinceLastShot += dt;

      // FPS metrics update every 500ms
      const now = performance.now();
      if (now - this.lastFpsUpdateTime > 500) {
        this.currentFps = Math.round(1 / Math.max(0.001, dt));
        this.currentFrameTimeMs = parseFloat((dt * 1000).toFixed(1));
        this.lastFpsUpdateTime = now;

        const activeZombies = this.zombiePool.filter((z) => z.state !== 'dead').length;
        this.callbacks.onPerformanceMetrics?.({
          fps: this.currentFps,
          frameTimeMs: this.currentFrameTimeMs,
          zombieCount: activeZombies,
          activeBullets: this.ballistics.bullets.length,
          drawCalls: 18,
          activeQuality: this.settings.graphicsQuality === 'auto' ? 'medium' : this.settings.graphicsQuality,
        });
      }

      this.updateAutoGraphics(dt);

      // Flickering barrels & beacons
      this.burningBarrels.forEach((b) => {
        b.light.intensity = 2.0 + Math.sin(Date.now() * 0.015) * 0.6 + Math.random() * 0.4;
      });

      if (this.radioTowerBeacon) {
        this.radioTowerBeacon.visible = Math.floor(Date.now() * 0.003) % 2 === 0;
      }

      if (this.generatorMesh) {
        this.generatorMesh.rotation.y += dt * 0.4;
      }

      if (this.gameState === 'playing') {
        this.playerStats.elapsedTime = (this.playerStats.elapsedTime || 0) + dt;
        this.updatePlayer(dt);
        this.updateZombies(dt);
        this.updateDrops(dt);
        this.updateInteractions();
        this.updateModeTimer(dt);

        this.ballistics.update(
          dt,
          this.zombiePool,
          (z, dmg, isHeadshot) => {
            soundEngine.playHitmarker(isHeadshot);
            this.callbacks.onHitmarker(isHeadshot);
          },
          (z, isHeadshot, hitPoint) => {
            this.handleZombieKill(z, isHeadshot, hitPoint);
          },
          (intensity) => {
            this.cameraShakeIntensity = intensity;
          }
        );
      } else if (this.gameState === 'title') {
        const panAngle = Date.now() * 0.00025;
        this.camera.position.set(Math.cos(panAngle) * 55, 14, Math.sin(panAngle) * 55 - 40);
        this.camera.lookAt(0, 4, -80);
      }

      this.renderer.render(this.scene, this.camera);
      this.frameId = requestAnimationFrame(tick);
    };

    this.frameId = requestAnimationFrame(tick);
  }

  // --- EVENT LISTENERS ---
  private setupEventListeners() {
    window.addEventListener('resize', this.onWindowResize);

    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (this.gameState !== 'playing') return;

      if (e.code === 'KeyR') this.reload();
      if (e.code === 'KeyV' || e.code === 'KeyF') this.melee();
      if (e.code === 'KeyG') this.throwGrenade();
      if (e.code === 'KeyE') this.interact();
      if (e.code === 'Digit1') this.switchWeapon(0);
      if (e.code === 'Digit2') this.switchWeapon(1);
      if (e.code === 'Digit3') this.switchWeapon(2);
      if (e.code === 'Digit4') this.switchWeapon(3);
      if (e.code === 'Digit5') this.switchWeapon(4);
      if (e.code === 'KeyH') this.useMedkit();
      if (e.code === 'KeyJ') this.useArmorPlate();
      if (e.code === 'KeyL') this.toggleFlashlight();
      if (e.code === 'KeyT') this.toggleThermal();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    this.container.addEventListener('mousedown', (e) => {
      if (this.gameState !== 'playing') return;

      if (e.button === 0) {
        this.mouseButtons.left = true;
        this.shoot();
      } else if (e.button === 2) {
        this.mouseButtons.right = true;
        this.playerStats.isAiming = true;
        soundEngine.playWeaponAction(this.weapons[this.currentWeaponIndex], 'swap');
        this.callbacks.onPlayerStatsChange(this.playerStats);
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouseButtons.left = false;
      if (e.button === 2) {
        this.mouseButtons.right = false;
        this.playerStats.isAiming = false;
        this.callbacks.onPlayerStatsChange(this.playerStats);
      }
    });

    this.container.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement !== this.container || this.gameState !== 'playing') return;

      const sens = (this.settings.mouseSensitivity || 1.0) * 0.0022;
      const adsMultiplier = this.playerStats.isAiming
        ? this.settings.adsSensitivityMultiplier || 0.65
        : 1.0;

      this.yaw -= e.movementX * sens * adsMultiplier;
      this.pitch -= e.movementY * sens * adsMultiplier;
    });

    this.container.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private onWindowResize = () => {
    if (!this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public destroy() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.onWindowResize);
    this.renderer.dispose();
  }
}
