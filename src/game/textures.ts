import * as THREE from 'three';

/**
 * Procedural CanvasTextures generator for Outbreak: Dead Zone
 * Ensures 0 external image dependencies and sharp PBR rendering.
 */

// Helper to create HTML5 2D Canvas
function createProceduralCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/**
 * Red dot sight reticle texture (illuminated glowing dot with crisp ring)
 */
export function createRedDotTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  // Outer subtle circle
  ctx.strokeStyle = 'rgba(255, 30, 30, 0.4)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.stroke();

  // Cross ticks
  ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)';
  ctx.lineWidth = 3;
  // Left tick
  ctx.beginPath(); ctx.moveTo(40, 128); ctx.lineTo(60, 128); ctx.stroke();
  // Right tick
  ctx.beginPath(); ctx.moveTo(196, 128); ctx.lineTo(216, 128); ctx.stroke();
  // Top tick
  ctx.beginPath(); ctx.moveTo(128, 40); ctx.lineTo(128, 60); ctx.stroke();
  // Bottom tick
  ctx.beginPath(); ctx.moveTo(128, 196); ctx.lineTo(128, 216); ctx.stroke();

  // Center glowing red dot
  const grad = ctx.createRadialGradient(128, 128, 1, 128, 128, 8);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.3, '#ff2222');
  grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Holographic EOTech sight reticle
 */
export function createHoloTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = '#ff3311';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 85, 0, Math.PI * 2);
  ctx.stroke();

  // Outer crosshairs
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, 128); ctx.lineTo(43, 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(213, 128); ctx.lineTo(236, 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(128, 20); ctx.lineTo(128, 43); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(128, 213); ctx.lineTo(128, 236); ctx.stroke();

  // Center 1 MOA crisp point
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(128, 128, 3, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * ACOG 4x Sniper reticle (Chevron with bullet-drop hashmarks)
 */
export function createAcogTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Black crosshair lines
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2.5;

  // Horizontal line
  ctx.beginPath(); ctx.moveTo(60, 256); ctx.lineTo(236, 256); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(276, 256); ctx.lineTo(452, 256); ctx.stroke();

  // Vertical line
  ctx.beginPath(); ctx.moveTo(256, 60); ctx.lineTo(256, 236); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(256, 276); ctx.lineTo(256, 452); ctx.stroke();

  // Illuminated Red Chevron at center
  ctx.strokeStyle = '#ff1100';
  ctx.fillStyle = '#ff2200';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(246, 264);
  ctx.lineTo(256, 248);
  ctx.lineTo(266, 264);
  ctx.stroke();

  // Ballistic Drop hashmarks (100m, 200m, 300m, 400m)
  ctx.strokeStyle = 'rgba(255, 30, 0, 0.85)';
  ctx.lineWidth = 2;
  const drops = [285, 320, 360, 405];
  const widths = [16, 26, 36, 48];
  drops.forEach((y, idx) => {
    const w = widths[idx] / 2;
    ctx.beginPath();
    ctx.moveTo(256 - w, y);
    ctx.lineTo(256 + w, y);
    ctx.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Camo patterns for Weapon Customization
 */
export function createCamoTexture(type: string): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(256, 256);

  if (type === 'desert_camo') {
    ctx.fillStyle = '#b89f78';
    ctx.fillRect(0, 0, 256, 256);
    const colors = ['#8b7355', '#4a3c28', '#d6c6a5'];
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = 15 + Math.random() * 30;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'woodland_digital') {
    ctx.fillStyle = '#2d3e26';
    ctx.fillRect(0, 0, 256, 256);
    const colors = ['#1a2416', '#4a5b3a', '#1e1c15', '#606b4e'];
    for (let x = 0; x < 256; x += 16) {
      for (let y = 0; y < 256; y += 16) {
        if (Math.random() > 0.4) {
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          ctx.fillRect(x, y, 16, 16);
        }
      }
    }
  } else if (type === 'carbon_fiber') {
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#282828';
    for (let x = 0; x < 256; x += 8) {
      for (let y = 0; y < 256; y += 8) {
        if ((x / 8 + y / 8) % 2 === 0) {
          ctx.fillRect(x, y, 4, 4);
          ctx.fillRect(x + 4, y + 4, 4, 4);
        }
      }
    }
  } else if (type === 'obsidian_gold') {
    ctx.fillStyle = '#0f0f12';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#e6b800';
    ctx.lineWidth = 2.5;
    // Gold vein geometric accents
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 256, 0);
      ctx.lineTo(Math.random() * 256, 256);
      ctx.stroke();
    }
  } else {
    // Matte black with subtle gunmetal micro-scratches
    ctx.fillStyle = '#1c1f22';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    for (let i = 0; i < 200; i++) {
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 2 + Math.random() * 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Zombie decayed skin texture with vein splotches
 */
export function createZombieSkinTexture(type: string): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(256, 256);
  
  if (type === 'brute') {
    // Ashen grey-purple armored hide
    ctx.fillStyle = '#3a3a42';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#222228';
  } else if (type === 'runner') {
    // Pale necrotic yellow-white
    ctx.fillStyle = '#5c6450';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#3e4432';
  } else {
    // Standard decaying mottled greenish grey
    ctx.fillStyle = '#475344';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#2c352a';
  }

  // Blood/decay splotches
  for (let i = 0; i < 40; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 4 + Math.random() * 12;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark veins
  ctx.strokeStyle = '#201210';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    let cx = Math.random() * 256;
    let cy = Math.random() * 256;
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += (Math.random() - 0.5) * 30;
      cy += (Math.random() - 0.5) * 30;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Muzzle flash spark texture
 */
export function createMuzzleFlashTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createProceduralCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.2, '#fff1a8');
  grad.addColorStop(0.5, '#ff8000');
  grad.addColorStop(0.8, '#ff2200');
  grad.addColorStop(1, 'rgba(255, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  // Spikes for starburst flash
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(0, 58);
    ctx.lineTo(4, 0);
    ctx.fill();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
