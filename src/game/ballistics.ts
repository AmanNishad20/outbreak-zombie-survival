import * as THREE from 'three';
import { BulletProjectile, GrenadeProjectile, ZombieInstance } from './types';
import { soundEngine } from './audio';
import { getTerrainHeight } from './world';

export interface BallisticsSystem {
  bullets: BulletProjectile[];
  grenades: GrenadeProjectile[];
  particles: {
    mesh: THREE.Mesh;
    velocity: THREE.Vector3;
    life: number;
    maxLife: number;
    color: number;
    active: boolean;
  }[];
  update(
    dt: number,
    zombies: ZombieInstance[],
    onHit: (zombie: ZombieInstance, damage: number, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onKill: (zombie: ZombieInstance, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onCameraShake?: (intensity: number) => void
  ): void;
  spawnBullet(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    velocityMps: number,
    damage: number,
    headshotMult: number,
    maxRange: number,
    spread: number,
    isPellet?: boolean,
    isEnergy?: boolean
  ): void;
  throwGrenade(origin: THREE.Vector3, direction: THREE.Vector3): void;
  performKnifeSlash(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    zombies: ZombieInstance[],
    onHit: (zombie: ZombieInstance, damage: number, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onKill: (zombie: ZombieInstance, isHeadshot: boolean, hitPoint: THREE.Vector3) => void
  ): boolean;
  createBloodBurst(point: THREE.Vector3, normal: THREE.Vector3, scale?: number): void;
  createExplosionFX(point: THREE.Vector3): void;
  setParticleQuality(quality: 'high' | 'medium' | 'low'): void;
}

export function createBallistics(scene: THREE.Scene): BallisticsSystem {
  const bullets: BulletProjectile[] = [];
  const grenades: GrenadeProjectile[] = [];
  let particleQuality: 'high' | 'medium' | 'low' = 'high';

  // --- 1. POOLED BULLETS (Zero runtime mesh allocation/destruction) ---
  const MAX_BULLETS = 80;
  const tracerGeom = new THREE.CylinderGeometry(0.014, 0.014, 0.38, 5);
  tracerGeom.rotateX(Math.PI / 2);

  const standardTracerMat = new THREE.MeshBasicMaterial({
    color: 0xffe066,
    transparent: true,
    opacity: 0.95,
  });

  const energyTracerMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.98,
  });

  const bulletPool: BulletProjectile[] = [];
  for (let i = 0; i < MAX_BULLETS; i++) {
    const mesh = new THREE.Mesh(tracerGeom, standardTracerMat);
    mesh.visible = false;
    scene.add(mesh);

    bulletPool.push({
      id: i + 1,
      position: { x: 0, y: -100, z: 0 },
      previousPosition: { x: 0, y: -100, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
      damage: 30,
      headshotMultiplier: 2.0,
      rangeTraveled: 0,
      maxRange: 150,
      gravity: 9.8,
      alive: false,
      mesh,
      isPellet: false,
    });
  }

  // --- 2. POOLED PARTICLES (Blood & Debris) ---
  const MAX_PARTICLES = 160;
  const particlePool: {
    mesh: THREE.Mesh;
    velocity: THREE.Vector3;
    life: number;
    maxLife: number;
    color: number;
    active: boolean;
  }[] = [];

  const particleGeom = new THREE.BoxGeometry(0.055, 0.055, 0.055);
  const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  for (let i = 0; i < MAX_PARTICLES; i++) {
    const mesh = new THREE.Mesh(particleGeom, particleMat.clone());
    mesh.visible = false;
    scene.add(mesh);
    particlePool.push({
      mesh,
      velocity: new THREE.Vector3(),
      life: 0,
      maxLife: 0.5,
      color: 0xffffff,
      active: false,
    });
  }

  // Reusable grenade assets
  let nextGrenadeId = 1;
  const grenadeMat = new THREE.MeshStandardMaterial({
    color: 0x3d472c,
    roughness: 0.6,
    metalness: 0.5,
  });
  const grenadeGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8);

  // Pre-allocated math vectors for zero garbage collection
  const _spreadVec = new THREE.Vector3();
  const _finalDir = new THREE.Vector3();
  const _upVec = new THREE.Vector3(0, 0, -1);
  const _rayStart = new THREE.Vector3();
  const _rayDir = new THREE.Vector3();
  const _hitPoint = new THREE.Vector3();
  const _tempVecA = new THREE.Vector3();

  function setParticleQuality(quality: 'high' | 'medium' | 'low') {
    particleQuality = quality;
  }

  function spawnPooledParticle(
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    color: number,
    duration: number,
    scale: number = 1
  ) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particlePool[i];
      if (!p.active) {
        p.active = true;
        p.mesh.visible = true;
        p.mesh.position.copy(pos);
        p.mesh.scale.set(scale, scale, scale);
        (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(color);
        p.velocity.copy(vel);
        p.life = 0;
        p.maxLife = duration;
        p.color = color;
        return;
      }
    }
  }

