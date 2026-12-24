import * as THREE from 'three';
import type { CarBodyType } from '../types';

export interface BuiltCar {
  root: THREE.Group;
  paintMaterials: THREE.MeshPhysicalMaterial[];
  frontWheelPivots: THREE.Group[];
  wheelSpinGroups: THREE.Group[];
  headlightSpotLeft: THREE.SpotLight;
  headlightSpotRight: THREE.SpotLight;
}

export interface BuildCarOptions {
  bodyType: CarBodyType;
  hexColor: string;
  brandId?: string;
  modelId?: string;
  modelName?: string;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 512);
    const grad = ctx.createRadialGradient(128, 256, 20, 128, 256, 125);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.85, 'rgba(0, 0, 0, 0.16)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.scale(1, 2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp metallic 3D hood emblem texture for the car's nose/grille
 */
function createHoodEmblemTexture(brandId: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const id = brandId.toLowerCase();
    ctx.clearRect(0, 0, 128, 128);

    // Metallic rim base
    const grad = ctx.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, '#94a3b8');
    grad.addColorStop(1, '#e2e8f0');

    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fillStyle = '#14171d';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = grad;
    ctx.stroke();

    if (id.includes('porsche')) {
      // Golden crest
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(36, 26);
      ctx.lineTo(92, 26);
      ctx.lineTo(92, 74);
      ctx.quadraticCurveTo(92, 98, 64, 108);
      ctx.quadraticCurveTo(36, 98, 36, 74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(64, 42, 24, 22);
      ctx.fillRect(40, 64, 24, 22);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(64, 64, 24, 22);
    } else if (id.includes('ferrari')) {
      ctx.fillStyle = '#f4c400';
      ctx.beginPath();
      ctx.moveTo(36, 24);
      ctx.lineTo(92, 24);
      ctx.lineTo(92, 74);
      ctx.quadraticCurveTo(92, 98, 64, 108);
      ctx.quadraticCurveTo(36, 98, 36, 74);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#15803d';
      ctx.fillRect(36, 24, 19, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(55, 24, 18, 10);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(73, 24, 19, 10);
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(64, 66, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (id.includes('bmw')) {
      ctx.beginPath();
      ctx.arc(64, 64, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.fillStyle = '#1c69d4';
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.arc(64, 64, 38, Math.PI, Math.PI * 1.5);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(64, 64);
      ctx.arc(64, 64, 38, 0, Math.PI * 0.5);
      ctx.fill();
    } else if (id.includes('mercedes')) {
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 7;
      for (const deg of [-90, 30, 150]) {
        const rad = (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.lineTo(64 + Math.cos(rad) * 46, 64 + Math.sin(rad) * 46);
        ctx.stroke();
      }
    } else if (id.includes('tesla')) {
      ctx.fillStyle = '#e31937';
      ctx.beginPath();
      ctx.moveTo(28, 42);
      ctx.quadraticCurveTo(64, 30, 100, 42);
      ctx.lineTo(92, 50);
      ctx.quadraticCurveTo(64, 42, 36, 50);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(46, 52);
      ctx.lineTo(82, 52);
      ctx.lineTo(64, 102);
      ctx.closePath();
      ctx.fill();
    } else if (id.includes('lamborghini')) {
      ctx.fillStyle = '#111111';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(36, 26);
      ctx.lineTo(92, 26);
      ctx.lineTo(92, 74);
      ctx.quadraticCurveTo(92, 98, 64, 108);
      ctx.quadraticCurveTo(36, 98, 36, 74);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(64, 66, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(64, 64, 34, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Extrudes a smooth Bezier side profile AND applies true 3D automotive vertex sculpting:
 * - Curved plan-view nose & tail taper (no flat boxy corners!)
 * - Curved roof/hood crown camber (smooth reflections across top)
 * - Smooth tumblehome (sides curve gently inward toward roof)
 * - Muscular curved fender haunches over front & rear wheels
 */
function extrudeSculptedAutomotiveBody(
  shape: THREE.Shape,
  width: number,
  options: {
    bevelSize: number;
    bevelThickness: number;
    taperFront: number;
    taperRear: number;
    crownY: number;
    tumblehome: number;
    haunchStrength: number;
    frontZ: number;
    rearZ: number;
    isAngular?: boolean;
  }
): THREE.BufferGeometry {
  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, width - options.bevelThickness * 2),
    bevelEnabled: true,
    bevelSegments: options.isAngular ? 2 : 10,
    curveSegments: options.isAngular ? 8 : 36,
    steps: options.isAngular ? 2 : 14,
    bevelSize: options.bevelSize,
    bevelThickness: options.bevelThickness,
  });
  raw.center();
  // Rotate -90 deg around Y so shape +X maps to +Z (front) and -X maps to -Z (rear)
  raw.rotateY(-Math.PI / 2);

  if (!options.isAngular) {
    raw.computeBoundingBox();
    const bb = raw.boundingBox!;
    const minY = bb.min.y;
    const maxY = bb.max.y;
    const minZ = bb.min.z;
    const maxZ = bb.max.z;
    const halfW = Math.max(0.01, (bb.max.x - bb.min.x) * 0.5);
    const heightSpan = Math.max(0.01, maxY - minY);

    const pos = raw.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);

      const nx = x / halfW; // -1..1 across width
      const ny = (y - minY) / heightSpan; // 0..1 bottom to top

      // 1. Plan-view aerodynamic taper at nose (+Z) and tail (-Z)
      let scaleX = 1.0;
      if (z > 0) {
        const nz = Math.min(1, z / maxZ);
        scaleX *= 1.0 - options.taperFront * Math.pow(nz, 2.3);
      } else {
        const nz = Math.min(1, Math.abs(z) / Math.abs(minZ));
        scaleX *= 1.0 - options.taperRear * Math.pow(nz, 2.5);
      }

      // 2. Smooth curved tumblehome (upper body curves inward gracefully)
      scaleX *= 1.0 - options.tumblehome * Math.pow(ny, 1.85);

      // 3. Muscular curved fender haunches over front & rear wheel arches
      if (options.haunchStrength > 0) {
        const dFront = (z - options.frontZ) / 0.58;
        const dRear = (z - options.rearZ) / 0.62;
        const haunch =
          Math.exp(-dFront * dFront) * 0.65 + Math.exp(-dRear * dRear) * 1.0;
        const heightMask = Math.sin(Math.min(1, ny) * Math.PI);
        scaleX *= 1.0 + options.haunchStrength * haunch * heightMask;
      }

      x *= scaleX;

      // 4. Curved hood/roof crown camber across X (catches smooth studio highlight)
      const crownMask = Math.max(0, 1 - nx * nx);
      y += options.crownY * crownMask * Math.pow(ny, 1.2);

      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
  }

  raw.computeVertexNormals();
  return raw;
}

function createRealisticWheel(
  radius: number,
  width: number,
  rimColor: number,
  caliperColor: number,
  isOffroad = false
): { pivot: THREE.Group; spin: THREE.Group } {
  const pivot = new THREE.Group();
  const spin = new THREE.Group();
  pivot.add(spin);

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15171a,
    roughness: isOffroad ? 0.92 : 0.76,
    metalness: 0.06,
  });

  const tread = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width * 0.76, 40),
    tireMat
  );
  tread.rotation.z = Math.PI / 2;
  tread.castShadow = true;
  tread.receiveShadow = true;
  spin.add(tread);

  // Curved rounded tire shoulders
  const shoulderR = radius * 0.855;
  const tubeR = radius * 0.148;
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.TorusGeometry(shoulderR, tubeR, 14, 40), tireMat);
    shoulder.rotation.y = Math.PI / 2;
    shoulder.position.x = side * (width * 0.35);
    spin.add(shoulder);
  }

  const rimOuterR = radius * (isOffroad ? 0.56 : 0.71);
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.14,
    metalness: 0.95,
  });

  const rimLip = new THREE.Mesh(
    new THREE.TorusGeometry(rimOuterR, 0.022, 12, 36),
    rimMat
  );
  rimLip.rotation.y = Math.PI / 2;
  rimLip.position.x = width * 0.44;
  spin.add(rimLip);

  const rimBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR, rimOuterR * 0.95, width * 0.82, 32, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x1c1f25,
      roughness: 0.32,
      metalness: 0.85,
      side: THREE.DoubleSide,
    })
  );
  rimBarrel.rotation.z = Math.PI / 2;
  spin.add(rimBarrel);

  // Metallic brake rotor disc
  const rotor = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR * 0.77, rimOuterR * 0.77, 0.035, 32),
    new THREE.MeshStandardMaterial({ color: 0xa6adb8, roughness: 0.28, metalness: 0.92 })
  );
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = width * 0.12;
  spin.add(rotor);

  // 5 concave Y-split forged spokes
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    for (const spread of [-0.14, 0.14]) {
      const a = baseAngle + spread;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.03, rimOuterR * 0.92),
        rimMat
      );
      spoke.position.set(
        width * 0.35,
        Math.cos(a) * rimOuterR * 0.46,
        Math.sin(a) * rimOuterR * 0.46
      );
      spoke.rotation.x = a;
      spin.add(spoke);
    }
  }

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR * 0.22, rimOuterR * 0.24, 0.06, 20),
    rimMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.x = width * 0.38;
  spin.add(hub);

  const caliper = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, rimOuterR * 0.44, rimOuterR * 0.26),
    new THREE.MeshStandardMaterial({ color: caliperColor, roughness: 0.28, metalness: 0.45 })
  );
  caliper.position.set(width * 0.16, rimOuterR * 0.2, -rimOuterR * 0.56);
  pivot.add(caliper);

  return { pivot, spin };
}

