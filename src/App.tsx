import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import {
  PlayerStats,
  WeaponRuntimeStats,
  GameState,
  KillfeedEntry,
  WeaponId,
  WeaponAttachments,
  GameMode,
  GameDifficulty,
  GameSettings,
  PerformanceMetrics,
  ProgressionState,
  MatchSummary,
  DEFAULT_SETTINGS,
} from './game/types';
import { DEFAULT_ATTACHMENTS } from './game/weaponsData';
import {
  loadProgression,
  saveProgression,
  resetProgression,
  addXPAndCoins,
  updateMissionProgress,
} from './game/progression';
import { LoadingScreen } from './components/LoadingScreen';
import { MobileBlocker } from './components/MobileBlocker';
import { TitleScreen } from './components/TitleScreen';
import { MissionBriefingModal } from './components/MissionBriefingModal';
import { MatchSummaryModal } from './components/MatchSummaryModal';
import { GameHUD } from './components/GameHUD';
import { GunsmithModal } from './components/GunsmithModal';
import { SettingsModal } from './components/SettingsModal';
import { MissionsModal } from './components/MissionsModal';
import { PauseModal } from './components/PauseModal';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // Mobile / Narrow Screen Detection
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    return (
      typeof window !== 'undefined' &&
      (window.innerWidth < 900 || ('ontouchstart' in window && window.innerWidth < 1024))
    );
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(
        window.innerWidth < 900 || ('ontouchstart' in window && window.innerWidth < 1024)
      );
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Loading Screen State
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [loadingLabel, setLoadingLabel] = useState<string>('Initializing Tactical Engine...');

  // Progression & Save State
  const [progression, setProgression] = useState<ProgressionState>(() => loadProgression());

  // Settings State
  const [settings, setSettings] = useState<GameSettings>(() => {
    try {
      const saved = localStorage.getItem('outbreak_settings_v3');
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch (e) {
      // fallback
    }
    return { ...DEFAULT_SETTINGS };
  });

  // Game & Navigation States
  const [gameState, setGameState] = useState<GameState>('title');
  const [selectedMode, setSelectedMode] = useState<GameMode>('extraction');
  const [briefingOpen, setBriefingOpen] = useState<boolean>(false);
  const [gunsmithOpen, setGunsmithOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [missionsOpen, setMissionsOpen] = useState<boolean>(false);
  const [pauseOpen, setPauseOpen] = useState<boolean>(false);
  const [matchSummary, setMatchSummary] = useState<MatchSummary | null>(null);

  // Runtime Mode Objectives States
  const [generatorHp, setGeneratorHp] = useState<{ current: number; max: number } | null>(null);
  const [alarmLevel, setAlarmLevel] = useState<number>(0);
  const [comboData, setComboData] = useState<{ count: number; multiplier: number; timer: number } | null>(null);
  const [dataDrives, setDataDrives] = useState<{ collected: number; total: number } | null>(null);
  const [thermalActive, setThermalActive] = useState<boolean>(false);
  const [waveModifier, setWaveModifier] = useState<string | null>(null);

  // Player & Weapon HUD Data
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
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
  });

  const [weaponStats, setWeaponStats] = useState<WeaponRuntimeStats | null>(null);
  const [activeWeaponIdx, setActiveWeaponIdx] = useState<number>(0);
  const [hitmarker, setHitmarker] = useState<{ isHeadshot: boolean; isKill?: boolean; timestamp: number } | null>(null);
  const [damageDirection, setDamageDirection] = useState<{ x: number; z: number; timestamp: number } | null>(null);
  const [interactPrompt, setInteractPrompt] = useState<string | null>(null);
  const [killfeed, setKillfeed] = useState<KillfeedEntry[]>([]);
  const [extractionTimer, setExtractionTimer] = useState<number | null>(null);
  const [playerPos, setPlayerPos] = useState<{ x: number; z: number }>({ x: 0, z: -60 });
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    frameTimeMs: 16.6,
    zombieCount: 0,
    activeBullets: 0,
  });

  // Save progression whenever it changes
  const handleUpdateProgression = (updated: ProgressionState) => {
    setProgression(updated);
    saveProgression(updated);
    if (engineRef.current) {
      engineRef.current.setWeaponUpgradeTiers(updated.weaponUpgrades);
    }
  };

  const handleResetProgress = () => {
    const fresh = resetProgression();
    setProgression(fresh);
    if (engineRef.current) {
      engineRef.current.setWeaponUpgradeTiers(fresh.weaponUpgrades);
      engineRef.current.setEquippedWeapons(fresh.unlockedWeapons || ['glock19', 'vector', 'm4a1', 'spas12', 'awm']);
    }
  };

  // Initialize Three.js Game Engine once on desktop
  useEffect(() => {
    if (isMobile) return;
    if (!canvasContainerRef.current) return;

    const engine = new GameEngine(canvasContainerRef.current, {
      onPlayerStatsChange: (stats) => {
        setPlayerStats({ ...stats });
        if (engineRef.current) {
          setPlayerPos({
            x: engineRef.current.playerPos.x,
            z: engineRef.current.playerPos.z,
          });
        }
      },
      onWeaponStatsChange: (wStats) => setWeaponStats({ ...wStats }),
      onGameStateChange: (state) => {
        setGameState(state);
        if (state === 'title') {
          setPauseOpen(false);
          setMatchSummary(null);
        }
      },
      onHitmarker: (isHeadshot, isKill) =>
        setHitmarker({ isHeadshot, isKill, timestamp: Date.now() }),
      onPlayerDamage: (attackerPos) =>
        setDamageDirection({ ...attackerPos, timestamp: Date.now() }),
      onKillfeed: (entry) => setKillfeed((prev) => [...prev.slice(-6), entry]),
      onInteractPrompt: (prompt) => setInteractPrompt(prompt),
      onExtractionTimerChange: (sec) => setExtractionTimer(sec),
      onPerformanceMetrics: (metrics) => setPerformanceMetrics({ ...metrics }),
      onLoadingProgress: (prog, label) => {
        setLoadingProgress(prog);
        setLoadingLabel(label);
        if (prog >= 100) {
          setTimeout(() => setIsLoading(false), 300);
        }
      },
      onMatchSummary: (summary) => {
        setMatchSummary(summary);
        // Award XP and coins to progression
        const updated = addXPAndCoins(progression, summary.xpEarned, summary.coinsEarned);
        const withMissions = updateMissionProgress(updated, {
          kills: summary.kills,
          headshots: summary.headshots,
          extraction: summary.result === 'victory',
          wave: summary.mode === 'outpost_defense' ? 10 : 1,
        });
        handleUpdateProgression(withMissions);
      },
      onAlarmChange: (alarm) => setAlarmLevel(alarm),
      onGeneratorHpChange: (hp, max) => setGeneratorHp({ current: hp, max }),
      onComboChange: (count, mult, timer) =>
        setComboData(count > 0 ? { count, multiplier: mult, timer } : null),
      onDataDrivesChange: (collected, total) => setDataDrives({ collected, total }),
      onThermalToggle: (active) => setThermalActive(active),
      onWaveModifierChange: (mod) => setWaveModifier(mod),
    });

    engine.settings = { ...settings };
    engine.weaponUpgradeTiers = progression.weaponUpgrades;
    engine.weapons = progression.unlockedWeapons || ['glock19', 'vector', 'm4a1', 'spas12', 'awm'];

    engineRef.current = engine;
    engine.initEngine();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [isMobile]);

  // Handle Escape Key for Pause Menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (gameState === 'playing') {
          if (briefingOpen || gunsmithOpen || settingsOpen || missionsOpen) {
            setBriefingOpen(false);
            setGunsmithOpen(false);
            setSettingsOpen(false);
            setMissionsOpen(false);
          } else {
            setPauseOpen((prev) => !prev);
            if (document.pointerLockElement) {
              document.exitPointerLock?.();
            }
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, briefingOpen, gunsmithOpen, settingsOpen, missionsOpen]);

  // Settings update handler
  const handleUpdateSettings = (newSettings: GameSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem('outbreak_settings_v3', JSON.stringify(newSettings));
    } catch (e) {
      // ignore
    }
    if (engineRef.current) {
      engineRef.current.settings = newSettings;
      engineRef.current.applyGraphicsQuality(newSettings.graphicsQuality);
    }
  };

  // Deploy Operative after briefing
  const handleDeploy = (difficulty: GameDifficulty) => {
    setBriefingOpen(false);
    setMatchSummary(null);
    setPauseOpen(false);

    if (engineRef.current) {
      let mult = 1.0;
      if (difficulty === 'easy') mult = 0.75;
      else if (difficulty === 'hard') mult = 1.5;
      else if (difficulty === 'nightmare') mult = 2.5;

      engineRef.current.startMode(selectedMode, mult);
      if (canvasContainerRef.current) {
        canvasContainerRef.current.requestPointerLock?.();
      }
    }
  };

  const handleSwitchWeapon = (idx: number) => {
    if (engineRef.current) {
      engineRef.current.switchWeapon(idx);
      setActiveWeaponIdx(idx);
    }
  };

  const handleUpdateAttachments = (weaponId: WeaponId, atts: WeaponAttachments) => {
    if (engineRef.current) {
      engineRef.current.setWeaponAttachments(weaponId, atts);
    }
  };

  const handleQuitToTitle = () => {
    setPauseOpen(false);
    setMatchSummary(null);
    setBriefingOpen(false);
    if (engineRef.current) {
      engineRef.current.gameState = 'title';
      setGameState('title');
    }
  };

  // If Mobile or Touch Screen < 900px, display Phase 7 Responsive Mobile Guard
  if (isMobile) {
    return <MobileBlocker />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white font-mono select-none">
      {/* Loading Progress Screen */}
      {isLoading && <LoadingScreen progress={loadingProgress} label={loadingLabel} />}

      {/* 3D WebGL Canvas Viewport */}
      <div
        ref={canvasContainerRef}
        onClick={() => {
          if (
            gameState === 'playing' &&
            !pauseOpen &&
            !settingsOpen &&
            !gunsmithOpen &&
            !missionsOpen &&
            !briefingOpen &&
            !matchSummary
          ) {
            canvasContainerRef.current?.requestPointerLock?.();
          }
        }}
        className="absolute inset-0 w-full h-full cursor-crosshair"
      />

      {/* Title Screen Overlay */}
      {gameState === 'title' && !isLoading && (
        <TitleScreen
          selectedMode={selectedMode}
          progression={progression}
          onUpdateProgression={handleUpdateProgression}
          onSelectMode={(mode) => setSelectedMode(mode)}
          onStartGame={() => setBriefingOpen(true)}
          onOpenGunsmith={() => setGunsmithOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenMissions={() => setMissionsOpen(true)}
        />
      )}

      {/* Pre-Match Mission Briefing Modal */}
      {briefingOpen && (
        <MissionBriefingModal
          mode={selectedMode}
          playerLevel={progression.level}
          onDeploy={handleDeploy}
          onClose={() => setBriefingOpen(false)}
        />
      )}

      {/* Active In-Game HUD */}
      {gameState === 'playing' && weaponStats && (
        <GameHUD
          playerStats={playerStats}
          weaponStats={weaponStats}
          settings={settings}
          performanceMetrics={performanceMetrics}
          hitmarker={hitmarker}
          damageDirection={damageDirection}
          interactPrompt={interactPrompt}
          killfeed={killfeed}
          extractionTimer={extractionTimer}
          playerPos={playerPos}
          activeWeaponIndex={activeWeaponIdx}
          equippedWeapons={engineRef.current?.weapons || ['glock19', 'vector', 'm4a1', 'spas12', 'awm']}
          onSwitchWeapon={handleSwitchWeapon}
          onOpenGunsmith={() => setGunsmithOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          generatorHp={generatorHp}
          alarmLevel={alarmLevel}
          comboData={comboData}
          dataDrives={dataDrives}
          thermalActive={thermalActive}
          waveModifier={waveModifier}
        />
      )}

      {/* End-Of-Match Summary Modal */}
      {matchSummary && (
        <MatchSummaryModal
          summary={matchSummary}
          onRetry={() => handleDeploy('normal')}
          onMenu={handleQuitToTitle}
          onNextMission={() => {
            const modeSequence: GameMode[] = [
              'extraction',
              'outpost_defense',
              'night_stalker',
              'cqb_blitz',
              'endless',
            ];
            const nextIdx = (modeSequence.indexOf(selectedMode) + 1) % modeSequence.length;
            setSelectedMode(modeSequence[nextIdx]);
            setBriefingOpen(true);
            setMatchSummary(null);
          }}
        />
      )}

      {/* Gunsmith Armory Modal */}
      {gunsmithOpen && (
        <GunsmithModal
          progression={progression}
          onUpdateProgression={handleUpdateProgression}
          weapons={engineRef.current?.weapons || ['glock19', 'vector', 'm4a1', 'spas12', 'awm']}
          activeWeaponIndex={activeWeaponIdx}
          attachments={engineRef.current?.attachments || DEFAULT_ATTACHMENTS}
          onSelectWeapon={(idx) => handleSwitchWeapon(idx)}
          onUpdateAttachments={handleUpdateAttachments}
          onClose={() => setGunsmithOpen(false)}
        />
      )}

      {/* Daily Combat Missions & Achievements Modal */}
      {missionsOpen && (
        <MissionsModal
          progression={progression}
          onUpdateProgression={handleUpdateProgression}
          onClose={() => setMissionsOpen(false)}
        />
      )}

      {/* Settings / Configuration Modal */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {/* In-Game Pause Modal */}
      {pauseOpen && (
        <PauseModal
          onResume={() => {
            setPauseOpen(false);
            canvasContainerRef.current?.requestPointerLock?.();
          }}
          onOpenGunsmith={() => setGunsmithOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onRestart={() => handleDeploy('normal')}
          onQuitToTitle={handleQuitToTitle}
        />
      )}
    </div>
  );
}
