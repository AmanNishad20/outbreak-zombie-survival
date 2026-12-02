# Outbreak: Dead Zone — Tactical 3D FPS Zombie Survival (v3.0)

> A modern, browser-based 3D zombie survival shooter featuring realistic ballistics, weapon customization in the Gunsmith workbench, deep tactical controls (Call of Duty / PUBG game feel), 5 game modes, and an open-world exploration sandbox.

---

## 🎮 Key Features & Upgrades

### 1. Performance & Hardware Optimization
- **Object Pooling**: Zero runtime object instantiation or deletion during gameplay. Pre-allocated 35-zombie pool, 80-bullet ballistic pool, and 160-particle blood/debris pool.
- **GPU Instanced Mesh Architecture**: 150 pine trees, 45 rock boulders, and 60 sandbag barricades batched into 5 instanced meshes, reducing draw calls from ~900 down to ~15.
- **Graphics Quality Presets (Low / Medium / High / Auto)**:
  - **Auto**: Samples framerate for the first 5 seconds to select an optimal preset, then dynamically scales pixel ratio and shadow fidelity to maintain 60 FPS.
  - **Low**: 0.75x render scale, shadows disabled, short draw distance, simple fog, capped at 15 active zombies.
  - **Medium**: 0.90x render scale, 512 shadow maps, capped at 25 active zombies.
  - **High**: Full 1.25x pixel ratio, 1024 shadow maps, high-density particle bursts, up to 35 active zombies.
- **Framerate Limiter**: 30 FPS, 60 FPS, or Unlimited toggle to save laptop battery and prevent thermal throttling.
- **Loading Screen**: Pre-warms WebGL shaders and populates object pools with a progress bar before match deployment.

---

### 2. Progression, Coins & Versioned Save System
- **Level 1 to 50 XP Curve**: Earn combat XP from eliminations, headshot precision, wave defense, and helicopter extractions.
- **Coins Economy**: Earn bounties from zombie kills, daily login bonuses (+500 Coins), and mission victories.
- **Weapon Unlock Progression**:
  - **Lv. 1**: Glock 19 Gen5 Sidearm
  - **Lv. 3**: KRISS Vector .45 SMG
  - **Lv. 6**: SPAS-12 Tactical Breacher
  - **Lv. 10**: M4A1 SOPMOD Carbine
  - **Lv. 15**: AK-47 Battle Rifle
  - **Lv. 20**: AWM .338 Lapua Magnum
  - **Lv. 30**: M249 SAW Light Machine Gun
  - **Lv. 40**: ARC-7 Plasma Coil Energy Weapon
- **Versioned Local Storage**: Safe try/catch persistence for high scores, unlocks, upgrade tiers, and career stats with a "Reset Progress" fail-safe option.

---

### 3. Gunsmith Armory & Equipment Bench
- **5-Tier Weapon Upgrades**:
  1. *Stopping Power* (+12% Damage & penetration)
  2. *Cyclic Action* (+8% Fire Rate RPM)
  3. *Magazine Well* (+15% Cartridge Capacity)
  4. *Quick Mag Release* (-8% Reload Time)
  5. *Recoil Buffer* (-12% Vertical Kick)
  6. *Match-Grade Barrel* (-15% Hipfire Spread & ADS Dispersion)
- **Modular Attachments**: Optics (Red Dot, Holographic, ACOG 4x, Sniper 8x), Muzzles (Suppressor, Compensator, Flash Hider), Extended/Drum Mags, Grips, and Camouflage skins.
- **Operator Equipment Conditioning**: Ballistic Kevlar Vest (damage reduction), Vitality HP, Cardio Endurance, Ordnance Rigging, and High-Lumen Flashlight.
- **Supply Depot**: Purchase Ammo Boxes, Trauma Medkits, Frag Grenades, and Armor Plates using earned coins.
- **3D Rotating Turntable**: Interactive 360-degree weapon inspection bench.

---

### 4. 5 Combat Operation Modes
1. **Open-World Tactical Extraction**:
   - Scavenge the military outpost at `(-45, 20)` for the encrypted Keycard.
   - Scale the Radio Tower at `(10, 110)` and activate the distress beacon.
   - Defend the helipad at `(24, 110)` during a 45-second horde wave and board the helicopter.
   - 2 tactical respawns allowed before match defeat (10-minute operation limit).
2. **Outpost Echo Lockdown**:
   - 10 escalating defense waves. Protect the central Power Generator at `(0, 0)`.
   - Wave 5: Armored Brute Boss encounter.
   - Wave 10: Mega-Boss Overlord battle with carapace armor.
   - 20-second prep phases between waves to rearm and heal.
3. **Night Infiltration (Stealth Protocol)**:
   - Recover 3 encrypted Data Drives in the dark without alerting infected patrols.
   - Noise & Alarm Meter: unsuppressed gunfire and sprinting elevate the alarm. At 100%, aggressive runner hordes deploy.
   - Toggle Thermal Goggles (`T`) to pierce through shadows and spot lurking crawlers.
4. **Quarantine CQB Blitz**:
   - 4-minute initial countdown timer in close quarters.
   - Each elimination adds **+3 seconds** to the clock.
   - Maintain a killstreak within 3.5s to build a **5.0x Combo Multiplier** for high-score rankings.
5. **Endless Outbreak**:
   - Infinite wave survival with escalating density.
   - Random combat modifiers every 3 waves (Sprint Frenzy, Thick Fog, Double Damage).
   - Boss encounter every 5 waves.