function buildBodyShape(
  style:
    | 'porsche911'
    | 'lamborghini'
    | 'supercar'
    | 'jdm'
    | 'mpv'
    | 'gclass'
    | 'suv'
    | 'cybertruck'
    | 'rolls'
    | 'taxi'
    | 'sedan'
): { body: THREE.Shape; cabin: THREE.Shape; bodyHeight: number; cabinY: number; cabinZ: number } {
  const body = new THREE.Shape();
  const cabin = new THREE.Shape();

  if (style === 'cybertruck') {
    body.moveTo(-2.45, 0.38);
    body.lineTo(-2.42, 1.28);
    body.lineTo(-0.25, 1.72);
    body.lineTo(2.42, 0.96);
    body.lineTo(2.45, 0.42);
    body.closePath();
    cabin.moveTo(-1.1, 0);
    cabin.lineTo(-0.25, 0.48);
    cabin.lineTo(1.25, 0.0);
    return { body, cabin, bodyHeight: 1.04, cabinY: 1.46, cabinZ: 0.15 };
  }

  if (style === 'porsche911') {
    // Fluid S-curve 911 silhouette with low nose, swooping front fender arch, and voluptuous rear haunch
    body.moveTo(-2.16, 0.22);
    body.bezierCurveTo(-2.28, 0.42, -2.22, 0.76, -1.82, 0.88);
    body.bezierCurveTo(-1.25, 0.96, -0.35, 0.86, 0.65, 0.88);
    body.bezierCurveTo(1.38, 0.9, 1.92, 0.72, 2.22, 0.46);
    body.quadraticCurveTo(2.3, 0.32, 2.18, 0.2);
    body.closePath();

    // True iconic 911 continuous teardrop fastback curve
    cabin.moveTo(-1.58, 0.0);
    cabin.bezierCurveTo(-0.98, 0.42, -0.25, 0.58, 0.32, 0.44);
    cabin.bezierCurveTo(0.75, 0.32, 1.02, 0.14, 1.2, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.56, cabinY: 0.98, cabinZ: -0.08 };
  }

  if (style === 'lamborghini') {
    body.moveTo(-2.32, 0.2);
    body.lineTo(-2.26, 0.74);
    body.quadraticCurveTo(-1.45, 0.88, -0.5, 0.84);
    body.quadraticCurveTo(0.8, 0.8, 1.85, 0.56);
    body.quadraticCurveTo(2.34, 0.44, 2.36, 0.28);
    body.lineTo(2.3, 0.18);
    body.closePath();

    cabin.moveTo(-1.2, 0.0);
    cabin.quadraticCurveTo(-0.4, 0.44, 0.38, 0.37);
    cabin.quadraticCurveTo(0.9, 0.24, 1.32, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.51, cabinY: 0.9, cabinZ: 0.14 };
  }

  if (style === 'supercar') {
    // Fluid Italian Ferrari / McLaren / Aston / Maserati sculpted curves
    body.moveTo(-2.24, 0.2);
    body.bezierCurveTo(-2.34, 0.46, -2.2, 0.78, -1.72, 0.86);
    body.bezierCurveTo(-1.0, 0.92, -0.15, 0.8, 0.72, 0.84);
    body.bezierCurveTo(1.52, 0.86, 2.15, 0.62, 2.32, 0.34);
    body.quadraticCurveTo(2.32, 0.2, 2.2, 0.18);
    body.closePath();

    cabin.moveTo(-1.18, 0.0);
    cabin.bezierCurveTo(-0.55, 0.48, 0.22, 0.48, 0.78, 0.3);
    cabin.quadraticCurveTo(1.06, 0.16, 1.24, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.53, cabinY: 0.92, cabinZ: 0.08 };
  }

  if (style === 'jdm') {
    body.moveTo(-2.18, 0.22);
    body.bezierCurveTo(-2.25, 0.58, -2.14, 0.84, -1.78, 0.89);
    body.lineTo(0.95, 0.9);
    body.bezierCurveTo(1.65, 0.88, 2.14, 0.68, 2.24, 0.42);
    body.quadraticCurveTo(2.24, 0.24, 2.14, 0.22);
    body.closePath();

    cabin.moveTo(-1.4, 0.0);
    cabin.bezierCurveTo(-0.98, 0.46, -0.52, 0.52, 0.25, 0.48);
    cabin.bezierCurveTo(0.68, 0.42, 0.92, 0.18, 1.08, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.56, cabinY: 1.02, cabinZ: -0.14 };
  }

  if (style === 'mpv') {
    body.moveTo(-2.36, 0.24);
    body.quadraticCurveTo(-2.38, 0.72, -2.32, 1.04);
    body.lineTo(1.38, 1.04);
    body.bezierCurveTo(1.98, 1.02, 2.34, 0.84, 2.36, 0.42);
    body.quadraticCurveTo(2.36, 0.24, 2.26, 0.24);
    body.closePath();

    cabin.moveTo(-2.24, 0.0);
    cabin.quadraticCurveTo(-2.2, 0.62, -2.08, 0.78);
    cabin.lineTo(1.06, 0.78);
    cabin.bezierCurveTo(1.42, 0.64, 1.66, 0.28, 1.82, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.66, cabinY: 1.38, cabinZ: -0.18 };
  }

  if (style === 'gclass') {
    body.moveTo(-2.08, 0.38);
    body.lineTo(-2.08, 1.08);
    body.lineTo(2.04, 1.06);
    body.quadraticCurveTo(2.14, 0.78, 2.1, 0.42);
    body.lineTo(2.04, 0.36);
    body.closePath();

    cabin.moveTo(-2.0, 0.0);
    cabin.lineTo(-1.92, 0.76);
    cabin.lineTo(0.68, 0.76);
    cabin.lineTo(0.92, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.74, cabinY: 1.42, cabinZ: -0.4 };
  }

  if (style === 'suv') {
    // Sleek sculpted Porsche Cayenne / Macan / Tesla Model Y / Urus curve!
    body.moveTo(-2.18, 0.32);
    body.bezierCurveTo(-2.28, 0.68, -2.16, 1.0, -1.78, 1.05);
    body.lineTo(1.02, 1.06);
    body.bezierCurveTo(1.78, 1.04, 2.18, 0.82, 2.24, 0.5);
    body.quadraticCurveTo(2.22, 0.32, 2.12, 0.32);
    body.closePath();

    cabin.moveTo(-1.92, 0.0);
    cabin.bezierCurveTo(-1.52, 0.54, -1.04, 0.7, -0.25, 0.68);
    cabin.bezierCurveTo(0.45, 0.66, 0.86, 0.38, 1.18, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.69, cabinY: 1.32, cabinZ: -0.22 };
  }

  if (style === 'rolls') {
    body.moveTo(-2.46, 0.24);
    body.quadraticCurveTo(-2.48, 0.64, -2.38, 0.9);
    body.lineTo(2.4, 0.96);
    body.quadraticCurveTo(2.5, 0.64, 2.46, 0.28);
    body.closePath();

    cabin.moveTo(-1.72, 0.0);
    cabin.quadraticCurveTo(-1.45, 0.46, -1.18, 0.56);
    cabin.lineTo(0.28, 0.56);
    cabin.quadraticCurveTo(0.6, 0.38, 0.82, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.62, cabinY: 1.2, cabinZ: -0.34 };
  }

  if (style === 'taxi') {
    body.moveTo(-2.18, 0.24);
    body.quadraticCurveTo(-2.2, 0.6, -2.12, 0.84);
    body.lineTo(2.1, 0.84);
    body.quadraticCurveTo(2.2, 0.56, 2.16, 0.26);
    body.closePath();

    cabin.moveTo(-1.38, 0.0);
    cabin.quadraticCurveTo(-1.22, 0.44, -1.06, 0.58);
    cabin.lineTo(0.56, 0.58);
    cabin.quadraticCurveTo(0.82, 0.36, 1.0, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.58, cabinY: 1.12, cabinZ: -0.14 };
  }

  // Flowing fastback luxury saloon / EV (Tesla Model 3, BMW M3, S-Class, BYD Seal, Taycan)
  body.moveTo(-2.24, 0.22);
  body.bezierCurveTo(-2.34, 0.56, -2.2, 0.84, -1.78, 0.9);
  body.lineTo(1.02, 0.9);
  body.bezierCurveTo(1.8, 0.86, 2.22, 0.66, 2.28, 0.4);
  body.quadraticCurveTo(2.26, 0.22, 2.16, 0.22);
  body.closePath();

  cabin.moveTo(-1.58, 0.0);
  cabin.bezierCurveTo(-0.98, 0.48, -0.42, 0.56, 0.36, 0.52);
  cabin.bezierCurveTo(0.78, 0.42, 1.04, 0.18, 1.22, 0.0);
  cabin.closePath();
  return { body, cabin, bodyHeight: 0.57, cabinY: 1.07, cabinZ: -0.12 };
}

