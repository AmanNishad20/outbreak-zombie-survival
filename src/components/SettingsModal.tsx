import React, { useState } from 'react';
import {
  GameSettings,
  DEFAULT_SETTINGS,
  GraphicsQuality,
} from '../game/types';
import {
  Sliders,
  Volume2,
  Monitor,
  Crosshair,
  RotateCcw,
  Check,
  X,
  Keyboard,
  Shield,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { soundEngine } from '../game/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onResetProgress?: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'controls' | 'audio' | 'graphics' | 'hud' | 'keybinds' | 'system'>('controls');
  const [localSettings, setLocalSettings] = useState<GameSettings>({ ...settings });
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [rebindingKey, setRebindingKey] = useState<string | null>(null);

  const handleChange = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onUpdateSettings(updated);

    if (key === 'masterVolume' || key === 'sfxVolume' || key === 'hitmarkerVolume') {
      soundEngine.playHitmarker(false);
    }
  };

  const handleResetDefaults = () => {
    setLocalSettings({ ...DEFAULT_SETTINGS });
    onUpdateSettings({ ...DEFAULT_SETTINGS });
    soundEngine.playReload('in');
  };

  const handleKeybindCapture = (bindAction: string, keyName: string) => {
    const currentBinds = { ...(localSettings.keybinds || DEFAULT_SETTINGS.keybinds) };
    (currentBinds as any)[bindAction] = keyName;
    handleChange('keybinds', currentBinds);
    setRebindingKey(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 select-none font-mono">
      <div className="w-full max-w-4xl bg-[#090b10] border border-neutral-800 rounded-lg flex flex-col max-h-[92vh] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 p-4 sm:p-5 bg-gradient-to-r from-red-950/30 to-neutral-950">
          <div className="flex items-center gap-3">
            <Sliders className="w-5 h-5 text-red-500" />
            <div>
              <h2 className="text-xl font-black tracking-wider text-white uppercase">
                TACTICAL CONFIGURATION
              </h2>
              <p className="text-[11px] text-neutral-400">
                Performance optimization, controls, audio, and visual ergonomics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold text-neutral-300 hover:text-white transition cursor-pointer rounded-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>DEFAULTS</span>
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer rounded-md shadow-[0_0_12px_rgba(239,68,68,0.4)]"
            >
              <Check className="w-4 h-4" />
              <span>SAVE & CLOSE</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-800 bg-neutral-950/80 overflow-x-auto text-xs font-semibold uppercase">
          {[
            { id: 'controls', label: 'Controls & Aim', icon: Sliders },
            { id: 'graphics', label: 'Graphics & FPS', icon: Monitor },
            { id: 'audio', label: 'Audio & SFX', icon: Volume2 },
            { id: 'hud', label: 'HUD & Minimap', icon: Crosshair },
            { id: 'keybinds', label: 'Keybinds', icon: Keyboard },
            { id: 'system', label: 'System & Save', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-r border-neutral-800 transition cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-neutral-900 text-red-400 border-b-2 border-b-red-500 font-bold'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
          {/* TAB 1: CONTROLS & SENSITIVITY */}
          {activeTab === 'controls' && (
            <div className="space-y-4">
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-bold text-white uppercase block">
                      LOOK SENSITIVITY
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Standard mouse rotation rate
                    </span>
                  </div>
                  <span className="text-amber-400 font-bold text-sm">
                    {localSettings.sensitivity}
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="1"
                  value={localSettings.sensitivity}
                  onChange={(e) => handleChange('sensitivity', parseInt(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-bold text-white uppercase block">
                      ADS SENSITIVITY MULTIPLIER
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Fine-aim precision multiplier when looking down sights
                    </span>
                  </div>
                  <span className="text-amber-400 font-bold text-sm">
                    {localSettings.adsSensitivityMultiplier}x
                  </span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.5"
                  step="0.05"
                  value={localSettings.adsSensitivityMultiplier}
                  onChange={(e) => handleChange('adsSensitivityMultiplier', parseFloat(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span className="font-bold text-white uppercase block">
                      FIELD OF VIEW (FOV)
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Camera perspective angle
                    </span>
                  </div>
                  <span className="text-amber-400 font-bold text-sm">
                    {localSettings.fov}°
                  </span>
                </div>
                <input
                  type="range"
                  min="65"
                  max="105"
                  step="1"
                  value={localSettings.fov}
                  onChange={(e) => handleChange('fov', parseInt(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: GRAPHICS & FPS */}
          {activeTab === 'graphics' && (
            <div className="space-y-4">
              {/* Preset Selector */}
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="font-bold text-white uppercase mb-1">
                  GRAPHICS PRESET
                </div>
                <div className="text-[11px] text-neutral-400 mb-3">
                  Auto measures framerate for the first 5 seconds and optimizes render scale and shadows.
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'auto'] as GraphicsQuality[]).map((q) => (
                    <button
                      key={q}
                      onClick={() => handleChange('graphicsQuality', q)}
                      className={`p-3 rounded-md border text-center font-bold uppercase transition-all cursor-pointer ${
                        localSettings.graphicsQuality === q
                          ? 'bg-red-950/40 border-red-500 text-red-400 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <div>{q}</div>
                      <div className="text-[9px] font-normal text-neutral-500 mt-0.5">
                        {q === 'low'
                          ? '0.75x Scale / No Shadow'
                          : q === 'medium'
                          ? '0.90x Scale / 512 Shadow'
                          : q === 'high'
                          ? 'Full 1.25x / 1024 Shadow'
                          : 'Dynamic 5s Benchmark'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* FPS Cap */}
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="font-bold text-white uppercase mb-1">
                  FRAMERATE LIMIT
                </div>
                <div className="text-[11px] text-neutral-400 mb-3">
                  Prevents GPU overheating and battery drain.
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['30', '60', 'unlimited'] as const).map((cap) => (
                    <button
                      key={cap}
                      onClick={() => handleChange('fpsCap', cap)}
                      className={`p-2.5 rounded-md border text-center font-bold uppercase transition-all cursor-pointer ${
                        localSettings.fpsCap === cap
                          ? 'bg-red-950/40 border-red-500 text-red-400'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                      }`}
                    >
                      {cap === 'unlimited' ? 'UNLIMITED' : `${cap} FPS`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">DISPLAY FPS COUNTER</span>
                    <span className="text-[11px] text-neutral-400">Shows real-time framerate and frame latency</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.showFpsCounter}
                    onChange={(e) => handleChange('showFpsCounter', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                  />
                </label>

                <div className="h-px bg-neutral-800" />

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">BLOOD & GORE FX</span>
                    <span className="text-[11px] text-neutral-400">Dynamic pooled blood burst splatter on hits</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.bloodEffects}
                    onChange={(e) => handleChange('bloodEffects', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white uppercase">MASTER VOLUME</span>
                  <span className="text-amber-400 font-bold">{Math.round(localSettings.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={localSettings.masterVolume}
                  onChange={(e) => handleChange('masterVolume', parseFloat(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>

              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white uppercase">SFX VOLUME</span>
                  <span className="text-amber-400 font-bold">{Math.round(localSettings.sfxVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={localSettings.sfxVolume}
                  onChange={(e) => handleChange('sfxVolume', parseFloat(e.target.value))}
                  className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
              </div>
            </div>
          )}

          {/* TAB 4: HUD */}
          {activeTab === 'hud' && (
            <div className="space-y-4">
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">RADIAL COMPASS BANNER</span>
                    <span className="text-[11px] text-neutral-400">Shows objective waypoint direction and north bearing</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.showCompass}
                    onChange={(e) => handleChange('showCompass', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                  />
                </label>

                <div className="h-px bg-neutral-800" />

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">TACTICAL MINIMAP</span>
                    <span className="text-[11px] text-neutral-400">Top-right radar displaying nearby threat blips</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.showMinimap}
                    onChange={(e) => handleChange('showMinimap', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                  />
                </label>

                <div className="h-px bg-neutral-800" />

                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-white block">DAMAGE DIRECTION INDICATOR</span>
                    <span className="text-[11px] text-neutral-400">Red arc indicator pointing to incoming attack sources</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={localSettings.damageIndicator}
                    onChange={(e) => handleChange('damageIndicator', e.target.checked)}
                    className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          )}

          {/* TAB 5: KEYBINDS */}
          {activeTab === 'keybinds' && (
            <div className="space-y-2">
              <div className="text-[11px] text-neutral-400 mb-2">
                Click any action to rebind, then press the desired keyboard key.
              </div>

              {[
                { action: 'moveForward', label: 'Move Forward', key: 'W' },
                { action: 'moveBackward', label: 'Move Backward', key: 'S' },
                { action: 'moveLeft', label: 'Strafe Left', key: 'A' },
                { action: 'moveRight', label: 'Strafe Right', key: 'D' },
                { action: 'sprint', label: 'Tactical Sprint', key: 'Shift' },
                { action: 'crouch', label: 'Crouch (Quiet)', key: 'C' },
                { action: 'reload', label: 'Reload Magazine', key: 'R' },
                { action: 'melee', label: 'Combat Knife Melee', key: 'V / F' },
                { action: 'grenade', label: 'Throw Frag Grenade', key: 'G' },
                { action: 'interact', label: 'Interact / Search', key: 'E' },
                { action: 'medkit', label: 'Quick Medkit', key: 'H' },
                { action: 'armor', label: 'Insert Armor Plate', key: 'J' },
                { action: 'flashlight', label: 'Toggle Flashlight', key: 'L' },
                { action: 'thermal', label: 'Toggle Thermal Optics', key: 'T' },
              ].map((bind) => (
                <div
                  key={bind.action}
                  className="p-3 bg-neutral-950 border border-neutral-800 rounded-md flex items-center justify-between"
                >
                  <span className="font-semibold text-neutral-200">{bind.label}</span>
                  <div className="px-3 py-1 bg-neutral-900 border border-neutral-700 text-amber-400 font-bold rounded-sm text-xs">
                    {bind.key}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 6: SYSTEM & SAVE */}
          {activeTab === 'system' && (
            <div className="space-y-4">
              <div className="bg-neutral-950 border border-neutral-800 p-4 rounded-md space-y-2">
                <div className="font-bold text-white uppercase">SAVE DATA MANAGEMENT</div>
                <p className="text-[11px] text-neutral-400">
                  Player progression, coins, weapon upgrade levels, daily missions, and career stats are saved automatically to local storage using versioned schema protection.
                </p>
              </div>

              <div className="bg-red-950/20 border border-red-500/40 p-4 rounded-md space-y-3">
                <div className="flex items-center gap-2 text-red-400 font-bold uppercase">
                  <AlertTriangle className="w-4 h-4" />
                  <span>DANGER ZONE: RESET PROGRESS</span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Permanently wipe all accumulated coins, player level, unlocked weapons, attachments, and upgrade tiers. This action cannot be undone.
                </p>

                {showResetConfirm ? (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => {
                        onResetProgress?.();
                        setShowResetConfirm(false);
                      }}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md uppercase tracking-wider text-[11px] cursor-pointer"
                    >
                      CONFIRM WIPE ALL PROGRESS
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-md uppercase tracking-wider text-[11px] cursor-pointer"
                    >
                      CANCEL
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="px-4 py-2 bg-red-950/40 hover:bg-red-900/60 border border-red-500/50 text-red-400 font-bold rounded-md uppercase tracking-wider text-[11px] cursor-pointer flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>RESET ALL PROGRESS</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