---

### 5. In-Game Feel & Combat Feedback
- **Zombie Loot Drops**: 45% drop rate on kills (Ammo packs, Health vials, and Coin pouches) with spinning 3D pick-up models and a 20-second despawn timer.
- **Dynamic Hitmarkers**: White for body hits, Red for headshots, and Gold for lethal eliminations.
- **Directional Damage Indicator**: Red vignette showing attacker bearing.
- **3 Daily Combat Missions & 12 Career Achievements** with claimable coin rewards.

---

### 6. Mobile & Viewport Handling
- Automatic viewport guard: Displays a responsive tactical briefing page on screens narrower than 900px or touch devices to preserve desktop FPS gameplay fidelity.

---

## ⌨️ Controls & Keybinds

| Key / Action | Combat Function |
|---|---|
| **W, A, S, D** | Operator Movement (WASD Locomotion) |
| **Mouse Look** | Smooth Pitch & Yaw Aim Rotation |
| **Left Click** | Fire Weapon (Full-Auto / Semi-Auto) |
| **Right Click** | Aim Down Sights (ADS Precision Zoom) |
| **Shift** | Tactical Combat Sprint (Increases Noise) |
| **C / Ctrl** | Crouch (Silent Locomotion & Reduced Recoil) |
| **Space** | Jump / Mantle Obstacles |
| **R** | Tactical Magazine Reload |
| **G** | Throw High-Explosive Frag Grenade |
| **V / F** | Quick Melee Combat Knife Slash |
| **E** | Search Supply Crates / Retrieve Keycard / Download Drives |
| **H** | Apply Emergency Field Medkit (+50 HP) |
| **J** | Insert Kevlar Armor Plate (+50 Armor) |
| **L** | Toggle Weapon Flashlight |
| **T** | Toggle Thermal Optics (Night Infiltration) |
| **1, 2, 3, 4, 5** | Quick-Swap Primary Weapon Slots |
| **B** | Open Gunsmith Armory Bench |
| **O** | Open Tactical Settings Menu |
| **M** | Open Daily Missions & Achievements |
| **ESC** | Pause Game / Return to Menu |

---

## 🎮 Gamepad Support

Standard Gamepad API controller support is built-in:
- **Left Stick**: Movement (WASD)
- **Right Stick**: Look Rotation (Sensitivity-scaled)
- **Right Trigger (RT)**: Fire Weapon
- **Left Trigger (LT)**: Aim Down Sights
- **Button A**: Jump
- **Button B**: Combat Knife Melee
- **Button X**: Reload Magazine
- **Button Y**: Switch Weapon Slot
- **Left Bumper (LB)**: Throw Frag Grenade

---

## 🛠️ Local Setup Guide

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)

Verify your environment:
```bash
node -v
npm -v
```

### Installation
1. Clone or download the repository:
```bash
git clone <repository-url>
cd outbreak-dead-zone
```

2. Install dependencies:
```bash
npm install
```

### Running the Development Server
```bash
npm run dev
```
Navigate your browser to `http://localhost:3000`.

### Production Build
```bash
npm run build
npm run preview
```

### Type Checking & Linting
```bash
npm run lint
```

---

## 📁 Code Architecture

```
├── index.html                   # HTML entry point with fonts and OpenGraph metadata
├── metadata.json                # AI Studio application metadata
├── package.json                 # Dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite configuration with Tailwind CSS v4
├── README.md                    # Local setup and gameplay documentation
└── src/
    ├── main.tsx                 # React DOM mount point
    ├── App.tsx                  # Main app state, modal coordinator & mobile guard
    ├── index.css                # Tailwind CSS imports & tactical HUD styles
    ├── components/
    │   ├── LoadingScreen.tsx    # Asset compiling progress bar
    │   ├── MobileBlocker.tsx    # Responsive desktop recommendation page
    │   ├── TitleScreen.tsx      # Terminal home screen with Level/XP/Coins top bar
    │   ├── MissionBriefingModal.tsx # Pre-mission tactical checklist & threat selector
    │   ├── MatchSummaryModal.tsx    # After-action report with stars & rewards
    │   ├── GameHUD.tsx          # Minimal HUD with vital meters, compass & hitmarkers
    │   ├── GunsmithModal.tsx    # 3D turntable weapon & equipment bench
    │   ├── MissionsModal.tsx    # Daily combat orders & 12 career achievements
    │   ├── SettingsModal.tsx    # Graphics presets, FPS cap, keybinds, and progress wipe
    │   └── PauseModal.tsx       # In-game pause menu
    └── game/
        ├── types.ts             # TypeScript definitions for weapons, modes, settings, ballistics
        ├── engine.ts            # Core 3D engine (player physics, camera, game loop, AI)
        ├── world.ts             # 440m open-world terrain with InstancedMesh trees & props
        ├── models.ts            # Procedural 3D composite models (weapons, zombies, drops, core)
        ├── ballistics.ts        # Ballistics simulation, pooled bullets, grenades, knife slashes
        ├── progression.ts       # Level 1-50 XP curve, coins, daily missions, save/load
        ├── upgrades.ts          # Weapon & equipment upgrade tiers, costs, and supplies
        ├── audio.ts             # Procedural Web Audio API sound synthesis engine
        ├── weaponsData.ts       # Weapons registry and attachment ballistic modifiers
        └── textures.ts          # Procedural canvas textures (camos, reticles, muzzle flashes)
```

---

## 📜 License

Apache-2.0