  function spawnBullet(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    velocityMps: number,
    damage: number,
    headshotMult: number,
    maxRange: number,
    spread: number,
    isPellet: boolean = false,
    isEnergy: boolean = false
  ) {
    // Find an inactive bullet from the pool
    let bullet: BulletProjectile | null = null;
    for (let i = 0; i < MAX_BULLETS; i++) {
      if (!bulletPool[i].alive) {
        bullet = bulletPool[i];
        break;
      }
    }

    if (!bullet) return; // Pool full, gracefully skip extra projectile

    _spreadVec.set(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread
    );
    _finalDir.copy(direction).add(_spreadVec).normalize();

    bullet.mesh.material = isEnergy ? energyTracerMat : standardTracerMat;
    bullet.mesh.position.copy(origin);
    bullet.mesh.quaternion.setFromUnitVectors(_upVec, _finalDir);
    bullet.mesh.visible = true;

    bullet.position.x = origin.x;
    bullet.position.y = origin.y;
    bullet.position.z = origin.z;
    bullet.previousPosition.x = origin.x;
    bullet.previousPosition.y = origin.y;
    bullet.previousPosition.z = origin.z;

    bullet.velocity.x = _finalDir.x * velocityMps;
    bullet.velocity.y = _finalDir.y * velocityMps;
    bullet.velocity.z = _finalDir.z * velocityMps;

    bullet.damage = damage;
    bullet.headshotMultiplier = headshotMult;
    bullet.rangeTraveled = 0;
    bullet.maxRange = maxRange;
    bullet.gravity = isEnergy ? 1.0 : 9.8;
    bullet.alive = true;
    bullet.isPellet = isPellet;

    bullets.push(bullet);
  }

  function throwGrenade(origin: THREE.Vector3, direction: THREE.Vector3) {
    const mesh = new THREE.Mesh(grenadeGeom, grenadeMat);
    mesh.position.copy(origin);
    mesh.castShadow = true;
    scene.add(mesh);

    const throwVel = direction.clone().multiplyScalar(22).add(new THREE.Vector3(0, 5.5, 0));

    grenades.push({
      id: `grenade_${nextGrenadeId++}`,
      position: { x: origin.x, y: origin.y, z: origin.z },
      velocity: { x: throwVel.x, y: throwVel.y, z: throwVel.z },
      mesh,
      timer: 1.8,
      maxTimer: 1.8,
      damage: 400,
      radius: 12.0,
      alive: true,
    });
  }

  function performKnifeSlash(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    zombies: ZombieInstance[],
    onHit: (zombie: ZombieInstance, damage: number, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onKill: (zombie: ZombieInstance, isHeadshot: boolean, hitPoint: THREE.Vector3) => void
  ): boolean {
    const maxRange = 2.6;
    let hitFound = false;

    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (z.state === 'dead') continue;

      const toZombieX = z.position.x - origin.x;
      const toZombieZ = z.position.z - origin.z;
      const dist = Math.hypot(toZombieX, toZombieZ);

      if (dist <= maxRange) {
        const dot = (toZombieX * direction.x + toZombieZ * direction.z) / dist;
        if (dot > 0.6) {
          hitFound = true;
          const hitDamage = 140;
          z.health -= hitDamage;

          _hitPoint.set(z.position.x, z.position.y + 1.3, z.position.z);
          _tempVecA.copy(direction).negate();
          createBloodBurst(_hitPoint, _tempVecA, 1.5);
          onHit(z, hitDamage, true, _hitPoint);

          if (z.health <= 0) {
            z.state = 'dead';
            onKill(z, true, _hitPoint);
          } else {
            z.state = 'stagger';
            z.stateTimer = 0.35;
          }
          break;
        }
      }
    }

    soundEngine.playKnifeSlash(hitFound);
    return hitFound;
  }

