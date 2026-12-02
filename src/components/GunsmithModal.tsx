import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  WeaponId,
  WeaponAttachments,
  OpticType,
  MuzzleType,
  MagType,
  UnderbarrelType,
  CamoType,
  ProgressionState,
  WeaponUpgradeCategory,
  EquipmentUpgradeCategory,
} from '../game/types';
import { WEAPON_REGISTRY, calculateModifiedStats } from '../game/weaponsData';
import { createFirstPersonWeapon } from '../game/models';
import { soundEngine } from '../game/audio';
import {
  canPurchaseWeaponUpgrade,
  purchaseWeaponUpgrade,
  canPurchaseEquipmentUpgrade,
  purchaseEquipmentUpgrade,
  purchaseConsumable,
  CONSUMABLE_PRICES,
  UPGRADE_METADATA,
  EQUIPMENT_METADATA,
} from '../game/upgrades';
import {
  X,
  Check,
  Crosshair,
  Wrench,
  Coins,
  Shield,
  Heart,
  Zap,
  Bomb,
  ShoppingBag,
  Lock,
  ArrowUp,
  Sparkles,
} from 'lucide-react';

interface GunsmithModalProps {
  progression: ProgressionState;
  onUpdateProgression: (updated: ProgressionState) => void;
  weapons: WeaponId[];
  activeWeaponIndex: number;
  attachments: Record<WeaponId, WeaponAttachments>;
  onSelectWeapon: (idx: number) => void;
  onUpdateAttachments: (weaponId: WeaponId, atts: WeaponAttachments) => void;
  onClose: () => void;
}

