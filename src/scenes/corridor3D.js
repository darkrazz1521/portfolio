import * as THREE from 'three';
import gsap from 'gsap';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// =============================================================================
// CONSTANTS & PALETTE
// =============================================================================
const OBSIDIAN_BG = 0x080305;
const MARVEL_CRIMSON = 0xdc1424;

const FOV_DEG = 48;
const CORRIDOR_W = 5.6;
const CORRIDOR_H = 3.5;
const CORRIDOR_LEN = 22.0;

const EXTRUDE_DEPTH = 2.05;
const FONT_SIZE = 3.4;
const LETTER_SCALE_X = 0.8;
const LETTER_SCALE_Y = 1.28;
const PLATE_PAD_X = 0.56;
const PLATE_PAD_Y = 0.44;
const WORD_GAP = 0.66;

const PHASE1_DUR = 3.2; // Enclosed gallery corridor forward glide
const PHASE2_DUR = 2.0; // Tilted pull-out reveal
const PHASE3_DUR = 2.2; // Clean Marvel red lock-in
const HOLD_AFTER_LOCK = 0.6; // Hold before resolving for walkOverlay handoff

const DISSOLVE_START = 3.58; // Seamless cross-dissolve inside Phase 2
const DISSOLVE_DUR = 0.46;

// =============================================================================
// TEXTURE LOADING & LUMINANCE CALIBRATION
// =============================================================================
function loadImageTexture(loader, path, maxAniso) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (tex) => {
      if (settled) return;
      settled = true;
      resolve(tex);
    };

    // Guard so a stalled request never blocks the intro sequence indefinitely
    const timer = window.setTimeout(() => finish(null), 6000);

    loader.load(
      path,
      (tex) => {
        window.clearTimeout(timer);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        finish(tex);
      },
      undefined,
      () => {
        window.clearTimeout(timer);
        finish(null);
      }
    );
  });
}

async function loadWallTexture(loader, index, maxAniso) {
  let tex = await loadImageTexture(loader, `/assets/corridor/wall-${index}.webp`, maxAniso);
  if (!tex) {
    tex = await loadImageTexture(loader, `/assets/corridor/wall-${index}.png`, maxAniso);
  }
  if (!tex) {
    tex = await loadImageTexture(loader, `/assets/corridor/wall-${index}.jpg`, maxAniso);
  }
  if (!tex) {
    // Clean dark-crimson architectural fallback texture if an image is missing
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 640, 360);
    grad.addColorStop(0, '#2a060c');
    grad.addColorStop(1, '#120306');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);
    tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
  }
  return tex;
}

function measureTextureLuminance(tex) {
  const img = tex?.image;
  if (!img || !img.width || !img.height) return 0.3;
  try {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 18;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, 32, 18);
    const data = ctx.getImageData(0, 0, 32, 18).data;
    let sum = 0;
    const count = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return sum / count;
  } catch {
    return 0.3;
  }
}

function computeDisplayTint(luminance) {
  // Gently dim bright white UIs so they feel like refined backlit gallery monitors
  const brightness =
    luminance > 0.55
      ? THREE.MathUtils.lerp(0.66, 0.54, THREE.MathUtils.clamp((luminance - 0.55) / 0.4, 0, 1))
      : THREE.MathUtils.lerp(0.86, 0.72, THREE.MathUtils.clamp(luminance / 0.55, 0, 1));
  return new THREE.Color(brightness, brightness * 0.96, brightness * 0.97);
}

function getTextureAspect(tex) {
  const img = tex?.image;
  if (img && img.width > 0 && img.height > 0) {
    return img.width / img.height;
  }
  return 16 / 9;
}

// =============================================================================
// PROCEDURAL ARCHITECTURAL TEXTURES
// =============================================================================
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCrimsonWallTextures(maxAniso) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  // Deep matte Venetian crimson plaster base (rich true crimson, not warm brown)
  const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#2a040c');
  baseGrad.addColorStop(0.5, '#4c0815');
  baseGrad.addColorStop(1, '#26030b');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#e4e4e4';
  rctx.fillRect(0, 0, size, size);

  const rng = makeRng(1337);
  // Subtle plaster tonal mottling
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 18 + rng() * 68;
    const dark = rng() < 0.5;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, dark ? 'rgba(20, 2, 7, 0.16)' : 'rgba(118, 12, 32, 0.14)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rv = Math.round(212 + rng() * 32);
    rctx.fillStyle = `rgba(${rv},${rv},${rv},0.16)`;
    rctx.beginPath();
    rctx.arc(x, y, rad * 0.6, 0, Math.PI * 2);
    rctx.fill();
  }

  // Fine architectural vertical plaster panel seams
  ctx.fillStyle = 'rgba(10, 1, 3, 0.32)';
  ctx.fillRect(0, 0, 2, size);
  ctx.fillRect(256, 0, 2, size);
  ctx.fillStyle = 'rgba(120, 22, 34, 0.10)';
  ctx.fillRect(2, 0, 1, size);
  ctx.fillRect(258, 0, 1, size);

  // Subtle horizontal chair-rail seam line
  ctx.fillStyle = 'rgba(12, 2, 4, 0.25)';
  ctx.fillRect(0, 392, size, 2);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 1);
  map.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 1);
  roughnessMap.anisotropy = maxAniso;

  return { map, roughnessMap };
}

function createObsidianFloorTextures(maxAniso) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  ctx.fillStyle = '#0d0709';
  ctx.fillRect(0, 0, size, size);

  // Glossy dark stone roughness baseline (~0.18)
  rctx.fillStyle = '#323232';
  rctx.fillRect(0, 0, size, size);

  const rng = makeRng(4242);
  // Subtle mineral stone variation
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 58;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const bright = rng() > 0.45;
    g.addColorStop(0, bright ? 'rgba(38, 18, 24, 0.22)' : 'rgba(6, 3, 5, 0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);

    const rv = Math.round(34 + rng() * 44);
    rctx.fillStyle = `rgba(${rv},${rv},${rv},0.22)`;
    rctx.beginPath();
    rctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    rctx.fill();
  }

  // Fine stone veins
  ctx.strokeStyle = 'rgba(72, 24, 34, 0.14)';
  for (let v = 0; v < 18; v++) {
    ctx.lineWidth = 0.6 + rng() * 1.4;
    ctx.beginPath();
    let vx = rng() * size;
    let vy = rng() * size;
    ctx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (rng() - 0.5) * 90;
      vy += 20 + rng() * 55;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  // Offset slab seams away from the dead-center corridor lane (no center crack glare!)
  const cols = 2;
  const rows = 2;
  for (let c = 0; c < cols; c++) {
    const x = (c * size) / cols;
    ctx.fillStyle = 'rgba(3, 1, 2, 0.72)';
    ctx.fillRect(x, 0, 2, size);
    rctx.fillStyle = '#606060';
    rctx.fillRect(x, 0, 2, size);
  }
  for (let r = 0; r < rows; r++) {
    const y = (r * size) / rows;
    ctx.fillStyle = 'rgba(3, 1, 2, 0.68)';
    ctx.fillRect(0, y, size, 2);
    rctx.fillStyle = '#606060';
    rctx.fillRect(0, y, size, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 8);
  map.offset.set(0.25, 0);
  map.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 8);
  roughnessMap.offset.set(0.25, 0);
  roughnessMap.anisotropy = maxAniso;

  return { map, roughnessMap };
}