  function createBloodBurst(point: THREE.Vector3, normal: THREE.Vector3, scale: number = 1) {
    const count = particleQuality === 'low' ? 3 : particleQuality === 'medium' ? 6 : 9;
    for (let i = 0; i < count; i++) {
      _tempVecA.set(
        normal.x + (Math.random() - 0.5) * 2,
        normal.y + Math.random() * 2,
        normal.z + (Math.random() - 0.5) * 2
      ).normalize().multiplyScalar((2 + Math.random() * 4) * scale);

      spawnPooledParticle(point, _tempVecA, 0x8a0303, 0.35 + Math.random() * 0.2, scale);
    }
  }

  function createExplosionFX(point: THREE.Vector3) {
    const burstCount = particleQuality === 'low' ? 14 : particleQuality === 'medium' ? 24 : 36;
    const colors = [0xffffff, 0xffbb22, 0xff5500, 0x555555];

    for (let i = 0; i < burstCount; i++) {
      _tempVecA.set(
        (Math.random() - 0.5) * 16,
        Math.random() * 14 + 2,
        (Math.random() - 0.5) * 16
      );
      const col = colors[Math.floor(Math.random() * colors.length)];
      const dur = 0.5 + Math.random() * 0.5;
      spawnPooledParticle(point, _tempVecA, col, dur, 1.8);
    }
  }