export function buildRealisticCar({
  bodyType,
  hexColor,
  brandId = '',
  modelId = '',
  modelName = '',
}: BuildCarOptions): BuiltCar {
  const root = new THREE.Group();
  const paintMaterials: THREE.MeshPhysicalMaterial[] = [];
  const frontWheelPivots: THREE.Group[] = [];
  const wheelSpinGroups: THREE.Group[] = [];

  const key = `${brandId} ${modelId} ${modelName}`.toLowerCase();
  const isCybertruck = key.includes('cybertruck');
  const isPorsche911 = key.includes('porsche') && (key.includes('911') || key.includes('718'));
  const isLambo = key.includes('lamborghini') && bodyType === 'supercar';
  const isFerrari = key.includes('ferrari');
  const isGClass = key.includes('g-class') || key.includes('g 63') || key.includes('g63');
  const isJeep = key.includes('jeep') || key.includes('wrangler') || key.includes('gladiator');
  const isJimny = key.includes('jimny');
  const isDefender = key.includes('defender');
  const isRolls = key.includes('rolls');
  const isBentley = key.includes('bentley');
  const isBmw = key.includes('bmw');
  const isAudi = key.includes('audi');
  const isTesla = key.includes('tesla');
  const isGtr = key.includes('gt-r') || key.includes('gtr') || key.includes('r34') || key.includes('r35');
  const isAe86 = key.includes('ae86') || key.includes('trueno');
  const isTaxi = bodyType === 'taxi' || key.includes('taxi');
  const isBoxyOffroad = isGClass || isJeep || isJimny || isDefender;

  const style = isCybertruck
    ? 'cybertruck'
    : isPorsche911
      ? 'porsche911'
      : isLambo
        ? 'lamborghini'
        : isRolls && bodyType !== 'suv'
          ? 'rolls'
          : isBoxyOffroad
            ? 'gclass'
            : isTaxi
              ? 'taxi'
              : bodyType;

  const mainPaint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hexColor),
    metalness: isCybertruck ? 0.92 : 0.65,
    roughness: isCybertruck ? 0.24 : 0.14,
    clearcoat: isCybertruck ? 0.2 : 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 1.0,
  });
  paintMaterials.push(mainPaint);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x080c14,
    metalness: 0.22,
    roughness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.88,
  });

  const trimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x131519,
    roughness: 0.5,
    metalness: 0.35,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    roughness: 0.28,
    metalness: 0.58,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.06,
    metalness: 0.98,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff6e3,
    emissiveIntensity: 2.6,
    roughness: 0.08,
  });

  const drlAmberMat = new THREE.MeshStandardMaterial({
    color: 0xffa629,
    emissive: 0xff8c00,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e1e,
    emissive: 0xf01414,
    emissiveIntensity: 2.4,
    roughness: 0.12,
  });

  const width =
    style === 'cybertruck'
      ? 2.06
      : style === 'lamborghini' || style === 'supercar' || style === 'porsche911'
        ? 1.98
        : style === 'rolls'
          ? 2.0
          : isJimny
            ? 1.66
            : style === 'taxi'
              ? 1.78
              : 1.92;

  const wheelRadius =
    isBoxyOffroad || style === 'cybertruck'
      ? 0.43
      : style === 'suv'
        ? 0.4
        : style === 'mpv'
          ? 0.37
          : 0.36;

  const wheelWidth = style === 'supercar' || style === 'lamborghini' || style === 'porsche911' ? 0.31 : 0.27;
  const frontZ = style === 'rolls' ? 1.54 : style === 'mpv' ? 1.48 : style === 'cybertruck' ? 1.56 : 1.38;
  const rearZ = style === 'rolls' ? -1.52 : style === 'mpv' ? -1.46 : style === 'cybertruck' ? -1.52 : -1.36;
  const trackX = width * 0.468;

  const rimColor =
    bodyType === 'jdm'
      ? 0xb89658
      : isBoxyOffroad || style === 'cybertruck'
        ? 0x2a2e36
        : 0xd6dae2;
  const caliperColor =
    isFerrari || isPorsche911 || isBmw || isGClass
      ? 0xd93829
      : isLambo
        ? 0xe8bc18
        : bodyType === 'jdm'
          ? 0xd99616
          : 0x3b82f6;

  // Soft Ground Contact Shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.48, (frontZ - rearZ) * 1.82),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  root.add(shadowPlane);

  // Build 3D Vertex-Sculpted Curved Main Body
  const shapes = buildBodyShape(style);
  const bodyGeo = extrudeSculptedAutomotiveBody(shapes.body, width, {
    bevelSize: isCybertruck ? 0.02 : 0.11,
    bevelThickness: isCybertruck ? 0.03 : 0.16,
    taperFront: isBoxyOffroad ? 0.05 : isRolls ? 0.07 : style === 'porsche911' || style === 'supercar' || style === 'lamborghini' ? 0.19 : 0.14,
    taperRear: isBoxyOffroad ? 0.04 : style === 'mpv' ? 0.06 : 0.13,
    crownY: isBoxyOffroad ? 0.02 : 0.085,
    tumblehome: isBoxyOffroad ? 0.03 : style === 'mpv' ? 0.06 : 0.11,
    haunchStrength: isBoxyOffroad ? 0.02 : style === 'porsche911' || style === 'supercar' || style === 'jdm' ? 0.085 : 0.045,
    frontZ,
    rearZ,
    isAngular: isCybertruck,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, mainPaint);
  bodyMesh.position.y = shapes.bodyHeight;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Sculpted Curved Hood Center Power Bulge / Spine
  if (!isCybertruck && !isBoxyOffroad && style !== 'mpv') {
    const hoodDome = new THREE.Mesh(
      new THREE.SphereGeometry(width * 0.36, 24, 16),
      mainPaint
    );
    hoodDome.scale.set(1.0, 0.12, 1.8);
    hoodDome.position.set(0, shapes.bodyHeight + 0.34, 1.05);
    root.add(hoodDome);
  }

  // AE86 iconic Panda two-tone black lower body skirt
  if (isAe86) {
    const pandaBand = new THREE.Mesh(new THREE.BoxGeometry(width + 0.02, 0.24, 4.18), trimDarkMat);
    pandaBand.position.set(0, 0.34, 0);
    root.add(pandaBand);
  }

  // Curved Wheel-Arch Fenders, Dark Wheel Wells, Side Character Lines & Mirrors
  for (const side of [-1, 1]) {
    for (const z of [frontZ, rearZ]) {
      const archWell = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius + 0.08, wheelRadius + 0.08, 0.34, 28, 1, false, 0, Math.PI),
        trimDarkMat
      );
      archWell.rotation.z = Math.PI / 2;
      archWell.rotation.x = Math.PI / 2;
      archWell.position.set(side * (trackX - 0.08), wheelRadius, z);
      root.add(archWell);

      const flareMat = isBoxyOffroad || isCybertruck ? trimDarkMat : mainPaint;
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius + 0.09, isBoxyOffroad ? 0.065 : 0.044, 12, 28, Math.PI),
        flareMat
      );
      flare.rotation.y = Math.PI / 2;
      flare.position.set(side * (width * 0.495), wheelRadius + 0.01, z);
      root.add(flare);
    }

    // Curved sculpted aerodynamic side sill
    const skirt = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, frontZ - rearZ - wheelRadius * 2.2, 6, 12),
      carbonMat
    );
    skirt.rotation.x = Math.PI / 2;
    skirt.position.set(side * (width * 0.48), wheelRadius * 0.62, 0);
    root.add(skirt);

    // Subtle curved chrome/dark door accent beltline
    const accentCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (width * 0.49), shapes.bodyHeight + 0.22, rearZ + 0.4),
      new THREE.Vector3(side * (width * 0.505), shapes.bodyHeight + 0.25, 0),
      new THREE.Vector3(side * (width * 0.485), shapes.bodyHeight + 0.2, frontZ - 0.35),
    ]);
    const beltLine = new THREE.Mesh(
      new THREE.TubeGeometry(accentCurve, 20, 0.012, 8, false),
      isRolls || isBentley || style === 'mpv' ? chromeMat : trimDarkMat
    );
    root.add(beltLine);
  }

  // 3D Vertex-Sculpted Curved Glass Greenhouse (real sloping windshield & tapered roof!)
  const cabinWidth =
    style === 'mpv' ? width * 0.9 : style === 'gclass' ? width * 0.88 : width * 0.82;
  const cabinGeo = extrudeSculptedAutomotiveBody(shapes.cabin, cabinWidth, {
    bevelSize: isCybertruck ? 0.015 : 0.06,
    bevelThickness: isCybertruck ? 0.02 : 0.1,
    taperFront: isBoxyOffroad ? 0.08 : 0.22,
    taperRear: isBoxyOffroad ? 0.06 : 0.2,
    crownY: isBoxyOffroad ? 0.03 : 0.09,
    tumblehome: isBoxyOffroad ? 0.08 : 0.24,
    haunchStrength: 0,
    frontZ,
    rearZ,
    isAngular: isCybertruck,
  });
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, shapes.cabinY, shapes.cabinZ);
  cabinMesh.castShadow = true;
  root.add(cabinMesh);

  // Curved interior sport seats silhouette inside cabin
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  for (const side of [-0.32, 0.32]) {
    const seatBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.26, 6, 12), seatMat);
    seatBack.scale.set(1.1, 1.0, 0.5);
    seatBack.position.set(side, shapes.cabinY - 0.05, shapes.cabinZ - 0.16);
    seatBack.rotation.x = -0.22;
    root.add(seatBack);
  }

  // Curved Sculpted Roof Cap (HK Taxi gets silver-white roof; Tesla gets panoramic glass roof)
  const roofMat = isTaxi
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe6e9ef,
        metalness: 0.45,
        roughness: 0.16,
        clearcoat: 1.0,
      })
    : isTesla
      ? glassMat
      : mainPaint;

  if (!isCybertruck) {
    const roofLen =
      style === 'mpv'
        ? 2.75
        : style === 'gclass'
          ? 2.42
          : style === 'porsche911' || style === 'supercar' || style === 'lamborghini'
            ? 0.96
            : 1.44;
    const roofY =
      style === 'mpv'
        ? 1.79
        : style === 'gclass'
          ? 1.79
          : style === 'suv'
            ? 1.68
            : style === 'rolls'
              ? 1.5
              : style === 'taxi'
                ? 1.43
                : style === 'porsche911'
                  ? 1.28
                  : style === 'lamborghini'
                    ? 1.12
                    : style === 'supercar'
                      ? 1.18
                      : 1.36;

    const roofShell = new THREE.Mesh(
      new THREE.SphereGeometry(cabinWidth * 0.42, 24, 16),
      roofMat
    );
    roofShell.scale.set(0.95, 0.16, roofLen / (cabinWidth * 0.72));
    roofShell.position.set(0, roofY, shapes.cabinZ - (style === 'mpv' ? 0.25 : 0.16));
    roofShell.castShadow = true;
    root.add(roofShell);

    if (isTaxi) {
      const signLamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.14, 0.15),
        new THREE.MeshStandardMaterial({
          color: 0xfff8dc,
          emissive: 0xffcf56,
          emissiveIntensity: 2.0,
        })
      );
      signLamp.position.set(0, roofY + 0.13, 0.12);
      root.add(signLamp);

      for (const z of [2.18, -2.18]) {
        const bumper = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.06, width * 0.86, 6, 12),
          chromeMat
        );
        bumper.rotation.z = Math.PI / 2;
        bumper.position.set(0, 0.32, z);
        root.add(bumper);
      }
      for (const side of [-1, 1]) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.14, 8), trimDarkMat);
        stalk.position.set(side * 0.72, 0.94, 1.44);
        root.add(stalk);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), chromeMat);
        cap.scale.set(1.2, 0.85, 0.65);
        cap.position.set(side * 0.74, 1.02, 1.44);
        root.add(cap);
      }
    } else {
      // Curved teardrop aerodynamic wing mirrors
      for (const side of [-1, 1]) {
        const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), mainPaint);
        mirror.scale.set(1.3, 0.65, 0.9);
        mirror.position.set(
          side * (width * 0.49 + 0.08),
          style === 'mpv' || style === 'gclass' || style === 'suv' ? 1.18 : 0.92,
          0.46
        );
        root.add(mirror);
      }
    }
  }

  // Front & Rear Nose Bounds
  const frontNoseZ =
    style === 'rolls'
      ? 2.46
      : style === 'cybertruck'
        ? 2.44
        : style === 'lamborghini'
          ? 2.34
          : style === 'mpv'
            ? 2.34
            : style === 'gclass'
              ? 2.11
              : 2.22;
  const rearTailZ =
    style === 'rolls'
      ? -2.46
      : style === 'cybertruck'
        ? -2.44
        : style === 'lamborghini'
          ? -2.3
          : style === 'mpv'
            ? -2.34
            : style === 'gclass'
              ? -2.08
              : -2.2;

  // Curved Front Chin Lip Splitter
  const frontSplitter = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.04, width * 0.76, 6, 14),
    carbonMat
  );
  frontSplitter.rotation.z = Math.PI / 2;
  frontSplitter.position.set(0, wheelRadius * 0.52, frontNoseZ - 0.05);
  root.add(frontSplitter);

  // =========================================================================
  // GLEAMING 3D BRAND EMBLEM BADGE ON FRONT HOOD / NOSE
  // =========================================================================
  if (brandId && !isCybertruck) {
    const emblemTex = createHoodEmblemTexture(brandId);
    const badgeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.015, 24),
      new THREE.MeshStandardMaterial({
        map: emblemTex,
        metalness: 0.55,
        roughness: 0.2,
      })
    );
    const badgeY =
      style === 'gclass'
        ? 0.92
        : style === 'mpv'
          ? 0.92
          : style === 'rolls'
            ? 0.94
            : style === 'suv'
              ? 0.94
              : style === 'porsche911'
                ? 0.74
                : 0.76;
    const badgeZ =
      style === 'gclass' || style === 'mpv' || style === 'rolls'
        ? frontNoseZ + 0.08
        : frontNoseZ - 0.28;
    badgeMesh.position.set(0, badgeY, badgeZ);
    badgeMesh.rotation.x =
      style === 'gclass' || style === 'mpv' || style === 'rolls' ? Math.PI / 2 : 0.32;
    root.add(badgeMesh);
  }

  // =========================================================================
  // SIGNATURE BRAND / MODEL IDENTIFIABLE FACE
  // =========================================================================
  const hlY =
    style === 'mpv'
      ? 0.92
      : style === 'gclass'
        ? 0.96
        : style === 'suv'
          ? 0.88
          : style === 'rolls'
            ? 0.82
            : style === 'cybertruck'
              ? 0.94
              : style === 'porsche911'
                ? 0.68
                : style === 'lamborghini'
                  ? 0.52
                  : 0.64;

  if (isCybertruck) {
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.06, 0.08), headlightMat);
    fBar.position.set(0, 0.94, frontNoseZ + 0.02);
    root.add(fBar);
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.07, 0.08), taillightMat);
    rBar.position.set(0, 1.22, rearTailZ - 0.02);
    root.add(rBar);
  } else if (isPorsche911) {
    // Iconic sculpted oval protruding Porsche frog-eye headlights with chrome bezels!
    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 18), mainPaint);
      pod.scale.set(0.92, 0.72, 1.65);
      pod.position.set(side * 0.62, hlY + 0.04, frontNoseZ - 0.36);
      root.add(pod);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), headlightMat);
      lens.scale.set(0.95, 0.95, 0.45);
      lens.position.set(side * 0.62, hlY + 0.05, frontNoseZ - 0.14);
      lens.rotation.x = -0.38;
      root.add(lens);

      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.015, 12, 28), chromeMat);
      bezel.rotation.x = -0.38;
      bezel.position.set(side * 0.62, hlY + 0.05, frontNoseZ - 0.13);
      root.add(bezel);
    }
    const intake = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, width * 0.62, 6, 12),
      trimDarkMat
    );
    intake.rotation.z = Math.PI / 2;
    intake.position.set(0, 0.38, frontNoseZ - 0.02);
    root.add(intake);
  } else if (isRolls) {
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.64, 0.1), chromeMat);
    grilleFrame.position.set(0, 0.66, frontNoseZ + 0.02);
    root.add(grilleFrame);
    for (let i = -4; i <= 4; i++) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.12), trimDarkMat);
      vane.position.set(i * 0.082, 0.66, frontNoseZ + 0.03);
      root.add(vane);
    }
    const ornament = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 10), chromeMat);
    ornament.position.set(0, 1.07, frontNoseZ - 0.04);
    root.add(ornament);
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.1), headlightMat);
      hl.position.set(side * 0.65, hlY, frontNoseZ + 0.01);
      root.add(hl);
    }
  } else if (isJeep) {
    const grillePanel = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.44, 0.1), trimDarkMat);
    grillePanel.position.set(0, 0.9, frontNoseZ + 0.02);
    root.add(grillePanel);
    for (let i = -3; i <= 3; i++) {
      const slot = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.28, 6, 10), mainPaint);
      slot.position.set(i * 0.122, 0.9, frontNoseZ + 0.04);
      root.add(slot);
    }
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 24), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(side * 0.62, 0.92, frontNoseZ + 0.04);
      root.add(hl);
    }
  } else if (isGClass) {
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.09), trimDarkMat);
    grille.position.set(0, 0.92, frontNoseZ + 0.02);
    root.add(grille);
    for (const yOff of [-0.08, 0, 0.08]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.026, 0.11), chromeMat);
      bar.position.set(0, 0.92 + yOff, frontNoseZ + 0.03);
      root.add(bar);
    }
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 24), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(side * 0.66, 0.92, frontNoseZ + 0.04);
      root.add(hl);
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 6, 10), drlAmberMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(side * 0.76, 1.15, frontNoseZ - 0.32);
      root.add(pod);
    }
  } else if (isBmw) {
    for (const side of [-1, 1]) {
      const kidney = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.18, 8, 14), trimDarkMat);
      kidney.scale.set(1.1, 1.0, 0.45);
      kidney.position.set(side * 0.17, 0.56, frontNoseZ - 0.02);
      root.add(kidney);
      const kidneyTrim = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.2, 8, 14), chromeMat);
      kidneyTrim.scale.set(1.1, 1.0, 0.32);
      kidneyTrim.position.set(side * 0.17, 0.56, frontNoseZ - 0.04);
      root.add(kidneyTrim);

      const hl = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.28, 6, 12), headlightMat);
      hl.rotation.z = Math.PI / 2;
      hl.position.set(side * 0.58, hlY + 0.04, frontNoseZ - 0.06);
      root.add(hl);
    }
  } else if (isBentley) {
    const matrix = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.4, 0.09), chromeMat);
    matrix.position.set(0, 0.58, frontNoseZ - 0.02);
    root.add(matrix);
    for (const side of [-1, 1]) {
      const outerHl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), headlightMat);
      outerHl.scale.set(1, 1, 0.5);
      outerHl.position.set(side * 0.65, hlY + 0.05, frontNoseZ - 0.05);
      root.add(outerHl);
      const innerHl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), headlightMat);
      innerHl.scale.set(1, 1, 0.5);
      innerHl.position.set(side * 0.49, hlY + 0.04, frontNoseZ - 0.03);
      root.add(innerHl);
    }
  } else if (style === 'mpv') {
    const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.64, 0.09), trimDarkMat);
    grilleBg.position.set(0, 0.68, frontNoseZ + 0.01);
    root.add(grilleBg);
    for (let i = -4; i <= 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.58, 0.11), chromeMat);
      bar.position.set(i * 0.125, 0.68, frontNoseZ + 0.03);
      root.add(bar);
    }
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 6, 12), headlightMat);
      hl.rotation.z = Math.PI / 2;
      hl.position.set(side * 0.64, hlY, frontNoseZ);
      root.add(hl);
    }
  } else if (isLambo) {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.16, 0.1), trimDarkMat);
    intake.position.set(0, 0.34, frontNoseZ - 0.04);
    root.add(intake);
    for (const side of [-1, 1]) {
      const blade1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.32, 6, 10), headlightMat);
      blade1.rotation.z = Math.PI / 2 + side * -0.28;
      blade1.position.set(side * 0.58, hlY + 0.04, frontNoseZ - 0.14);
      root.add(blade1);
      const blade2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.2, 6, 10), headlightMat);
      blade2.rotation.z = Math.PI / 2 + side * 0.35;
      blade2.position.set(side * 0.66, hlY - 0.02, frontNoseZ - 0.12);
      root.add(blade2);
    }
  } else {
    if (!isTesla) {
      const grille = new THREE.Mesh(
        new THREE.CapsuleGeometry(isAudi ? 0.13 : 0.09, width * 0.44, 6, 14),
        trimDarkMat
      );
      grille.rotation.z = Math.PI / 2;
      grille.position.set(0, hlY - 0.15, frontNoseZ - 0.03);
      root.add(grille);
    }
    for (const side of [-1, 1]) {
      if (isBoxyOffroad || isJimny) {
        const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 20), headlightMat);
        hl.rotation.x = Math.PI / 2;
        hl.position.set(side * (width * 0.32), hlY, frontNoseZ + 0.01);
        root.add(hl);
      } else {
        // Curved swept LED headlight blade
        const hl = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.32, 6, 12), headlightMat);
        hl.rotation.z = Math.PI / 2;
        hl.rotation.y = side * -0.22;
        hl.position.set(side * (width * 0.3), hlY, frontNoseZ - 0.09);
        root.add(hl);
      }
    }
  }

  // =========================================================================
  // REAR SIGNATURE DETAILS (CURVED LIGHTBARS, QUAD GT-R RINGS, CURVED WING)
  // =========================================================================
  const tlY =
    style === 'mpv'
      ? 1.02
      : style === 'gclass' || style === 'suv'
        ? 0.94
        : style === 'rolls'
          ? 0.8
          : 0.72;

  if (!isCybertruck) {
    if (isGtr || isFerrari) {
      for (const x of [-0.64, -0.42, 0.42, 0.64]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.026, 12, 24), taillightMat);
        ring.position.set(x, tlY, rearTailZ + 0.02);
        root.add(ring);
      }
    } else if (
      style === 'porsche911' ||
      style === 'supercar' ||
      style === 'sedan' ||
      style === 'mpv' ||
      style === 'suv'
    ) {
      // Smooth curved rear wrap-around LED lightbar!
      const tlCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-width * 0.38, tlY, rearTailZ + 0.12),
        new THREE.Vector3(-width * 0.2, tlY + 0.01, rearTailZ + 0.02),
        new THREE.Vector3(0, tlY + 0.015, rearTailZ),
        new THREE.Vector3(width * 0.2, tlY + 0.01, rearTailZ + 0.02),
        new THREE.Vector3(width * 0.38, tlY, rearTailZ + 0.12),
      ]);
      const tl = new THREE.Mesh(new THREE.TubeGeometry(tlCurve, 28, 0.032, 10, false), taillightMat);
      root.add(tl);
    } else {
      for (const side of [-1, 1]) {
        const tl = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 12), taillightMat);
        tl.rotation.z = Math.PI / 2;
        tl.position.set(side * (width * 0.31), tlY, rearTailZ + 0.02);
        root.add(tl);
      }
    }
  }

  // Sculpted Curved GT Rear Wing
  if (style === 'porsche911' || style === 'lamborghini' || style === 'supercar' || style === 'jdm') {
    const wingY = style === 'jdm' ? 1.18 : 1.05;
    const wingZ = rearTailZ + 0.24;
    const wingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-width * 0.44, wingY - 0.03, wingZ + 0.04),
      new THREE.Vector3(-width * 0.2, wingY + 0.02, wingZ),
      new THREE.Vector3(0, wingY + 0.03, wingZ - 0.02),
      new THREE.Vector3(width * 0.2, wingY + 0.02, wingZ),
      new THREE.Vector3(width * 0.44, wingY - 0.03, wingZ + 0.04),
    ]);
    const wingBlade = new THREE.Mesh(
      new THREE.TubeGeometry(wingCurve, 24, 0.042, 8, false),
      style === 'jdm' ? mainPaint : carbonMat
    );
    wingBlade.scale.set(1, 0.42, 2.5);
    wingBlade.castShadow = true;
    root.add(wingBlade);

    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.14), trimDarkMat);
      strut.position.set(side * 0.46, wingY - 0.12, wingZ + 0.04);
      root.add(strut);
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.28), carbonMat);
      endplate.position.set(side * (width * 0.44), wingY - 0.02, wingZ + 0.04);
      root.add(endplate);
    }
  }

  // Rear Spare Wheel for boxy off-roaders
  if (isBoxyOffroad) {
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.24, 28), trimDarkMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.04, rearTailZ - 0.12);
    spare.castShadow = true;
    root.add(spare);
    const spareCover = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), mainPaint);
    spareCover.scale.set(1, 1, 0.45);
    spareCover.position.set(0, 1.04, rearTailZ - 0.16);
    root.add(spareCover);
  }

  // Rear Diffuser + Exhausts
  const diffuser = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.075, width * 0.64, 6, 12),
    carbonMat
  );
  diffuser.rotation.z = Math.PI / 2;
  diffuser.position.set(0, wheelRadius * 0.72, rearTailZ + 0.06);
  root.add(diffuser);

  if (!isTesla && !key.includes('byd') && !key.includes('spectre')) {
    const pipes =
      style === 'porsche911'
        ? [-0.14, 0.14]
        : style === 'supercar' || style === 'lamborghini' || isBmw
          ? [-0.46, -0.32, 0.32, 0.46]
          : [-0.44, 0.44];
    for (const x of pipes) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 16), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(x, wheelRadius * 0.72, rearTailZ - 0.02);
      root.add(pipe);
    }
  }

  // Authentic HK Front White & Rear Yellow Plates
  const frontPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.095, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.3 })
  );
  frontPlate.position.set(0, 0.37, frontNoseZ + 0.04);
  root.add(frontPlate);

  const rearPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.095, 0.025),
    new THREE.MeshStandardMaterial({ color: 0xf2c229, roughness: 0.3 })
  );
  rearPlate.position.set(0, 0.5, rearTailZ - 0.02);
  root.add(rearPlate);

  // 4 Realistic Wheels
  const wheelCoords = [
    { x: -trackX, z: frontZ, isFront: true },
    { x: trackX, z: frontZ, isFront: true },
    { x: -trackX, z: rearZ, isFront: false },
    { x: trackX, z: rearZ, isFront: false },
  ];

  for (const pos of wheelCoords) {
    const { pivot, spin } = createRealisticWheel(
      wheelRadius,
      wheelWidth,
      rimColor,
      caliperColor,
      isBoxyOffroad || style === 'cybertruck'
    );
    if (pos.x < 0) {
      spin.rotation.y = Math.PI;
    }
    pivot.position.set(pos.x, wheelRadius, pos.z);
    root.add(pivot);
    wheelSpinGroups.push(spin);
    if (pos.isFront) {
      frontWheelPivots.push(pivot);
    }
  }

  const headlightSpotLeft = new THREE.SpotLight(0xfff4d6, 16, 14, Math.PI / 5, 0.55, 1.4);
  headlightSpotLeft.position.set(-0.55, hlY, frontNoseZ + 0.1);
  const targetLeft = new THREE.Object3D();
  targetLeft.position.set(-0.7, 0.0, frontNoseZ + 6.5);
  root.add(targetLeft);
  headlightSpotLeft.target = targetLeft;
  root.add(headlightSpotLeft);

  const headlightSpotRight = new THREE.SpotLight(0xfff4d6, 16, 14, Math.PI / 5, 0.55, 1.4);
  headlightSpotRight.position.set(0.55, hlY, frontNoseZ + 0.1);
  const targetRight = new THREE.Object3D();
  targetRight.position.set(0.7, 0.0, frontNoseZ + 6.5);
  root.add(targetRight);
  headlightSpotRight.target = targetRight;
  root.add(headlightSpotRight);

  return {
    root,
    paintMaterials,
    frontWheelPivots,
    wheelSpinGroups,
    headlightSpotLeft,
    headlightSpotRight,
  };
}