function createFloorReflectionTexture() {
  const w = 512;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Transparent background; top of canvas maps to z = -CORRIDOR_LEN (portal end)
  ctx.clearRect(0, 0, w, h);

  // Warm doorway reflection pool stretching down the polished obsidian center lane
  const portalGrad = ctx.createRadialGradient(w * 0.5, 0, 12, w * 0.5, h * 0.14, h * 0.78);
  portalGrad.addColorStop(0, 'rgba(255, 224, 172, 0.58)');
  portalGrad.addColorStop(0.14, 'rgba(255, 134, 68, 0.34)');
  portalGrad.addColorStop(0.36, 'rgba(182, 24, 38, 0.18)');
  portalGrad.addColorStop(0.75, 'rgba(90, 10, 20, 0.04)');
  portalGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = portalGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft parallel specular streaks mirroring the ceiling light strips
  const stripPositions = [0.295, 0.705];
  stripPositions.forEach((sx) => {
    const x = w * sx;
    const sg = ctx.createLinearGradient(x - 28, 0, x + 28, 0);
    sg.addColorStop(0, 'rgba(255, 210, 195, 0)');
    sg.addColorStop(0.5, 'rgba(255, 220, 202, 0.14)');
    sg.addColorStop(1, 'rgba(255, 210, 195, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x - 28, 0, 56, h);
  });

  // Taper reflections smoothly near the camera entrance
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 0, 0, h);
  mask.addColorStop(0, 'rgba(255,255,255,1)');
  mask.addColorStop(0.82, 'rgba(255,255,255,0.45)');
  mask.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortalGlowTexture() {
  const w = 512;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Sleek warm-amber architectural lit doorway (even sanctuary illumination, no orb hotspot)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#5a0e18');
  bg.addColorStop(0.22, '#9e1c26');
  bg.addColorStop(0.56, '#e87d44');
  bg.addColorStop(0.84, '#ffcf8c');
  bg.addColorStop(1, '#fff3d6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft vertical luminous column centered inside the doorway threshold
  const column = ctx.createLinearGradient(0, 0, w, 0);
  column.addColorStop(0, 'rgba(32, 4, 10, 0.52)');
  column.addColorStop(0.2, 'rgba(255, 224, 178, 0.08)');
  column.addColorStop(0.5, 'rgba(255, 244, 220, 0.42)');
  column.addColorStop(0.8, 'rgba(255, 224, 178, 0.08)');
  column.addColorStop(1, 'rgba(32, 4, 10, 0.52)');
  ctx.fillStyle = column;
  ctx.fillRect(0, 0, w, h);

  // Soft upper arch falloff for architectural ceiling depth
  const topFade = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  topFade.addColorStop(0, 'rgba(24, 3, 8, 0.62)');
  topFade.addColorStop(1, 'rgba(24, 3, 8, 0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(0, 0, w, h * 0.45);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallWashTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const g = ctx.createRadialGradient(size * 0.5, size * 0.08, 6, size * 0.5, size * 0.35, size * 0.56);
  g.addColorStop(0, 'rgba(255, 208, 166, 0.42)');
  g.addColorStop(0.32, 'rgba(224, 92, 68, 0.16)');
  g.addColorStop(0.7, 'rgba(130, 16, 26, 0.04)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFrameShadowTexture() {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillRect(24, 20, w - 48, h - 40);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftHaloTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 218, 164, 0.85)');
  g.addColorStop(0.3, 'rgba(255, 118, 60, 0.36)');
  g.addColorStop(0.68, 'rgba(170, 22, 32, 0.08)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDustDotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 230, 198, 1)');
  g.addColorStop(0.4, 'rgba(255, 180, 140, 0.45)');
  g.addColorStop(1, 'rgba(255, 150, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =============================================================================
// GEOMETRY HELPERS: 3D [RAJ] HOLLOW CUTOUT + COVER-MAPPED CAVITY UI PLANES
// =============================================================================
function ensureOutwardShape(pts) {
  const copy = pts.slice();
  if (THREE.ShapeUtils.isClockWise(copy)) {
    copy.reverse();
  }
  return new THREE.Shape(copy);
}

function buildCutoutMonument(font, wallTextures) {
  const group = new THREE.Group();
  const cavityMaterials = [];
  const disposableTextures = [];

  const whiteFaceMat = new THREE.MeshStandardMaterial({
    color: 0xf7f6f8,
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.0,
    emissive: 0x242224,
    emissiveIntensity: 1.0,
  });

  const letterSideMat = new THREE.MeshStandardMaterial({
    color: 0x9b0a18,
    roughness: 0.56,
    metalness: 0.06,
    envMapIntensity: 0.0,
    emissive: 0x2d0308,
    emissiveIntensity: 1.0,
  });

  const extrudeOpts = {
    depth: EXTRUDE_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 16,
  };

  const kumarExtrudeOpts = {
    font,
    size: FONT_SIZE,
    depth: EXTRUDE_DEPTH,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.032,
    bevelSegments: 3,
  };

  // --- Build hollow white-framed [RAJ] cutout plate ---
  const rajShapes = font.generateShapes('RAJ', FONT_SIZE);
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const letterBounds = rajShapes.map((s) => {
    const pts = s.getPoints(24);
    let lx0 = Infinity;
    let lx1 = -Infinity;
    let ly0 = Infinity;
    let ly1 = -Infinity;
    pts.forEach((p) => {
      if (p.x < lx0) lx0 = p.x;
      if (p.x > lx1) lx1 = p.x;
      if (p.y < ly0) ly0 = p.y;
      if (p.y > ly1) ly1 = p.y;
    });
    if (lx0 < minX) minX = lx0;
    if (lx1 > maxX) maxX = lx1;
    if (ly0 < minY) minY = ly0;
    if (ly1 > maxY) maxY = ly1;
    return { minX: lx0, maxX: lx1, minY: ly0, maxY: ly1 };
  });

  const plateShape = new THREE.Shape();
  plateShape.moveTo(minX - PLATE_PAD_X, minY - PLATE_PAD_Y);
  plateShape.lineTo(maxX + PLATE_PAD_X, minY - PLATE_PAD_Y);
  plateShape.lineTo(maxX + PLATE_PAD_X, maxY + PLATE_PAD_Y);
  plateShape.lineTo(minX - PLATE_PAD_X, maxY + PLATE_PAD_Y);
  plateShape.closePath();

  const innerIslands = [];
  rajShapes.forEach((s) => {
    plateShape.holes.push(s);
    if (s.holes && s.holes.length) {
      s.holes.forEach((h) => {
        innerIslands.push(ensureOutwardShape(h.getPoints(24)));
      });
    }
  });

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;

  const rajGroup = new THREE.Group();
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, extrudeOpts);
  plateGeo.translate(-cx, -cy, -EXTRUDE_DEPTH);
  rajGroup.add(new THREE.Mesh(plateGeo, [whiteFaceMat, letterSideMat]));

  innerIslands.forEach((island) => {
    const islandGeo = new THREE.ExtrudeGeometry(island, extrudeOpts);
    islandGeo.translate(-cx, -cy, -EXTRUDE_DEPTH);
    rajGroup.add(new THREE.Mesh(islandGeo, [whiteFaceMat, letterSideMat]));
  });

  // --- Sealed aspect-ratio-preserving project UI cavities behind R, A, J ---
  // Each ShapeGeometry caps the exact outer letter contour at the back of the extrusion,
  // guaranteeing zero distortion and zero bleed outside the white [RAJ] frame from any angle.
  const cavityConfigs = [
    { texIndex: 0, focusU: 0.4, focusV: 0.55, tint: 0xe6cdd2 }, // R: GitHub pixel portrait
    { texIndex: 2, focusU: 0.52, focusV: 0.34, tint: 0xcbd2ea }, // A: MathVision cosmic manifold
    { texIndex: 1, focusU: 0.58, focusV: 0.64, tint: 0xe4c2c8 }, // J: Crimson stats/languages grid
  ];

  const cavityGroup = new THREE.Group();
  rajShapes.forEach((s, idx) => {
    const cfg = cavityConfigs[idx % cavityConfigs.length];
    const tex = wallTextures[cfg.texIndex];
    const bounds = letterBounds[idx];
    const rawW = Math.max(bounds.maxX - bounds.minX, 0.001);
    const rawH = Math.max(bounds.maxY - bounds.minY, 0.001);
    const worldW = rawW * LETTER_SCALE_X;
    const worldH = rawH * LETTER_SCALE_Y;
    const letterAspect = worldW / worldH;
    const texAspect = getTextureAspect(tex);

    let uSpan = 1;
    let vSpan = 1;
    if (letterAspect < texAspect) {
      uSpan = letterAspect / texAspect;
    } else {
      vSpan = texAspect / letterAspect;
    }
    const uStart = THREE.MathUtils.clamp(cfg.focusU - uSpan * 0.5, 0, 1 - uSpan);
    const vStart = THREE.MathUtils.clamp(cfg.focusV - vSpan * 0.5, 0, 1 - vSpan);

    const outerContour = ensureOutwardShape(s.getPoints(24));
    const capGeo = new THREE.ShapeGeometry(outerContour, 12);
    const posAttr = capGeo.attributes.position;
    const uvAttr = capGeo.attributes.uv;
    for (let k = 0; k < posAttr.count; k++) {
      const lx = posAttr.getX(k);
      const ly = posAttr.getY(k);
      const nx = (lx - bounds.minX) / rawW;
      const ny = (ly - bounds.minY) / rawH;
      uvAttr.setXY(k, uStart + nx * uSpan, vStart + ny * vSpan);
    }
    uvAttr.needsUpdate = true;
    capGeo.translate(-cx, -cy, -EXTRUDE_DEPTH - 0.012);

    const cavMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: cfg.tint,
      transparent: true,
      opacity: 0.92,
      toneMapped: true,
    });
    cavityMaterials.push(cavMat);
    cavityGroup.add(new THREE.Mesh(capGeo, cavMat));
  });

  rajGroup.add(cavityGroup);
  rajGroup.scale.set(LETTER_SCALE_X, LETTER_SCALE_Y, 1);

  // --- Build bold 3D KUMAR letters ---
  const kumarGeo = new TextGeometry('KUMAR', kumarExtrudeOpts);
  kumarGeo.computeBoundingBox();
  const kbb = kumarGeo.boundingBox;
  kumarGeo.translate(-(kbb.min.x + kbb.max.x) * 0.5, -cy, -EXTRUDE_DEPTH);
  const kumarMesh = new THREE.Mesh(kumarGeo, [whiteFaceMat, letterSideMat]);
  kumarMesh.scale.set(LETTER_SCALE_X, LETTER_SCALE_Y, 1);

  // Measure actual world bounds including bevels
  const rajBox = new THREE.Box3().setFromObject(rajGroup);
  const kumarBox = new THREE.Box3().setFromObject(kumarMesh);
  const rajW = rajBox.max.x - rajBox.min.x;
  const rajH = rajBox.max.y - rajBox.min.y;
  const kumarW = kumarBox.max.x - kumarBox.min.x;
  const totalW = rajW + WORD_GAP + kumarW;

  const rajCenterX = -totalW * 0.5 + rajW * 0.5;
  const kumarCenterX = totalW * 0.5 - kumarW * 0.5;

  rajGroup.position.x = rajCenterX;
  kumarMesh.position.x = kumarCenterX;

  group.add(rajGroup, kumarMesh);

  return {
    group,
    cavityGroup,
    cavityMaterials,
    disposableTextures,
    rajCenterX,
    rajW,
    rajH,
    totalW,
    totalH: rajH,
  };
}

// =============================================================================
// CAMERA FRAMING MATH
// =============================================================================
function computeLockZ(w, h, totalW, totalH) {
  const aspect = w / Math.max(h, 1);
  const vTan = Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
  const fillW = aspect < 0.85 ? 0.86 : aspect < 1.2 ? 0.82 : 0.78;
  const fillH = aspect < 0.85 ? 0.52 : 0.44;
  const zForW = (totalW * 0.5) / (vTan * aspect * fillW);
  const zForH = (totalH * 0.5) / (vTan * fillH);
  return Math.max(zForW, zForH) + 0.06;
}

function computeRevealPose(w, h, rajCenterX, rajW, rajH) {
  const aspect = w / Math.max(h, 1);
  const vTan = Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
  // Frame [RAJ] generously during the tilted pull-out while revealing KUM of KUMAR beside it
  const fitWidth = rajW * (aspect < 1 ? 1.48 : 2.35);
  const fitHeight = rajH * (aspect < 1 ? 1.5 : 1.72);
  const zForW = (fitWidth * 0.5) / (vTan * aspect);
  const zForH = (fitHeight * 0.5) / vTan;
  const endZ = Math.max(zForW, zForH);
  const startZ = Math.max(endZ * 0.64, (rajW * 0.66) / (vTan * Math.max(aspect, 0.45)));
  return {
    startX: rajCenterX + (aspect < 1 ? 0.5 : 1.35),
    startY: aspect < 1 ? 0.55 : 0.72,
    startZ,
    endX: rajCenterX + (aspect < 1 ? 1.6 : 4.2),
    endY: aspect < 1 ? 1.45 : 2.25,
    endZ,
    startLookX: rajCenterX + (aspect < 1 ? 0.3 : 0.85),
    endLookX: rajCenterX + (aspect < 1 ? 1.2 : 3.25),
  };
}

// =============================================================================
// SCENE 3 BUILDER: ENCLOSED GALLERY CORRIDOR -> [RAJ] KUMAR MARVEL REVEAL
// =============================================================================
export async function createCorridor3D(audio) {
  const container = document.getElementById('webgl-layer');
  const hud = document.getElementById('corridor-hud');
  const continueBtn = document.getElementById('corridor-continue');
  const flash = document.getElementById('flash-overlay');

  if (container) {
    container.innerHTML = '';
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  if (container) {
    container.appendChild(renderer.domElement);
  }

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Load 3D font & all 6 wall screenshots concurrently during Scene 2
  const texLoader = new THREE.TextureLoader();
  const fontLoader = new FontLoader();

  const [wallTextures, font] = await Promise.all([
    Promise.all([1, 2, 3, 4, 5, 6].map((i) => loadWallTexture(texLoader, i, maxAniso))),
    fontLoader.loadAsync('/assets/helvetiker_bold.typeface.json').catch((err) => {
      console.warn('3D font load issue:', err);
      return null;
    }),
  ]);

  const wallLuminance = wallTextures.map((t) => measureTextureLuminance(t));

  // Procedural corridor textures
  const wallArchTex = createCrimsonWallTextures(maxAniso);
  const floorArchTex = createObsidianFloorTextures(maxAniso);
  const floorReflectTex = createFloorReflectionTexture();
  const portalGlowTex = createPortalGlowTexture();
  const wallWashTex = createWallWashTexture();
  const frameShadowTex = createFrameShadowTexture();
  const softHaloTex = createSoftHaloTexture();
  const dustDotTex = createDustDotTexture();

  const extraTextures = [
    wallArchTex.map,
    wallArchTex.roughnessMap,
    floorArchTex.map,
    floorArchTex.roughnessMap,
    floorReflectTex,
    portalGlowTex,
    wallWashTex,
    frameShadowTex,
    softHaloTex,
    dustDotTex,
  ];

  // ===========================================================================
  // SCENE A: ENCLOSED ARCHITECTURAL GALLERY CORRIDOR
  // ===========================================================================
  const corridorScene = new THREE.Scene();
  corridorScene.background = new THREE.Color(OBSIDIAN_BG);
  corridorScene.fog = new THREE.FogExp2(0x120306, 0.032);

  const roomEnv = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(roomEnv, 0.05).texture;
  corridorScene.environment = envTex;
  corridorScene.environmentIntensity = 0.24;

  const corridorCamera = new THREE.PerspectiveCamera(FOV_DEG, width / height, 0.08, 120);

  // Subtle architectural lighting for moody dark-crimson gallery + gleaming obsidian floor
  const corrHemi = new THREE.HemisphereLight(0xf6dce0, 0x38050e, 0.72);
  corridorScene.add(corrHemi);

  const portalPointLight = new THREE.PointLight(0xffb576, 17, 24, 1.55);
  portalPointLight.position.set(0, 0.55, -CORRIDOR_LEN + 1.5);
  corridorScene.add(portalPointLight);

  const midWarmLight1 = new THREE.PointLight(0xffe6ea, 4.8, 12, 1.75);
  midWarmLight1.position.set(0, CORRIDOR_H * 0.5 - 0.35, -5.6);
  corridorScene.add(midWarmLight1);

  const midWarmLight2 = new THREE.PointLight(0xffe2e6, 4.8, 12, 1.75);
  midWarmLight2.position.set(0, CORRIDOR_H * 0.5 - 0.35, -13.2);
  corridorScene.add(midWarmLight2);

  // Solid matte-crimson architectural walls
  const crimsonWallMat = new THREE.MeshStandardMaterial({
    map: wallArchTex.map,
    roughnessMap: wallArchTex.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });

  const obsidianTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0e080a,
    roughness: 0.4,
    metalness: 0.42,
    envMapIntensity: 0.45,
  });

  const frameBezelMat = new THREE.MeshStandardMaterial({
    color: 0x0c090b,
    roughness: 0.34,
    metalness: 0.55,
    envMapIntensity: 0.5,
  });

  const bronzeInlayMat = new THREE.MeshStandardMaterial({
    color: 0x5c2326,
    roughness: 0.36,
    metalness: 0.6,
    envMapIntensity: 0.55,
  });

  const baseboardGlowMat = new THREE.MeshBasicMaterial({
    color: 0xa61322,
  });

  const leftWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_LEN, CORRIDOR_H),
    crimsonWallMat
  );
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-CORRIDOR_W * 0.5, 0, -CORRIDOR_LEN * 0.5);
  corridorScene.add(leftWall);

  const rightWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_LEN, CORRIDOR_H),
    crimsonWallMat
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(CORRIDOR_W * 0.5, 0, -CORRIDOR_LEN * 0.5);
  corridorScene.add(rightWall);

  // Dark reflective obsidian floor + soft portal/ceiling reflection sheen
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorArchTex.map,
    roughnessMap: floorArchTex.roughnessMap,
    roughness: 0.45,
    metalness: 0.38,
    envMapIntensity: 0.62,
  });
  const hallFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_LEN),
    floorMat
  );
  hallFloor.rotation.x = -Math.PI / 2;
  hallFloor.position.set(0, -CORRIDOR_H * 0.5, -CORRIDOR_LEN * 0.5);
  corridorScene.add(hallFloor);

  const floorReflectMat = new THREE.MeshBasicMaterial({
    map: floorReflectTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const floorReflect = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_W * 0.94, CORRIDOR_LEN * 0.92),
    floorReflectMat
  );
  floorReflect.rotation.x = -Math.PI / 2;
  floorReflect.position.set(0, -CORRIDOR_H * 0.5 + 0.004, -CORRIDOR_LEN * 0.54);
  corridorScene.add(floorReflect);

  // Coffered obsidian ceiling
  const ceilMat = new THREE.MeshStandardMaterial({
    color: 0x0b0507,
    roughness: 0.76,
    metalness: 0.14,
    envMapIntensity: 0.18,
  });
  const hallCeil = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_LEN),
    ceilMat
  );
  hallCeil.rotation.x = Math.PI / 2;
  hallCeil.position.set(0, CORRIDOR_H * 0.5, -CORRIDOR_LEN * 0.5);
  corridorScene.add(hallCeil);

  // Subtle recessed ceiling linear light strips
  const stripCoreMat = new THREE.MeshBasicMaterial({
    color: 0xf4ded1,
  });
  const stripHousingGeo = new THREE.BoxGeometry(0.14, 0.03, CORRIDOR_LEN - 1.2);
  const stripCoreGeo = new THREE.PlaneGeometry(0.055, CORRIDOR_LEN - 1.4);
  [-1.15, 1.15].forEach((sx) => {
    const housing = new THREE.Mesh(stripHousingGeo, obsidianTrimMat);
    housing.position.set(sx, CORRIDOR_H * 0.5 - 0.015, -CORRIDOR_LEN * 0.5);
    corridorScene.add(housing);

    const strip = new THREE.Mesh(stripCoreGeo, stripCoreMat);
    strip.rotation.x = Math.PI / 2;
    strip.position.set(sx, CORRIDOR_H * 0.5 - 0.032, -CORRIDOR_LEN * 0.5);
    corridorScene.add(strip);
  });

  // Baseboards, crown moldings, and faint crimson floor-wash LED strips
  const baseboardGeo = new THREE.BoxGeometry(0.08, 0.16, CORRIDOR_LEN);
  const crownGeo = new THREE.BoxGeometry(0.14, 0.14, CORRIDOR_LEN);
  const ledStripGeo = new THREE.PlaneGeometry(CORRIDOR_LEN, 0.018);
  [-1, 1].forEach((side) => {
    const wallX = side * CORRIDOR_W * 0.5;
    const base = new THREE.Mesh(baseboardGeo, obsidianTrimMat);
    base.position.set(wallX - side * 0.04, -CORRIDOR_H * 0.5 + 0.08, -CORRIDOR_LEN * 0.5);
    corridorScene.add(base);

    const crown = new THREE.Mesh(crownGeo, obsidianTrimMat);
    crown.position.set(wallX - side * 0.07, CORRIDOR_H * 0.5 - 0.07, -CORRIDOR_LEN * 0.5);
    corridorScene.add(crown);

    const led = new THREE.Mesh(ledStripGeo, baseboardGlowMat);
    led.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    led.position.set(wallX - side * 0.082, -CORRIDOR_H * 0.5 + 0.175, -CORRIDOR_LEN * 0.5);
    corridorScene.add(led);
  });

  // Vertical obsidian pilasters & coffered ceiling crossbeams framing each bay
  const pilasterStations = [-2.6, -8.2, -13.8, -19.4];
  const pilasterGeo = new THREE.BoxGeometry(0.18, CORRIDOR_H, 0.24);
  const pilasterAccentGeo = new THREE.PlaneGeometry(0.025, CORRIDOR_H - 0.34);
  const beamGeo = new THREE.BoxGeometry(CORRIDOR_W, 0.16, 0.24);

  pilasterStations.forEach((pz) => {
    const beam = new THREE.Mesh(beamGeo, obsidianTrimMat);
    beam.position.set(0, CORRIDOR_H * 0.5 - 0.08, pz);
    corridorScene.add(beam);

    [-1, 1].forEach((side) => {
      const pilaster = new THREE.Mesh(pilasterGeo, obsidianTrimMat);
      pilaster.position.set(side * (CORRIDOR_W * 0.5 - 0.09), 0, pz);
      corridorScene.add(pilaster);

      const accent = new THREE.Mesh(pilasterAccentGeo, baseboardGlowMat);
      accent.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      accent.position.set(side * (CORRIDOR_W * 0.5 - 0.182), 0, pz);
      corridorScene.add(accent);
    });
  });

  // Properly proportioned 16:9 framed displays mounted along both walls (wall-1..6)
  const bayCenters = [-5.4, -11.0, -16.6];
  const leftOrder = [0, 2, 4]; // wall-1 (Raj GitHub), wall-3 (MathVision), wall-5 (PhantomSwarm)
  const rightOrder = [1, 3, 5]; // wall-2 (Stats), wall-4 (Studio), wall-6 (Neural Brain)

  const pictureLightDiffuserMat = new THREE.MeshBasicMaterial({ color: 0xffdfc0 });
  const washMat = new THREE.MeshBasicMaterial({
    map: wallWashTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: frameShadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  function mountFramedDisplay(side, zCenter, texIndex) {
    const tex = wallTextures[texIndex];
    const naturalAspect = getTextureAspect(tex);
    const screenW = 3.2;
    const screenH = screenW / naturalAspect; // Exact natural aspect ratio: zero stretch
    const bezelPad = 0.085;
    const inlayPad = 0.028;

    const frameGroup = new THREE.Group();
    const wallX = side * CORRIDOR_W * 0.5;
    frameGroup.position.set(wallX, 0.06, zCenter);
    frameGroup.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;

    // Soft gallery drop shadow against crimson wall
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW + 0.52, screenH + 0.52),
      shadowMat
    );
    shadow.position.z = 0.008;
    frameGroup.add(shadow);

    // Subtle downward gallery light wash from overhead picture bar
    const wash = new THREE.Mesh(
      new THREE.PlaneGeometry(screenW + 0.9, screenH + 1.05),
      washMat
    );
    wash.position.set(0, 0.24, 0.012);
    frameGroup.add(wash);

    // Outer obsidian architectural frame
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(screenW + bezelPad * 2, screenH + bezelPad * 2, 0.075),
      frameBezelMat
    );
    outerFrame.position.z = 0.038;
    frameGroup.add(outerFrame);

    // Thin dark-bronze inner inlay bevel trim
    const inlay = new THREE.Mesh(
      new THREE.BoxGeometry(screenW + inlayPad * 2, screenH + inlayPad * 2, 0.082),
      bronzeInlayMat
    );
    inlay.position.z = 0.041;
    frameGroup.add(inlay);

    // Crisp unstretched 16:9 UI screenshot (calibrated dimming prevents white blowout)
    const displayMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: computeDisplayTint(wallLuminance[texIndex]),
      toneMapped: true,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), displayMat);
    screen.position.z = 0.085;
    frameGroup.add(screen);

    // Slim architectural picture-light fixture above frame
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.14), frameBezelMat);
    lightBar.position.set(0, screenH * 0.5 + bezelPad + 0.18, 0.12);
    frameGroup.add(lightBar);

    const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.03), pictureLightDiffuserMat);
    diffuser.rotation.x = Math.PI / 2;
    diffuser.position.set(0, screenH * 0.5 + bezelPad + 0.158, 0.15);
    frameGroup.add(diffuser);

    corridorScene.add(frameGroup);
  }

  bayCenters.forEach((bz, i) => {
    mountFramedDisplay(-1, bz, leftOrder[i]);
    mountFramedDisplay(1, bz, rightOrder[i]);
  });

  // Back wall behind entrance camera so no open void exists if seen from any angle
  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CORRIDOR_W, CORRIDOR_H),
    obsidianTrimMat
  );
  backWall.rotation.y = Math.PI;
  backWall.position.set(0, 0, 0.1);
  corridorScene.add(backWall);

  // Far end wall with recessed warm glowing doorway/portal
  const doorW = 2.08;
  const doorH = 2.86;
  const endWallShape = new THREE.Shape();
  endWallShape.moveTo(-CORRIDOR_W * 0.5, -CORRIDOR_H * 0.5);
  endWallShape.lineTo(CORRIDOR_W * 0.5, -CORRIDOR_H * 0.5);
  endWallShape.lineTo(CORRIDOR_W * 0.5, CORRIDOR_H * 0.5);
  endWallShape.lineTo(-CORRIDOR_W * 0.5, CORRIDOR_H * 0.5);
  endWallShape.closePath();

  const doorHole = new THREE.Path();
  doorHole.moveTo(-doorW * 0.5, -CORRIDOR_H * 0.5);
  doorHole.lineTo(doorW * 0.5, -CORRIDOR_H * 0.5);
  doorHole.lineTo(doorW * 0.5, -CORRIDOR_H * 0.5 + doorH);
  doorHole.lineTo(-doorW * 0.5, -CORRIDOR_H * 0.5 + doorH);
  doorHole.closePath();
  endWallShape.holes.push(doorHole);

  const endWallGeo = new THREE.ExtrudeGeometry(endWallShape, {
    depth: 0.45,
    bevelEnabled: false,
  });
  const endWallMesh = new THREE.Mesh(endWallGeo, obsidianTrimMat);
  endWallMesh.position.set(0, 0, -CORRIDOR_LEN - 0.45);
  corridorScene.add(endWallMesh);

  // Portal jamb & header molding
  const jambGeo = new THREE.BoxGeometry(0.18, doorH + 0.18, 0.52);
  const leftJamb = new THREE.Mesh(jambGeo, frameBezelMat);
  leftJamb.position.set(-doorW * 0.5 - 0.09, -CORRIDOR_H * 0.5 + (doorH + 0.18) * 0.5, -CORRIDOR_LEN - 0.12);
  const rightJamb = new THREE.Mesh(jambGeo, frameBezelMat);
  rightJamb.position.set(doorW * 0.5 + 0.09, -CORRIDOR_H * 0.5 + (doorH + 0.18) * 0.5, -CORRIDOR_LEN - 0.12);
  const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.36, 0.18, 0.52), frameBezelMat);
  header.position.set(0, -CORRIDOR_H * 0.5 + doorH + 0.09, -CORRIDOR_LEN - 0.12);
  corridorScene.add(leftJamb, rightJamb, header);

  // Glowing portal surface recessed behind doorway threshold
  const portalGlowMat = new THREE.MeshBasicMaterial({
    map: portalGlowTex,
    color: new THREE.Color(1.05, 0.96, 0.9),
  });
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(doorW + 0.08, doorH + 0.08), portalGlowMat);
  portalPlane.position.set(0, -CORRIDOR_H * 0.5 + doorH * 0.5, -CORRIDOR_LEN - 0.42);
  corridorScene.add(portalPlane);

  // Soft volumetric warm halo hovering just inside the portal doorway
  const portalHaloMat = new THREE.MeshBasicMaterial({
    map: softHaloTex,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const portalHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.2), portalHaloMat);
  portalHalo.position.set(0, -0.22, -CORRIDOR_LEN + 0.18);
  corridorScene.add(portalHalo);

  // Subtle floating dust motes inside the corridor for cinema atmosphere
  const moteCount = 110;
  const motePositions = new Float32Array(moteCount * 3);
  const moteSpeeds = new Float32Array(moteCount);
  const motePhases = new Float32Array(moteCount);
  const moteRng = makeRng(9001);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (moteRng() - 0.5) * (CORRIDOR_W - 0.8);
    motePositions[i * 3 + 1] = (moteRng() - 0.5) * (CORRIDOR_H - 0.6);
    motePositions[i * 3 + 2] = -1.2 - moteRng() * (CORRIDOR_LEN - 1.8);
    moteSpeeds[i] = 0.08 + moteRng() * 0.18;
    motePhases[i] = moteRng() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    map: dustDotTex,
    size: 0.065,
    color: 0xffd7b5,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustMotes = new THREE.Points(moteGeo, moteMat);
  corridorScene.add(dustMotes);

  // ===========================================================================
  // SCENE B: MONUMENTAL [RAJ] KUMAR 3D EMBLEM (PHASE 2 & 3)
  // ===========================================================================
  const monumentScene = new THREE.Scene();
  const darkMonumentBg = new THREE.Color(OBSIDIAN_BG);
  const marvelCrimsonColor = new THREE.Color(MARVEL_CRIMSON);
  monumentScene.background = darkMonumentBg.clone();

  const monumentCamera = new THREE.PerspectiveCamera(FOV_DEG, width / height, 0.1, 220);

  // Glare-free sculpted studio lighting tuned for ACES Filmic:
  // crisp luminous satin-white front faces + rich deep darker-crimson extruded sides (no hotspots or crushed blacks)
  const monHemi = new THREE.HemisphereLight(0xffffff, 0xb81a2a, 1.65);
  monumentScene.add(monHemi);

  const monKey = new THREE.DirectionalLight(0xffffff, 1.75);
  monKey.position.set(-9, 12, 22);
  monumentScene.add(monKey);

  const monFill = new THREE.DirectionalLight(0xfff2f4, 0.95);
  monFill.position.set(14, -5, 18);
  monumentScene.add(monFill);

  const monRim = new THREE.DirectionalLight(0xffcbd0, 0.72);
  monRim.position.set(2, 16, -6);
  monumentScene.add(monRim);

  let monumentData = {
    group: new THREE.Group(),
    cavityGroup: new THREE.Group(),
    cavityMaterials: [],
    disposableTextures: [],
    rajCenterX: -7.1,
    rajW: 8.15,
    rajH: 5.66,
    totalW: 22.3,
    totalH: 5.66,
  };

  if (font) {
    monumentData = buildCutoutMonument(font, wallTextures);
    monumentScene.add(monumentData.group);
  }

  // ===========================================================================
  // OFFSCREEN RENDER TARGETS FOR SILKY OPTICAL PULL-OUT CROSS-DISSOLVE
  // ===========================================================================
  const bufSize = new THREE.Vector2();
  renderer.getDrawingBufferSize(bufSize);
  const supportsFloatRT =
    renderer.capabilities.isWebGL2 &&
    Boolean(renderer.extensions.has('EXT_color_buffer_float'));
  const rtOpts = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    type: supportsFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples: renderer.capabilities.isWebGL2 && supportsFloatRT ? 4 : 0,
  };
  const rtCorridor = new THREE.WebGLRenderTarget(
    Math.max(bufSize.x, 1),
    Math.max(bufSize.y, 1),
    rtOpts
  );
  const rtMonument = new THREE.WebGLRenderTarget(
    Math.max(bufSize.x, 1),
    Math.max(bufSize.y, 1),
    rtOpts
  );

  const dissolveScene = new THREE.Scene();
  const dissolveCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dissolveUniforms = {
    tA: { value: rtCorridor.texture },
    tB: { value: rtMonument.texture },
    uMix: { value: 0 },
  };
  const dissolveMat = new THREE.ShaderMaterial({
    uniforms: dissolveUniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tA;
      uniform sampler2D tB;
      uniform float uMix;
      varying vec2 vUv;

      void main() {
        // Subtle optical radial pull zoom during the cross-dissolve seam
        vec2 centered = vUv - 0.5;
        float pullOut = sin(uMix * 3.14159265) * 0.03;
        vec2 uvA = centered * (1.0 + uMix * 0.14) + 0.5;
        vec2 uvB = centered * (1.0 - (1.0 - uMix) * 0.08 - pullOut) + 0.5;
        uvA = clamp(uvA, 0.0, 1.0);
        uvB = clamp(uvB, 0.0, 1.0);

        vec3 colA = texture2D(tA, uvA).rgb;
        vec3 colB = texture2D(tB, uvB).rgb;
        float m = smoothstep(0.0, 1.0, uMix);
        m = m * m * (3.0 - 2.0 * m);
        gl_FragColor = vec4(mix(colA, colB, m), 1.0);

        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const dissolveQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dissolveMat);
  dissolveScene.add(dissolveQuad);

  // ===========================================================================
  // CAMERA STATE, PARALLAX, AND TIMING (performance.now())
  // ===========================================================================
  const corrCamState = { roll: 0 };
  const corrLook = { x: 0, y: 0.02, z: -CORRIDOR_LEN };

  const monCamState = { roll: -0.055 };
  const monLook = { x: monumentData.rajCenterX + 0.6, y: 0, z: -0.8 };

  const blendState = { mix: 0 }; // 0 = corridor only, 0..1 = cross-dissolve, 1 = monument only
  let lockZ = computeLockZ(width, height, monumentData.totalW, monumentData.totalH);

  // Initialize camera starting positions cleanly centered inside the corridor
  corridorCamera.position.set(0, -0.05, -0.9);
  const initialReveal = computeRevealPose(
    width,
    height,
    monumentData.rajCenterX,
    monumentData.rajW,
    monumentData.rajH
  );
  monumentCamera.position.set(initialReveal.startX, initialReveal.startY, initialReveal.startZ);
  monLook.x = initialReveal.startLookX;

  const mouse = { x: 0, y: 0, active: false };
  let rafId = null;
  let disposed = false;
  let started = false;
  let resolved = false;
  let startTimeMs = performance.now();
  let lastFrameMs = startTimeMs;
  let tl = null;

  const onMouseMove = (e) => {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    mouse.x = (e.clientX / w) * 2 - 1;
    mouse.y = -(e.clientY / h) * 2 + 1;
  };

  const onResize = () => {
    if (disposed) return;
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const aspect = w / h;

    corridorCamera.aspect = aspect;
    corridorCamera.updateProjectionMatrix();
    monumentCamera.aspect = aspect;
    monumentCamera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);

    renderer.getDrawingBufferSize(bufSize);
    rtCorridor.setSize(Math.max(bufSize.x, 1), Math.max(bufSize.y, 1));
    rtMonument.setSize(Math.max(bufSize.x, 1), Math.max(bufSize.y, 1));

    lockZ = computeLockZ(w, h, monumentData.totalW, monumentData.totalH);
  };

  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('resize', onResize);

  function updateCorridorAtmosphere(elapsedSec, dt) {
    // Gentle breathing warmth on the far doorway portal
    const pulse = 1 + Math.sin(elapsedSec * 1.45) * 0.045;
    portalPointLight.intensity = 17 * pulse;
    portalHaloMat.opacity = 0.24 + Math.sin(elapsedSec * 1.45) * 0.03;

    // Slow floating dust motes inside the corridor
    const attr = moteGeo.attributes.position;
    const arr = attr.array;
    for (let i = 0; i < moteCount; i++) {
      const idx = i * 3;
      arr[idx + 1] += Math.sin(elapsedSec * 0.7 + motePhases[i]) * moteSpeeds[i] * dt * 0.45;
      arr[idx] += Math.cos(elapsedSec * 0.5 + motePhases[i]) * moteSpeeds[i] * dt * 0.22;
      if (arr[idx + 1] > CORRIDOR_H * 0.5 - 0.3) arr[idx + 1] = -CORRIDOR_H * 0.5 + 0.3;
      if (arr[idx + 1] < -CORRIDOR_H * 0.5 + 0.3) arr[idx + 1] = CORRIDOR_H * 0.5 - 0.3;
    }
    attr.needsUpdate = true;
  }

  function renderFrame(nowMs) {
    if (disposed) return;
    rafId = requestAnimationFrame(renderFrame);

    const dt = Math.min(Math.max((nowMs - lastFrameMs) * 0.001, 0), 0.05);
    lastFrameMs = nowMs;
    const elapsedSec = (nowMs - startTimeMs) * 0.001;

    if (blendState.mix < 1) {
      updateCorridorAtmosphere(elapsedSec, dt);
      corridorCamera.lookAt(corrLook.x, corrLook.y, corrLook.z);
      if (corrCamState.roll !== 0) {
        corridorCamera.rotateZ(corrCamState.roll);
      }
    }

    if (blendState.mix > 0) {
      if (mouse.active) {
        const lerpAlpha = 1 - Math.exp(-dt * 4.5);
        const maxShiftX = Math.min(1.6, lockZ * 0.055);
        const maxShiftY = Math.min(0.75, lockZ * 0.025);
        const tx = mouse.x * maxShiftX;
        const ty = mouse.y * maxShiftY;
        monumentCamera.position.x += (tx - monumentCamera.position.x) * lerpAlpha;
        monumentCamera.position.y += (ty - monumentCamera.position.y) * lerpAlpha;
        monumentCamera.position.z += (lockZ - monumentCamera.position.z) * lerpAlpha;
      }

      monumentCamera.lookAt(monLook.x, monLook.y, monLook.z);
      if (monCamState.roll !== 0) {
        monumentCamera.rotateZ(monCamState.roll);
      }
    }

    if (blendState.mix <= 0.0001) {
      renderer.setRenderTarget(null);
      renderer.render(corridorScene, corridorCamera);
    } else if (blendState.mix >= 0.9999) {
      renderer.setRenderTarget(null);
      renderer.render(monumentScene, monumentCamera);
    } else {
      dissolveUniforms.uMix.value = blendState.mix;
      renderer.setRenderTarget(rtCorridor);
      renderer.render(corridorScene, corridorCamera);
      renderer.setRenderTarget(rtMonument);
      renderer.render(monumentScene, monumentCamera);
      renderer.setRenderTarget(null);
      renderer.render(dissolveScene, dissolveCamera);
    }
  }

  let resolveScene;
  const promise = new Promise((resolve) => {
    resolveScene = resolve;
  });

  function resolveOnce() {
    if (resolved) return;
    resolved = true;
    resolveScene();
  }

  function disposeSceneResources(targetScene, disposedGeos, disposedMats) {
    targetScene.traverse((obj) => {
      if (obj.geometry && !disposedGeos.has(obj.geometry)) {
        disposedGeos.add(obj.geometry);
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      }
    });
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;

    if (tl) {
      tl.kill();
      tl = null;
    }
    if (flash) {
      gsap.killTweensOf(flash);
    }
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('resize', onResize);
    if (continueBtn) {
      continueBtn.onclick = null;
    }

    hud?.classList.add('hidden');
    container?.classList.add('hidden');
    if (renderer.domElement.parentNode === container) {
      container.removeChild(renderer.domElement);
    }

    const disposedGeos = new Set();
    const disposedMats = new Set();
    disposeSceneResources(corridorScene, disposedGeos, disposedMats);
    disposeSceneResources(monumentScene, disposedGeos, disposedMats);
    disposeSceneResources(dissolveScene, disposedGeos, disposedMats);

    wallTextures.forEach((t) => t.dispose());
    extraTextures.forEach((t) => t.dispose());
    monumentData.disposableTextures.forEach((t) => t.dispose());

    rtCorridor.dispose();
    rtMonument.dispose();
    envTex.dispose();
    roomEnv.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  function start() {
    if (disposed || started) return;
    started = true;

    container?.classList.remove('hidden');
    hud?.classList.add('hidden');

    if (flash) {
      gsap.fromTo(
        flash,
        { opacity: 0.55, backgroundColor: '#1a0408' },
        { opacity: 0, duration: 0.55, ease: 'power2.out' }
      );
    }

    startTimeMs = performance.now();
    lastFrameMs = startTimeMs;
    renderFrame(startTimeMs);

    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const revealPose = computeRevealPose(
      w,
      h,
      monumentData.rajCenterX,
      monumentData.rajW,
      monumentData.rajH
    );
    lockZ = computeLockZ(w, h, monumentData.totalW, monumentData.totalH);

    monumentCamera.position.set(revealPose.startX, revealPose.startY, revealPose.startZ);
    monLook.x = revealPose.startLookX;
    monLook.y = 0;
    monLook.z = -0.8;
    monCamState.roll = -0.05;

    const bgProxy = { t: 0 };
    const phase2Start = PHASE1_DUR;
    const phase3Start = PHASE1_DUR + PHASE2_DUR;
    const revealAfterDissolveDur = phase3Start - DISSOLVE_START;

    tl = gsap.timeline();

    // Audio: filtered corridor air rush across Phase 1 into early pull-out
    tl.add(() => {
      audio?.playCorridorWhoosh?.(4.2);
    }, 0);

    // -------------------------------------------------------------------------
    // PHASE 1 (3.2s): Forward glide down the enclosed gallery corridor
    // -------------------------------------------------------------------------
    tl.to(
      corridorCamera.position,
      {
        x: 0,
        y: 0.02,
        z: -11.8,
        duration: PHASE1_DUR,
        ease: 'power1.inOut',
      },
      0
    );
    tl.to(
      corrLook,
      {
        x: 0,
        y: 0.0,
        z: -CORRIDOR_LEN,
        duration: PHASE1_DUR,
        ease: 'power1.inOut',
      },
      0
    );

    // -------------------------------------------------------------------------
    // PHASE 2 (2.0s): Tilted pull-out reveal from corridor to [RAJ] KUMAR
    // -------------------------------------------------------------------------
    tl.to(
      corridorCamera.position,
      {
        x: 0,
        y: 0.14,
        z: -2.6,
        duration: 0.88,
        ease: 'power2.in',
      },
      phase2Start
    );
    tl.to(
      corrCamState,
      {
        roll: -0.055,
        duration: 0.84,
        ease: 'power2.inOut',
      },
      phase2Start
    );

    // Silky optical cross-dissolve into tilted hollow [RAJ] + KUMAR monument
    tl.to(
      blendState,
      {
        mix: 1,
        duration: DISSOLVE_DUR,
        ease: 'power2.inOut',
      },
      DISSOLVE_START
    );

    // Pull back and slightly up with subtle Dutch tilt revealing recessed UI cavities & KUMAR
    tl.to(
      monumentCamera.position,
      {
        x: revealPose.endX,
        y: revealPose.endY,
        z: revealPose.endZ,
        duration: revealAfterDissolveDur,
        ease: 'power2.out',
      },
      DISSOLVE_START
    );
    tl.to(
      monLook,
      {
        x: revealPose.endLookX,
        y: -0.06,
        z: -0.8,
        duration: revealAfterDissolveDur,
        ease: 'power2.out',
      },
      DISSOLVE_START
    );
    tl.to(
      monCamState,
      {
        roll: -0.135,
        duration: revealAfterDissolveDur * 0.9,
        ease: 'power2.out',
      },
      DISSOLVE_START
    );

    // -------------------------------------------------------------------------
    // PHASE 3 (2.2s): Level out & lock dead-center on vibrant Marvel Red (#dc1424)
    // -------------------------------------------------------------------------
    tl.add(() => {
      audio?.playHeroChord?.(3.6);
    }, phase3Start - 0.16);

    tl.to(
      monumentCamera.position,
      {
        x: 0,
        y: 0,
        z: () => lockZ,
        duration: PHASE3_DUR,
        ease: 'power3.out',
        onComplete: () => {
          mouse.active = true;
        },
      },
      phase3Start
    );
    tl.to(
      monLook,
      {
        x: 0,
        y: 0,
        z: -0.8,
        duration: 2.0,
        ease: 'power3.out',
      },
      phase3Start
    );
    tl.to(
      monCamState,
      {
        roll: 0,
        duration: 1.85,
        ease: 'power3.out',
      },
      phase3Start
    );

    // Smoothly fade recessed R, A, J cavity UIs while transitioning background to #dc1424
    if (monumentData.cavityMaterials.length > 0) {
      tl.to(
        monumentData.cavityMaterials,
        {
          opacity: 0,
          duration: 1.2,
          ease: 'power2.inOut',
          onComplete: () => {
            monumentData.cavityGroup.visible = false;
          },
        },
        phase3Start + 0.15
      );
    }

    tl.to(
      bgProxy,
      {
        t: 1,
        duration: 1.35,
        ease: 'power2.inOut',
        onUpdate: () => {
          monumentScene.background.lerpColors(darkMonumentBg, marvelCrimsonColor, bgProxy.t);
        },
      },
      phase3Start + 0.1
    );

    // Hold cleanly on crisp [RAJ] KUMAR (~0.6s), then resolve so walkOverlay takes over
    tl.add(() => {
      resolveOnce();
    }, phase3Start + PHASE3_DUR + HOLD_AFTER_LOCK);
  }

  return {
    start,
    promise,
    dispose: cleanup,
    kill: () => {
      cleanup();
      resolveOnce();
    },
  };
}