export const GunsmithModal: React.FC<GunsmithModalProps> = ({
  progression,
  onUpdateProgression,
  weapons,
  activeWeaponIndex,
  attachments,
  onSelectWeapon,
  onUpdateAttachments,
  onClose,
}) => {
  const [selectedWeaponId, setSelectedWeaponId] = useState<WeaponId>(weapons[activeWeaponIndex] || 'm4a1');
  const [currentAtts, setCurrentAtts] = useState<WeaponAttachments>(attachments[selectedWeaponId]);
  const [activeMainTab, setActiveMainTab] = useState<'upgrades' | 'attachments' | 'equipment' | 'shop'>('upgrades');
  const [attachmentSlot, setAttachmentSlot] = useState<'optic' | 'muzzle' | 'magazine' | 'underbarrel' | 'camo'>('optic');

  const canvasMountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const gunGroupRef = useRef<THREE.Group | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const prevMouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Sync state when weapon selection changes
  useEffect(() => {
    setCurrentAtts({ ...attachments[selectedWeaponId] });
  }, [selectedWeaponId, attachments]);

  // 3D Workbench Renderer
  useEffect(() => {
    if (!canvasMountRef.current) return;

    const width = canvasMountRef.current.clientWidth;
    const height = canvasMountRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e1117);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0.6, 0.25, 1.1);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    canvasMountRef.current.appendChild(renderer.domElement);

    // Studio Lights
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x222233, 1.2);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffeedd, 2.0);
    keyLight.position.set(2, 4, 3);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4488ff, 1.5);
    rimLight.position.set(-3, -1, -2);
    scene.add(rimLight);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(4, 20, 0xef4444, 0x2c333e);
    gridHelper.position.y = -0.35;
    scene.add(gridHelper);

    // Animation Loop
    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (gunGroupRef.current && !isDraggingRef.current) {
        gunGroupRef.current.rotation.y += 0.003;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!canvasMountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = canvasMountRef.current.clientWidth;
      const h = canvasMountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (canvasMountRef.current && renderer.domElement) {
        canvasMountRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update 3D Gun Model on attachment or weapon change
  useEffect(() => {
    if (!sceneRef.current) return;

    if (gunGroupRef.current) {
      sceneRef.current.remove(gunGroupRef.current);
    }

    const gunModel = createFirstPersonWeapon(selectedWeaponId, currentAtts);
    gunModel.position.set(0, -0.05, 0);
    gunModel.rotation.set(0, Math.PI / 4, 0);
    sceneRef.current.add(gunModel);
    gunGroupRef.current = gunModel;
  }, [selectedWeaponId, currentAtts]);

  // Turntable Drag Controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !gunGroupRef.current) return;
    const deltaX = e.clientX - prevMouseRef.current.x;
    gunGroupRef.current.rotation.y += deltaX * 0.01;
    prevMouseRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Upgrades
  const currentWeaponUpgrades = progression.weaponUpgrades[selectedWeaponId] || {
    damage: 0,
    fireRate: 0,
    magSize: 0,
    reloadSpeed: 0,
    recoil: 0,
    accuracy: 0,
  };

  const currentStats = calculateModifiedStats(WEAPON_REGISTRY[selectedWeaponId], currentAtts, currentWeaponUpgrades);

  const handleBuyWeaponUpgrade = (cat: WeaponUpgradeCategory) => {
    const updated = purchaseWeaponUpgrade(progression, selectedWeaponId, cat);
    if (updated) {
      soundEngine.playWeaponAction(selectedWeaponId, 'reload');
      onUpdateProgression(updated);
    }
  };

  const handleBuyEquipmentUpgrade = (cat: EquipmentUpgradeCategory) => {
    const updated = purchaseEquipmentUpgrade(progression, cat);
    if (updated) {
      soundEngine.playMedkitUse();
      onUpdateProgression(updated);
    }
  };

  const handleBuyConsumable = (item: 'ammo' | 'medkit' | 'grenade' | 'armor') => {
    const updated = purchaseConsumable(progression, item);
    if (updated) {
      soundEngine.playMedkitUse();
      onUpdateProgression(updated);
    }
  };

  const handleSelectWeapon = (wId: WeaponId) => {
    const isUnlocked = Boolean(
      (progression.unlockedWeapons || []).includes(wId) ||
      progression.weaponUnlocks?.[wId]
    );
    if (!isUnlocked) return;
    setSelectedWeaponId(wId);
    const idx = weapons.indexOf(wId);
    if (idx !== -1) {
      onSelectWeapon(idx);
    }
  };

  const handleSelectAttachment = <T extends string>(type: keyof WeaponAttachments, val: T) => {
    const newAtts = { ...currentAtts, [type]: val };
    setCurrentAtts(newAtts);
    onUpdateAttachments(selectedWeaponId, newAtts);
    soundEngine.playWeaponAction(selectedWeaponId, 'swap');
  };

  const allAvailableWeapons: { id: WeaponId; name: string; reqLevel: number; type: string }[] = [
    { id: 'glock19', name: 'Glock 19 Gen5', reqLevel: 1, type: 'Pistol' },
    { id: 'vector', name: 'KRISS Vector .45', reqLevel: 3, type: 'Submachine Gun' },
    { id: 'spas12', name: 'SPAS-12 Breacher', reqLevel: 6, type: 'Shotgun' },
    { id: 'm4a1', name: 'M4A1 Carbine', reqLevel: 10, type: 'Assault Rifle' },
    { id: 'ak47', name: 'AK-47 Tactical', reqLevel: 15, type: 'Battle Rifle' },
    { id: 'awm', name: 'AWM .338 Lapua', reqLevel: 20, type: 'Sniper' },
    { id: 'm249', name: 'M249 SAW LMG', reqLevel: 30, type: 'Light Machine Gun' },
    { id: 'plasma_arc', name: 'ARC-7 Plasma', reqLevel: 40, type: 'Energy Weapon' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 select-none font-mono">
      <div className="relative w-full max-w-6xl h-[92vh] bg-[#090b10] border border-neutral-800 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <div className="p-4 bg-gradient-to-r from-red-950/40 via-neutral-900 to-neutral-950 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-red-950/40 border border-red-500/40 flex items-center justify-center text-red-500">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-[0.25em] text-red-500 uppercase">
                ARMORY BENCH
              </div>
              <h1 className="text-xl font-black text-white tracking-wider uppercase">
                {WEAPON_REGISTRY[selectedWeaponId].name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Coins Balance */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-neutral-950 border border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-black text-amber-400">{progression.coins}</span>
              <span className="text-[10px] text-neutral-500 font-semibold uppercase">Coins</span>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-md bg-neutral-900 border border-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Column: Weapon Selection Drawer */}
          <div className="w-full lg:w-72 bg-neutral-950/90 border-r border-neutral-800 p-3 overflow-y-auto space-y-2">
            <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
              Arsenal Inventory
            </div>
            {allAvailableWeapons.map((w) => {
              const isUnlocked = Boolean(
                (progression.unlockedWeapons || []).includes(w.id) ||
                progression.weaponUnlocks?.[w.id]
              );
              const isSelected = selectedWeaponId === w.id;

              return (
                <button
                  key={w.id}
                  disabled={!isUnlocked}
                  onClick={() => handleSelectWeapon(w.id)}
                  className={`w-full p-2.5 rounded-md border text-left transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-red-950/40 border-red-500 shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                      : isUnlocked
                      ? 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                      : 'bg-neutral-950 border-neutral-900 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold ${isSelected ? 'text-red-400' : 'text-neutral-200'}`}>
                      {w.name}
                    </span>
                    {!isUnlocked ? (
                      <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-red-500" />
                        Lv.{w.reqLevel}
                      </span>
                    ) : (
                      <span className="text-[10px] text-neutral-500">{w.type}</span>
                    )}
                  </div>
                  <div className="text-[10px] text-neutral-500">{w.type}</div>
                </button>
              );
            })}
          </div>

          {/* Middle: 3D Turntable Preview */}
          <div
            ref={canvasMountRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="flex-1 relative cursor-grab active:cursor-grabbing bg-radial from-neutral-900/40 to-[#0e1117] min-h-[220px]"
          >
            {/* 3D Instructions watermark */}
            <div className="absolute top-3 left-3 text-[10px] text-neutral-500 bg-black/40 px-2 py-1 rounded-sm border border-neutral-800/60 pointer-events-none">
              Click & Drag to Rotate Turntable
            </div>

            {/* Quick Stats Overlay at Bottom */}
            <div className="absolute bottom-3 left-3 right-3 bg-neutral-950/80 backdrop-blur-md border border-neutral-800/80 rounded-md p-3 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Damage</div>
                <div className="font-bold text-white">{currentStats.baseDamage}</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Fire Rate</div>
                <div className="font-bold text-white">{currentStats.fireRateRPM} RPM</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Capacity</div>
                <div className="font-bold text-white">{currentStats.magCapacity} RDS</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Reload</div>
                <div className="font-bold text-white">{currentStats.reloadTime}s</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Recoil</div>
                <div className="font-bold text-white">{Math.round(currentStats.recoilVertical * 1000)}</div>
              </div>
              <div>
                <div className="text-[10px] text-neutral-500 uppercase">Accuracy</div>
                <div className="font-bold text-white">{Math.round((1 - currentStats.adsSpread * 80) * 100)}%</div>
              </div>
            </div>
          </div>

          {/* Right Column: Upgrades / Attachments / Consumables Panel */}
          <div className="w-full lg:w-96 bg-neutral-950 border-l border-neutral-800 flex flex-col">
            {/* Tabs */}
            <div className="flex border-b border-neutral-800 text-[11px] font-bold">
              <button
                onClick={() => setActiveMainTab('upgrades')}
                className={`flex-1 py-3 uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
                  activeMainTab === 'upgrades'
                    ? 'border-red-500 text-red-400 bg-neutral-900/60'
                    : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Upgrades
              </button>
              <button
                onClick={() => setActiveMainTab('attachments')}
                className={`flex-1 py-3 uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
                  activeMainTab === 'attachments'
                    ? 'border-red-500 text-red-400 bg-neutral-900/60'
                    : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Attachments
              </button>
              <button
                onClick={() => setActiveMainTab('equipment')}
                className={`flex-1 py-3 uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
                  activeMainTab === 'equipment'
                    ? 'border-red-500 text-red-400 bg-neutral-900/60'
                    : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Gear
              </button>
              <button
                onClick={() => setActiveMainTab('shop')}
                className={`flex-1 py-3 uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${
                  activeMainTab === 'shop'
                    ? 'border-red-500 text-red-400 bg-neutral-900/60'
                    : 'border-transparent text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Supplies
              </button>
            </div>

            {/* Tab Contents */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {activeMainTab === 'upgrades' && (
                <div className="space-y-3">
                  <div className="text-[11px] text-neutral-400">
                    5 upgrade tiers per weapon category. Costs scale per level.
                  </div>

                  {(['damage', 'fireRate', 'magSize', 'reloadSpeed', 'recoil', 'accuracy'] as WeaponUpgradeCategory[]).map(
                    (cat) => {
                      const meta = UPGRADE_METADATA[cat];
                      const check = canPurchaseWeaponUpgrade(progression, selectedWeaponId, cat);
                      const currentTier = currentWeaponUpgrades[cat] || 0;

                      return (
                        <div
                          key={cat}
                          className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white text-xs">{meta.label}</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((lvl) => (
                                <div
                                  key={lvl}
                                  className={`w-3.5 h-2 rounded-xs border ${
                                    lvl <= currentTier
                                      ? 'bg-red-500 border-red-400'
                                      : 'bg-neutral-950 border-neutral-800'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-[11px] text-neutral-400">{meta.desc}</p>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-neutral-500">
                              Tier {currentTier}/5
                            </span>

                            <button
                              disabled={!check.canBuy}
                              onClick={() => handleBuyWeaponUpgrade(cat)}
                              className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                                currentTier >= 5
                                  ? 'bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed'
                                  : check.canBuy
                                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.3)]'
                                  : 'bg-neutral-900 text-neutral-500 border border-neutral-800 cursor-not-allowed'
                              }`}
                            >
                              <Coins className="w-3 h-3 text-amber-400" />
                              <span>{currentTier >= 5 ? 'MAX' : `${check.cost} Coins`}</span>
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              {activeMainTab === 'attachments' && (
                <div className="space-y-4">
                  {/* Slots selector */}
                  <div className="grid grid-cols-3 gap-1.5 text-[10px] font-bold">
                    {(['optic', 'muzzle', 'magazine', 'underbarrel', 'camo'] as const).map((slot) => (
                      <button
                        key={slot}
                        onClick={() => setAttachmentSlot(slot)}
                        className={`p-2 rounded-md uppercase border transition-all cursor-pointer ${
                          attachmentSlot === slot
                            ? 'bg-red-950/40 border-red-500 text-red-400'
                            : 'bg-neutral-900/60 border-neutral-800 text-neutral-400'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>

                  {/* Attachment options for active slot */}
                  <div className="space-y-2">
                    {attachmentSlot === 'optic' &&
                      (['iron', 'red_dot', 'holo', 'acog_4x', 'thermal'] as OpticType[]).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => handleSelectAttachment('optic', opt)}
                          className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentAtts.optic === opt
                              ? 'bg-red-950/30 border-red-500 text-red-400'
                              : 'bg-neutral-900/50 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <span className="uppercase font-semibold">{opt.replace('_', ' ')}</span>
                          {currentAtts.optic === opt && <Check className="w-4 h-4 text-red-400" />}
                        </button>
                      ))}

                    {attachmentSlot === 'muzzle' &&
                      (['standard', 'suppressor', 'compensator', 'heavy_barrel'] as MuzzleType[]).map((muz) => (
                        <button
                          key={muz}
                          onClick={() => handleSelectAttachment('muzzle', muz)}
                          className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentAtts.muzzle === muz
                              ? 'bg-red-950/30 border-red-500 text-red-400'
                              : 'bg-neutral-900/50 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <span className="uppercase font-semibold">{muz.replace('_', ' ')}</span>
                          {currentAtts.muzzle === muz && <Check className="w-4 h-4 text-red-400" />}
                        </button>
                      ))}

                    {attachmentSlot === 'magazine' &&
                      (['standard_mag', 'drum_mag', 'fast_mag'] as MagType[]).map((mg) => (
                        <button
                          key={mg}
                          onClick={() => handleSelectAttachment('magazine', mg)}
                          className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentAtts.magazine === mg
                              ? 'bg-red-950/30 border-red-500 text-red-400'
                              : 'bg-neutral-900/50 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <span className="uppercase font-semibold">{mg.replace('_', ' ')}</span>
                          {currentAtts.magazine === mg && <Check className="w-4 h-4 text-red-400" />}
                        </button>
                      ))}

                    {attachmentSlot === 'underbarrel' &&
                      (['none', 'foregrip', 'angled_grip', 'laser_pointer'] as UnderbarrelType[]).map((ub) => (
                        <button
                          key={ub}
                          onClick={() => handleSelectAttachment('underbarrel', ub)}
                          className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentAtts.underbarrel === ub
                              ? 'bg-red-950/30 border-red-500 text-red-400'
                              : 'bg-neutral-900/50 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <span className="uppercase font-semibold">{ub.replace('_', ' ')}</span>
                          {currentAtts.underbarrel === ub && <Check className="w-4 h-4 text-red-400" />}
                        </button>
                      ))}

                    {attachmentSlot === 'camo' &&
                      (['matte_black', 'desert_camo', 'woodland_digital', 'carbon_fiber', 'obsidian_gold'] as CamoType[]).map((cm) => (
                        <button
                          key={cm}
                          onClick={() => handleSelectAttachment('camo', cm)}
                          className={`w-full p-2.5 rounded-md border text-left flex items-center justify-between text-xs cursor-pointer transition-all ${
                            currentAtts.camo === cm
                              ? 'bg-red-950/30 border-red-500 text-red-400'
                              : 'bg-neutral-900/50 border-neutral-800 text-neutral-300'
                          }`}
                        >
                          <span className="uppercase font-semibold">{cm.replace('_', ' ')}</span>
                          {currentAtts.camo === cm && <Check className="w-4 h-4 text-red-400" />}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {activeMainTab === 'equipment' && (
                <div className="space-y-3">
                  <div className="text-[11px] text-neutral-400">
                    Operator survivability and utility upgrades (up to 5 tiers).
                  </div>

                  {(['armor', 'health', 'stamina', 'grenades', 'medkits', 'flashlight'] as EquipmentUpgradeCategory[]).map(
                    (cat) => {
                      const meta = EQUIPMENT_METADATA[cat];
                      const check = canPurchaseEquipmentUpgrade(progression, cat);
                      const lvl = progression.equipmentUpgrades[cat] || 0;

                      return (
                        <div
                          key={cat}
                          className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white text-xs">{meta.label}</span>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((tier) => (
                                <div
                                  key={tier}
                                  className={`w-3.5 h-2 rounded-xs border ${
                                    tier <= lvl
                                      ? 'bg-amber-500 border-amber-400'
                                      : 'bg-neutral-950 border-neutral-800'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-[11px] text-neutral-400">{meta.desc}</p>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-neutral-500">Tier {lvl}/5</span>

                            <button
                              disabled={!check.canBuy}
                              onClick={() => handleBuyEquipmentUpgrade(cat)}
                              className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                                lvl >= 5
                                  ? 'bg-neutral-900 text-neutral-600 border border-neutral-800 cursor-not-allowed'
                                  : check.canBuy
                                  ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                                  : 'bg-neutral-900 text-neutral-500 border border-neutral-800 cursor-not-allowed'
                              }`}
                            >
                              <Coins className="w-3 h-3 text-amber-300" />
                              <span>{lvl >= 5 ? 'MAX' : `${check.cost} Coins`}</span>
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              {activeMainTab === 'shop' && (
                <div className="space-y-3">
                  <div className="text-[11px] text-neutral-400">
                    Purchase combat supplies before deploying into hot zones.
                  </div>

                  <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-xs">Tactical Ammo Box</div>
                      <div className="text-[11px] text-neutral-400">Restores full reserve rounds</div>
                    </div>
                    <button
                      onClick={() => handleBuyConsumable('ammo')}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-bold text-[10px] rounded-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>{CONSUMABLE_PRICES.ammo}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-xs">Trauma Medkit (+1)</div>
                      <div className="text-[11px] text-neutral-400">Emergency 50 HP restoration</div>
                    </div>
                    <button
                      onClick={() => handleBuyConsumable('medkit')}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-bold text-[10px] rounded-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>{CONSUMABLE_PRICES.medkit}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-xs">M67 Frag Grenade (+1)</div>
                      <div className="text-[11px] text-neutral-400">High explosive blast radius</div>
                    </div>
                    <button
                      onClick={() => handleBuyConsumable('grenade')}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-bold text-[10px] rounded-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>{CONSUMABLE_PRICES.grenade}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded-md flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-xs">Ballistic Armor Plate (+1)</div>
                      <div className="text-[11px] text-neutral-400">Inserts 50 Kevlar protection</div>
                    </div>
                    <button
                      onClick={() => handleBuyConsumable('armor')}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-bold text-[10px] rounded-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>{CONSUMABLE_PRICES.armor}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