  function update(
    dt: number,
    zombies: ZombieInstance[],
    onHit: (zombie: ZombieInstance, damage: number, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onKill: (zombie: ZombieInstance, isHeadshot: boolean, hitPoint: THREE.Vector3) => void,
    onCameraShake?: (intensity: number) => void
  ) {
    // 1. Update Grenades
    for (let i = grenades.length - 1; i >= 0; i--) {
      const g = grenades[i];
      if (!g.alive) {
        scene.remove(g.mesh);
        grenades.splice(i, 1);
        continue;
      }

      g.timer -= dt;

      g.velocity.y -= 18.0 * dt;
      g.position.x += g.velocity.x * dt;
      g.position.y += g.velocity.y * dt;
      g.position.z += g.velocity.z * dt;

      g.mesh.rotation.x += dt * 10;
      g.mesh.rotation.z += dt * 8;

      const groundY = getTerrainHeight(g.position.x, g.position.z) + 0.15;
      if (g.position.y <= groundY) {
        g.position.y = groundY;
        g.velocity.y = -g.velocity.y * 0.45;
        g.velocity.x *= 0.65;
        g.velocity.z *= 0.65;
      }

      g.mesh.position.set(g.position.x, g.position.y, g.position.z);

      if (g.timer <= 0) {
        g.alive = false;
        scene.remove(g.mesh);

        const boomPos = new THREE.Vector3(g.position.x, g.position.y + 0.3, g.position.z);
        soundEngine.playExplosion();
        createExplosionFX(boomPos);
        onCameraShake?.(0.08);

        for (let zIdx = 0; zIdx < zombies.length; zIdx++) {
          const z = zombies[zIdx];
          if (z.state === 'dead') continue;

          const dist = Math.hypot(z.position.x - g.position.x, z.position.z - g.position.z);
          if (dist <= g.radius) {
            const factor = 1 - (dist / g.radius);
            const aoeDamage = Math.round(g.damage * factor);
            z.health -= aoeDamage;

            const zPos = new THREE.Vector3(z.position.x, z.position.y + 1, z.position.z);
            _tempVecA.set(0, 1, 0);
            createBloodBurst(zPos, _tempVecA, 1.6);
            onHit(z, aoeDamage, false, zPos);

            if (z.health <= 0) {
              z.state = 'dead';
              onKill(z, false, zPos);
            } else {
              z.state = 'stagger';
              z.stateTimer = 0.5;
            }
          }
        }
      }
    }

    // 2. Update Pooled Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      if (!b.alive) {
        b.mesh.visible = false;
        bullets.splice(i, 1);
        continue;
      }

      b.previousPosition.x = b.position.x;
      b.previousPosition.y = b.position.y;
      b.previousPosition.z = b.position.z;

      b.velocity.y -= b.gravity * dt;

      const stepX = b.velocity.x * dt;
      const stepY = b.velocity.y * dt;
      const stepZ = b.velocity.z * dt;

      b.position.x += stepX;
      b.position.y += stepY;
      b.position.z += stepZ;

      const stepDist = Math.hypot(stepX, stepY, stepZ);
      b.rangeTraveled += stepDist;

      b.mesh.position.set(b.position.x, b.position.y, b.position.z);
      _rayDir.set(b.velocity.x, b.velocity.y, b.velocity.z).normalize();
      b.mesh.quaternion.setFromUnitVectors(_upVec, _rayDir);

      if (b.rangeTraveled >= b.maxRange || b.position.y < -5) {
        b.alive = false;
        b.mesh.visible = false;
        bullets.splice(i, 1);
        continue;
      }

      _rayStart.set(b.previousPosition.x, b.previousPosition.y, b.previousPosition.z);
      const segmentLen = Math.hypot(
        b.position.x - b.previousPosition.x,
        b.position.y - b.previousPosition.y,
        b.position.z - b.previousPosition.z
      );

      let bulletHit = false;

      for (let zIdx = 0; zIdx < zombies.length; zIdx++) {
        const z = zombies[zIdx];
        if (z.state === 'dead') continue;

        const zScale = z.type === 'overlord' ? 1.85 : z.type === 'brute' ? 1.45 : z.type === 'runner' ? 0.92 : 1.0;
        const zRadius = 0.55 * zScale;
        const zHeight = 2.0 * zScale;

        const zMinY = z.position.y;
        const zMaxY = z.position.y + zHeight;

        const toZombieX = z.position.x - _rayStart.x;
        const toZombieZ = z.position.z - _rayStart.z;
        const proj = (toZombieX * _rayDir.x + toZombieZ * _rayDir.z);

        if (proj >= 0 && proj <= segmentLen + zRadius) {
          const hitCheckX = _rayStart.x + _rayDir.x * proj;
          const hitCheckY = _rayStart.y + _rayDir.y * proj;
          const hitCheckZ = _rayStart.z + _rayDir.z * proj;

          const distHoriz = Math.hypot(hitCheckX - z.position.x, hitCheckZ - z.position.z);

          if (distHoriz <= zRadius && hitCheckY >= zMinY && hitCheckY <= zMaxY) {
            bulletHit = true;
            b.alive = false;
            b.mesh.visible = false;
            bullets.splice(i, 1);

            _hitPoint.set(hitCheckX, hitCheckY, hitCheckZ);
            const headThreshold = zMinY + 1.55 * zScale;
            const isHeadshot = hitCheckY >= headThreshold;

            let finalDamage = b.damage;
            if (isHeadshot) {
              finalDamage = b.damage * b.headshotMultiplier;
            } else if (hitCheckY < zMinY + 0.8 * zScale) {
              finalDamage = b.damage * 0.75;
            }

            if (b.rangeTraveled > 60) {
              const dropFactor = Math.max(0.65, 1 - (b.rangeTraveled - 60) / 180);
              finalDamage *= dropFactor;
            }

            z.health -= finalDamage;
            _tempVecA.copy(_rayDir).negate();
            createBloodBurst(_hitPoint, _tempVecA);

            onHit(z, Math.round(finalDamage), isHeadshot, _hitPoint);

            if (z.health <= 0) {
              z.state = 'dead';
              onKill(z, isHeadshot, _hitPoint);
            } else {
              z.state = 'stagger';
              z.stateTimer = 0.18;
            }
            break;
          }
        }
      }

      if (bulletHit) continue;
    }

    // 3. Update Pooled Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = particlePool[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      p.velocity.y -= 9.8 * dt;
      p.mesh.position.addScaledVector(p.velocity, dt);

      const progress = p.life / p.maxLife;
      const s = Math.max(0.01, 1 - progress);
      p.mesh.scale.set(s, s, s);
    }
  }

  return {
    bullets,
    grenades,
    particles: particlePool,
    update,
    spawnBullet,
    throwGrenade,
    performKnifeSlash,
    createBloodBurst,
    createExplosionFX,
    setParticleQuality,
  };
}
