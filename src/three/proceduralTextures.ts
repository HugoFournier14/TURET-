import * as THREE from 'three';

/**
 * Generates crisp procedural canvas textures so the 3D switchgear and
 * architectural stage never depend on external image URLs.
 */
export function createChassisFaceplateTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Dark brushed anodized slate base
  ctx.fillStyle = '#0f141d';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle vertical brushed metal striations
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 1024;
    const alpha = 0.015 + Math.random() * 0.025;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha * 1.4})`;
    ctx.fillRect(x, 0, 1 + Math.random() * 2, 1024);
  }

  // Architectural hairline inset frame
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 940, 940);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, 908, 908);

  // Precision calibration markings at top & bottom
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.font = '600 22px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('TURET · CABOURG', 82, 106);

  ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
  ctx.textAlign = 'right';
  ctx.fillText('NF C 15-100 · 400V', 942, 106);

  // Subtle circuit trace grid in center background
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
  ctx.lineWidth = 2;
  for (let row = 180; row <= 840; row += 110) {
    ctx.beginPath();
    ctx.moveTo(90, row);
    ctx.lineTo(934, row);
    ctx.stroke();
  }

  // Bottom terminal legend
  ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
  ctx.font = '500 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('L1   L2   L3   N   PE', 82, 934);
  ctx.textAlign = 'right';
  ctx.fillText('63A · TYPE A · 30mA', 942, 934);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBreakerLabelTexture(
  label: string,
  rating: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte architectural graphite housing
  ctx.fillStyle = '#1b2230';
  ctx.fillRect(0, 0, 256, 512);

  // Subtle surface grain
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  }

  // Top amber accent strip
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(20, 24, 216, 8);

  // Circuit designation
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 84);

  // Amperage rating
  ctx.fillStyle = '#fbbf24';
  ctx.font = '600 34px monospace';
  ctx.fillText(rating, 128, 134);

  // Status indicator window (clean static ON indicator)
  ctx.fillStyle = '#090d14';
  ctx.fillRect(78, 355, 100, 32);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(86, 363, 84, 16);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 18px monospace';
  ctx.fillText('230V~ 50Hz', 128, 442);

  // Precision border
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 504);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 245);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
