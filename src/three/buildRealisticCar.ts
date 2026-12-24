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

function extrudeSmoothShape(
  shape: THREE.Shape,
  width: number,
  bevelSize = 0.08,
  bevelThickness = 0.12
): THREE.ExtrudeGeometry {
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, width - bevelThickness * 2),
    bevelEnabled: true,
    bevelSegments: 8,
    curveSegments: 28,
    steps: 1,
    bevelSize,
    bevelThickness,
  });
  geom.center();
  // Rotate -90 deg around Y so shape +X maps to +Z (front) and -X maps to -Z (rear)
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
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

  // Rounded tire carcass using cylinder + bevel torus sidewalls so it looks plush, not sharp
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15171a,
    roughness: isOffroad ? 0.92 : 0.78,
    metalness: 0.06,
  });

  const tread = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width * 0.78, 36),
    tireMat
  );
  tread.rotation.z = Math.PI / 2;
  tread.castShadow = true;
  tread.receiveShadow = true;
  spin.add(tread);

  // Rounded outer & inner tire shoulders
  const shoulderR = radius * 0.86;
  const tubeR = radius * 0.145;
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.TorusGeometry(shoulderR, tubeR, 12, 36), tireMat);
    shoulder.rotation.y = Math.PI / 2;
    shoulder.position.x = side * (width * 0.36);
    spin.add(shoulder);
  }

  // Deep concave alloy rim barrel
  const rimOuterR = radius * (isOffroad ? 0.56 : 0.7);
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.16,
    metalness: 0.94,
  });

  const rimLip = new THREE.Mesh(
    new THREE.TorusGeometry(rimOuterR, 0.022, 10, 32),
    rimMat
  );
  rimLip.rotation.y = Math.PI / 2;
  rimLip.position.x = width * 0.44;
  spin.add(rimLip);

  const rimBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR, rimOuterR * 0.96, width * 0.82, 28, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x1c1f25, roughness: 0.35, metalness: 0.85, side: THREE.DoubleSide })
  );
  rimBarrel.rotation.z = Math.PI / 2;
  spin.add(rimBarrel);

  // Metallic drilled brake rotor disc (sits slightly recessed inside the rim)
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x9fa6b2,
    roughness: 0.32,
    metalness: 0.9,
  });
  const rotor = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR * 0.76, rimOuterR * 0.76, 0.035, 28),
    rotorMat
  );
  rotor.rotation.z = Math.PI / 2;
  rotor.position.x = width * 0.12;
  spin.add(rotor);

  // 5 Y-split forged spokes (10 visual blades — looks genuinely sporty & realistic!)
  for (let i = 0; i < 5; i++) {
    const baseAngle = (i / 5) * Math.PI * 2;
    for (const spread of [-0.14, 0.14]) {
      const a = baseAngle + spread;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.032, 0.032, rimOuterR * 0.92),
        rimMat
      );
      spoke.position.set(
        width * 0.36,
        Math.cos(a) * rimOuterR * 0.46,
        Math.sin(a) * rimOuterR * 0.46
      );
      spoke.rotation.x = a;
      spin.add(spoke);
    }
  }

  // Center hub cap
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(rimOuterR * 0.22, rimOuterR * 0.24, 0.06, 20),
    rimMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.x = width * 0.38;
  spin.add(hub);

  // Painted Brembo-style brake caliper (fixed on pivot so it never rotates!)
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
    // Unmistakable angular stainless-steel triangular wedge!
    body.moveTo(-2.45, 0.38);
    body.lineTo(-2.42, 1.28);
    body.lineTo(-0.25, 1.72);
    body.lineTo(2.42, 0.96);
    body.lineTo(2.45, 0.42);
    body.lineTo(-2.45, 0.38);
    cabin.moveTo(-1.1, 0);
    cabin.lineTo(-0.25, 0.48);
    cabin.lineTo(1.25, 0.0);
    return { body, cabin, bodyHeight: 1.04, cabinY: 1.46, cabinZ: 0.15 };
  }

  if (style === 'porsche911') {
    // Iconic 911 sculpted low front hood, rounded frog-eye fenders, smooth fastback tail
    body.moveTo(-2.18, 0.22);
    body.quadraticCurveTo(-2.26, 0.56, -2.02, 0.78);
    body.quadraticCurveTo(-1.55, 0.88, -1.0, 0.9);
    body.lineTo(0.85, 0.88);
    body.quadraticCurveTo(1.55, 0.82, 2.08, 0.56);
    body.quadraticCurveTo(2.28, 0.44, 2.22, 0.2);
    body.lineTo(-2.18, 0.22);

    // Classic teardrop fastback greenhouse
    cabin.moveTo(-1.42, 0.0);
    cabin.quadraticCurveTo(-0.55, 0.54, 0.22, 0.46);
    cabin.quadraticCurveTo(0.75, 0.36, 1.15, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.55, cabinY: 1.0, cabinZ: -0.05 };
  }

  if (style === 'lamborghini') {
    // Razor-sharp Italian mid-engine stealth wedge
    body.moveTo(-2.32, 0.2);
    body.lineTo(-2.26, 0.74);
    body.lineTo(-1.25, 0.86);
    body.lineTo(0.45, 0.82);
    body.lineTo(1.82, 0.58);
    body.lineTo(2.38, 0.34);
    body.lineTo(2.32, 0.18);
    body.closePath();

    cabin.moveTo(-1.15, 0.0);
    cabin.lineTo(-0.22, 0.39);
    cabin.lineTo(0.48, 0.35);
    cabin.lineTo(1.32, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.51, cabinY: 0.9, cabinZ: 0.14 };
  }

  if (style === 'supercar') {
    // Flowing Ferrari / McLaren / Aston / Maserati mid-engine exotic
    body.moveTo(-2.24, 0.2);
    body.quadraticCurveTo(-2.3, 0.56, -2.08, 0.74);
    body.quadraticCurveTo(-1.3, 0.88, -0.4, 0.84);
    body.quadraticCurveTo(0.65, 0.86, 1.55, 0.68);
    body.quadraticCurveTo(2.26, 0.54, 2.3, 0.3);
    body.lineTo(2.24, 0.18);
    body.closePath();

    cabin.moveTo(-1.12, 0.0);
    cabin.quadraticCurveTo(-0.25, 0.48, 0.46, 0.42);
    cabin.quadraticCurveTo(0.92, 0.32, 1.24, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.53, cabinY: 0.92, cabinZ: 0.08 };
  }

  if (style === 'jdm') {
    // Sculpted GT-R / Supra / Civic Type R / RX-7 coupe
    body.moveTo(-2.18, 0.22);
    body.quadraticCurveTo(-2.22, 0.68, -2.06, 0.84);
    body.lineTo(-1.25, 0.9);
    body.lineTo(0.95, 0.9);
    body.quadraticCurveTo(1.75, 0.82, 2.18, 0.62);
    body.quadraticCurveTo(2.26, 0.44, 2.18, 0.22);
    body.closePath();

    cabin.moveTo(-1.35, 0.0);
    cabin.quadraticCurveTo(-0.85, 0.5, -0.48, 0.5);
    cabin.lineTo(0.32, 0.48);
    cabin.quadraticCurveTo(0.75, 0.34, 1.05, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.56, cabinY: 1.02, cabinZ: -0.14 };
  }

  if (style === 'mpv') {
    // Iconic HK Executive Alphard / Lexus LM / HiAce silhouette
    body.moveTo(-2.36, 0.24);
    body.lineTo(-2.34, 1.04);
    body.lineTo(1.42, 1.04);
    body.quadraticCurveTo(2.12, 0.96, 2.34, 0.72);
    body.lineTo(2.36, 0.3);
    body.closePath();

    cabin.moveTo(-2.26, 0.0);
    cabin.lineTo(-2.14, 0.78);
    cabin.lineTo(1.12, 0.78);
    cabin.quadraticCurveTo(1.52, 0.46, 1.78, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.66, cabinY: 1.38, cabinZ: -0.18 };
  }

  if (style === 'gclass') {
    // Iconic upright boxy Mercedes G-Class / Jeep Wrangler / Defender / Jimny
    body.moveTo(-2.08, 0.38);
    body.lineTo(-2.08, 1.08);
    body.lineTo(2.08, 1.06);
    body.lineTo(2.12, 0.46);
    body.lineTo(2.04, 0.36);
    body.closePath();

    cabin.moveTo(-2.0, 0.0);
    cabin.lineTo(-1.94, 0.76);
    cabin.lineTo(0.72, 0.76);
    cabin.lineTo(0.92, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.74, cabinY: 1.42, cabinZ: -0.4 };
  }

  if (style === 'suv') {
    // Sleek sculpted luxury SUV (Porsche Cayenne, Macan, Tesla Model Y, Urus, Cullinan, Bentayga)
    body.moveTo(-2.2, 0.32);
    body.quadraticCurveTo(-2.24, 0.84, -2.08, 1.04);
    body.lineTo(1.05, 1.06);
    body.quadraticCurveTo(1.88, 1.0, 2.18, 0.76);
    body.quadraticCurveTo(2.26, 0.52, 2.16, 0.32);
    body.closePath();

    cabin.moveTo(-1.92, 0.0);
    cabin.quadraticCurveTo(-1.45, 0.66, -1.0, 0.68);
    cabin.lineTo(0.45, 0.66);
    cabin.quadraticCurveTo(0.88, 0.42, 1.15, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.69, cabinY: 1.32, cabinZ: -0.24 };
  }

  if (style === 'rolls') {
    // Long stately Rolls-Royce / Bentley saloon with tall upright Pantheon nose
    body.moveTo(-2.48, 0.24);
    body.lineTo(-2.42, 0.9);
    body.lineTo(2.44, 0.96);
    body.lineTo(2.48, 0.28);
    body.closePath();

    cabin.moveTo(-1.72, 0.0);
    cabin.lineTo(-1.26, 0.56);
    cabin.lineTo(0.32, 0.56);
    cabin.lineTo(0.78, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.62, cabinY: 1.2, cabinZ: -0.34 };
  }

  if (style === 'taxi') {
    // Classic 3-box Hong Kong Crown Comfort Taxi
    body.moveTo(-2.18, 0.24);
    body.lineTo(-2.14, 0.84);
    body.lineTo(2.14, 0.84);
    body.lineTo(2.18, 0.26);
    body.closePath();

    cabin.moveTo(-1.38, 0.0);
    cabin.lineTo(-1.1, 0.58);
    cabin.lineTo(0.58, 0.58);
    cabin.lineTo(0.98, 0.0);
    cabin.closePath();
    return { body, cabin, bodyHeight: 0.58, cabinY: 1.12, cabinZ: -0.14 };
  }

  // Sleek modern fastback sedan / EV (Tesla Model 3, BMW M3, S-Class, BYD Seal, Taycan)
  body.moveTo(-2.26, 0.22);
  body.quadraticCurveTo(-2.3, 0.66, -2.14, 0.84);
  body.lineTo(-1.35, 0.9);
  body.lineTo(1.05, 0.9);
  body.quadraticCurveTo(1.88, 0.82, 2.24, 0.58);
  body.quadraticCurveTo(2.3, 0.38, 2.22, 0.22);
  body.closePath();

  cabin.moveTo(-1.55, 0.0);
  cabin.quadraticCurveTo(-0.88, 0.54, -0.35, 0.54);
  cabin.lineTo(0.42, 0.52);
  cabin.quadraticCurveTo(0.88, 0.34, 1.18, 0.0);
  cabin.closePath();
  return { body, cabin, bodyHeight: 0.57, cabinY: 1.08, cabinZ: -0.12 };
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

  // Materials
  const mainPaint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hexColor),
    metalness: isCybertruck ? 0.92 : 0.62,
    roughness: isCybertruck ? 0.24 : 0.16,
    clearcoat: isCybertruck ? 0.2 : 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 1.0,
  });
  paintMaterials.push(mainPaint);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d14,
    metalness: 0.2,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.86,
  });

  const trimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x131519,
    roughness: 0.52,
    metalness: 0.35,
  });

  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e24,
    roughness: 0.3,
    metalness: 0.55,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe9edf3,
    roughness: 0.08,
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
  const trackX = width * 0.475;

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

  // Ground contact AO shadow plane so the car sits heavily on the stage!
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

  // Build smooth Bezier main body & greenhouse
  const shapes = buildBodyShape(style);
  const bodyGeo = extrudeSmoothShape(
    shapes.body,
    width,
    isCybertruck ? 0.02 : 0.09,
    isCybertruck ? 0.03 : 0.13
  );
  const bodyMesh = new THREE.Mesh(bodyGeo, mainPaint);
  bodyMesh.position.y = shapes.bodyHeight;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // AE86 iconic Panda two-tone black lower body skirt!
  if (isAe86) {
    const pandaBand = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.03, 0.25, 4.32),
      trimDarkMat
    );
    pandaBand.position.set(0, 0.34, 0);
    root.add(pandaBand);
  }

  // Sculpted muscular wheel-arch fender flares & dark wheel-well cutouts (HUGE realism upgrade!)
  for (const side of [-1, 1]) {
    for (const z of [frontZ, rearZ]) {
      // Dark recessed wheel arch cavity
      const archWell = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius + 0.08, wheelRadius + 0.08, 0.34, 24, 1, false, 0, Math.PI),
        trimDarkMat
      );
      archWell.rotation.z = Math.PI / 2;
      archWell.rotation.x = Math.PI / 2;
      archWell.position.set(side * (trackX - 0.08), wheelRadius, z);
      root.add(archWell);

      // Sculpted outer fender arch flare lip
      const flareMat = isBoxyOffroad || isCybertruck ? trimDarkMat : mainPaint;
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius + 0.09, isBoxyOffroad ? 0.065 : 0.042, 10, 24, Math.PI),
        flareMat
      );
      flare.rotation.y = Math.PI / 2;
      flare.position.set(side * (width * 0.5 - 0.01), wheelRadius + 0.01, z);
      root.add(flare);
    }

    // Side rocker skirt / aerodynamic carbon sill
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.11, frontZ - rearZ - wheelRadius * 2.1),
      carbonMat
    );
    skirt.position.set(side * (width * 0.49), wheelRadius * 0.62, 0);
    root.add(skirt);

    // Side door character line + flush door handle
    const handle = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.035, 0.22),
      isRolls || isTaxi ? chromeMat : trimDarkMat
    );
    handle.position.set(side * (width * 0.505), shapes.bodyHeight + 0.24, -0.05);
    root.add(handle);
  }

  // Sculpted Greenhouse Cabin (Glass + Interior Seats + Roof Cap)
  const cabinWidth =
    style === 'mpv' ? width * 0.92 : style === 'gclass' ? width * 0.9 : width * 0.78;
  const cabinGeo = extrudeSmoothShape(
    shapes.cabin,
    cabinWidth,
    isCybertruck ? 0.015 : 0.04,
    isCybertruck ? 0.02 : 0.07
  );
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, shapes.cabinY, shapes.cabinZ);
  cabinMesh.castShadow = true;
  root.add(cabinMesh);

  // Subtle dark interior seats & dash silhouette visible inside windshield
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  for (const side of [-0.34, 0.34]) {
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.12), seatMat);
    seatBack.position.set(side, shapes.cabinY - 0.06, shapes.cabinZ - 0.18);
    seatBack.rotation.x = -0.18;
    root.add(seatBack);
  }

  // Painted Roof Panel (HK Taxi gets signature metallic silver-white roof!)
  const roofMat = isTaxi
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe6e9ef,
        metalness: 0.45,
        roughness: 0.18,
        clearcoat: 1.0,
      })
    : isTesla
      ? glassMat
      : mainPaint;

  if (!isCybertruck) {
    const roofLen =
      style === 'mpv'
        ? 2.85
        : style === 'gclass'
          ? 2.48
          : style === 'porsche911' || style === 'supercar' || style === 'lamborghini'
            ? 0.92
            : 1.48;
    const roofY =
      style === 'mpv'
        ? 1.77
        : style === 'gclass'
          ? 1.79
          : style === 'suv'
            ? 1.65
            : style === 'rolls'
              ? 1.48
              : style === 'taxi'
                ? 1.41
                : style === 'porsche911'
                  ? 1.24
                  : style === 'lamborghini'
                    ? 1.1
                    : style === 'supercar'
                      ? 1.14
                      : 1.33;
    const roofMesh = new THREE.Mesh(
      new THREE.BoxGeometry(cabinWidth * 0.86, 0.055, roofLen),
      roofMat
    );
    roofMesh.position.set(0, roofY, shapes.cabinZ - (style === 'mpv' ? 0.28 : 0.16));
    roofMesh.castShadow = true;
    root.add(roofMesh);

    // HK Taxi glowing TAXI roof sign + chrome bumpers + classic hood-fender mirrors
    if (isTaxi) {
      const signLamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.14, 0.15),
        new THREE.MeshStandardMaterial({
          color: 0xfff8dc,
          emissive: 0xffcf56,
          emissiveIntensity: 2.0,
        })
      );
      signLamp.position.set(0, roofY + 0.1, 0.12);
      root.add(signLamp);

      for (const z of [2.21, -2.2]) {
        const bumper = new THREE.Mesh(new THREE.BoxGeometry(width * 1.01, 0.12, 0.12), chromeMat);
        bumper.position.set(0, 0.32, z);
        root.add(bumper);
      }
      for (const side of [-1, 1]) {
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.14, 8), trimDarkMat);
        stalk.position.set(side * 0.78, 0.94, 1.44);
        root.add(stalk);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), chromeMat);
        cap.position.set(side * 0.8, 1.02, 1.44);
        root.add(cap);
      }
    } else {
      // Sculpted aerodynamic wing mirrors
      for (const side of [-1, 1]) {
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.085, 0.12), mainPaint);
        mirror.position.set(
          side * (width * 0.5 + 0.07),
          style === 'mpv' || style === 'gclass' || style === 'suv' ? 1.18 : 0.92,
          0.48
        );
        root.add(mirror);
      }
    }
  }

  // Underbody chassis + front splitter
  const frontNoseZ =
    style === 'rolls'
      ? 2.48
      : style === 'cybertruck'
        ? 2.44
        : style === 'lamborghini'
          ? 2.36
          : style === 'mpv'
            ? 2.35
            : style === 'gclass'
              ? 2.12
              : 2.24;
  const rearTailZ =
    style === 'rolls'
      ? -2.48
      : style === 'cybertruck'
        ? -2.44
        : style === 'lamborghini'
          ? -2.32
          : style === 'mpv'
            ? -2.35
            : style === 'gclass'
              ? -2.09
              : -2.22;

  const frontSplitter = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.94, 0.07, 0.24),
    carbonMat
  );
  frontSplitter.position.set(0, wheelRadius * 0.52, frontNoseZ - 0.02);
  root.add(frontSplitter);

  // =========================================================================
  // SIGNATURE BRAND / MODEL IDENTIFIABLE FACE (GRILLE & HEADLIGHTS)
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
    // Full-width razor white LED front lightbar & red rear lightbar
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.06, 0.08), headlightMat);
    fBar.position.set(0, 0.94, frontNoseZ + 0.02);
    root.add(fBar);
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.96, 0.07, 0.08), taillightMat);
    rBar.position.set(0, 1.22, rearTailZ - 0.02);
    root.add(rBar);
  } else if (isPorsche911) {
    // Unmistakable Porsche twin oval protruding frog-eye headlights in chrome rings!
    for (const side of [-1, 1]) {
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 16), mainPaint);
      pod.scale.set(0.95, 0.72, 1.55);
      pod.position.set(side * 0.66, hlY + 0.05, frontNoseZ - 0.34);
      root.add(pod);

      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 20), headlightMat);
      lens.rotation.x = Math.PI / 2 - 0.42;
      lens.position.set(side * 0.66, hlY + 0.06, frontNoseZ - 0.15);
      root.add(lens);

      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.016, 10, 24), chromeMat);
      bezel.rotation.x = -0.42;
      bezel.position.set(side * 0.66, hlY + 0.06, frontNoseZ - 0.14);
      root.add(bezel);
    }
    // Lower GT3 front radiator intake ducts
    const intake = new THREE.Mesh(new THREE.BoxGeometry(width * 0.76, 0.18, 0.09), trimDarkMat);
    intake.position.set(0, 0.38, frontNoseZ + 0.02);
    root.add(intake);
  } else if (isRolls) {
    // Tall chrome Pantheon Temple Grille + miniature Spirit of Ecstasy hood ornament!
    const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.64, 0.1), chromeMat);
    grilleFrame.position.set(0, 0.66, frontNoseZ + 0.03);
    root.add(grilleFrame);
    for (let i = -4; i <= 4; i++) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.12), trimDarkMat);
      vane.position.set(i * 0.085, 0.66, frontNoseZ + 0.04);
      root.add(vane);
    }
    // Spirit of Ecstasy figurine
    const ornament = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), chromeMat);
    ornament.position.set(0, 1.06, frontNoseZ - 0.04);
    root.add(ornament);
    // Rectangular laser headlights
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.1), headlightMat);
      hl.position.set(side * 0.68, hlY, frontNoseZ + 0.02);
      root.add(hl);
    }
  } else if (isJeep) {
    // Iconic Jeep 7-Slot Vertical Grille + Round Headlights!
    const grillePanel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.44, 0.1), trimDarkMat);
    grillePanel.position.set(0, 0.9, frontNoseZ + 0.03);
    root.add(grillePanel);
    for (let i = -3; i <= 3; i++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.12), mainPaint);
      slot.position.set(i * 0.125, 0.9, frontNoseZ + 0.04);
      root.add(slot);
    }
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 20), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(side * 0.64, 0.92, frontNoseZ + 0.04);
      root.add(hl);
    }
  } else if (isGClass) {
    // Iconic Mercedes G-Class Round Headlights + Hood-Top Turn Signals + 3-Bar Grille!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.09), trimDarkMat);
    grille.position.set(0, 0.92, frontNoseZ + 0.03);
    root.add(grille);
    for (const yOff of [-0.08, 0, 0.08]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.026, 0.11), chromeMat);
      bar.position.set(0, 0.92 + yOff, frontNoseZ + 0.04);
      root.add(bar);
    }
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 10, 24), chromeMat);
    starRing.position.set(0, 0.92, frontNoseZ + 0.09);
    root.add(starRing);
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 20), headlightMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(side * 0.68, 0.92, frontNoseZ + 0.04);
      root.add(hl);
      // Iconic hood-top amber indicator pods!
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.16), drlAmberMat);
      pod.position.set(side * 0.78, 1.15, frontNoseZ - 0.32);
      root.add(pod);
    }
  } else if (isBmw) {
    // Iconic BMW Twin Kidney Grille ("大鼻孔") + Twin LED Angel-Eye Headlights!
    for (const side of [-1, 1]) {
      const kidney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.09), trimDarkMat);
      kidney.position.set(side * 0.18, 0.56, frontNoseZ + 0.04);
      root.add(kidney);
      const kidneyTrim = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.37, 0.07), chromeMat);
      kidneyTrim.position.set(side * 0.18, 0.56, frontNoseZ + 0.03);
      root.add(kidneyTrim);

      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.1), headlightMat);
      hl.position.set(side * 0.64, hlY + 0.04, frontNoseZ + 0.02);
      root.add(hl);
    }
  } else if (isBentley) {
    // Giant chrome mesh matrix grille + iconic quad round crystal headlights!
    const matrix = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 0.09), chromeMat);
    matrix.position.set(0, 0.58, frontNoseZ + 0.03);
    root.add(matrix);
    for (const side of [-1, 1]) {
      const outerHl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 20), headlightMat);
      outerHl.rotation.x = Math.PI / 2;
      outerHl.position.set(side * 0.72, hlY + 0.05, frontNoseZ + 0.02);
      root.add(outerHl);
      const innerHl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 20), headlightMat);
      innerHl.rotation.x = Math.PI / 2;
      innerHl.position.set(side * 0.54, hlY + 0.04, frontNoseZ + 0.03);
      root.add(innerHl);
    }
  } else if (style === 'mpv') {
    // Dramatic HK Executive Chrome Waterfall Grille (Alphard / Lexus LM)
    const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.64, 0.09), trimDarkMat);
    grilleBg.position.set(0, 0.68, frontNoseZ + 0.02);
    root.add(grilleBg);
    for (let i = -4; i <= 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.58, 0.11), chromeMat);
      bar.position.set(i * 0.125, 0.68, frontNoseZ + 0.04);
      root.add(bar);
    }
    for (const side of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.1), headlightMat);
      hl.position.set(side * 0.66, hlY, frontNoseZ + 0.02);
      root.add(hl);
    }
  } else if (isLambo) {
    // Angular Lamborghini Y-shaped LED DRLs + stealth intake vents
    const intake = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.17, 0.1), trimDarkMat);
    intake.position.set(0, 0.34, frontNoseZ + 0.01);
    root.add(intake);
    for (const side of [-1, 1]) {
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.1), headlightMat);
      blade1.position.set(side * 0.64, hlY + 0.04, frontNoseZ - 0.05);
      blade1.rotation.z = side * -0.28;
      root.add(blade1);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.1), headlightMat);
      blade2.position.set(side * 0.72, hlY - 0.02, frontNoseZ - 0.04);
      blade2.rotation.z = side * 0.35;
      root.add(blade2);
    }
  } else {
    // Clean sculpted modern front grille (skip grille for smooth EV Tesla!) + swept LED headlights
    if (!isTesla) {
      const grille = new THREE.Mesh(
        new THREE.BoxGeometry(isAudi ? width * 0.56 : width * 0.58, isAudi ? 0.3 : 0.2, 0.09),
        trimDarkMat
      );
      grille.position.set(0, hlY - 0.15, frontNoseZ + 0.02);
      root.add(grille);
    }
    for (const side of [-1, 1]) {
      const hlGeo =
        isBoxyOffroad || isJimny
          ? new THREE.CylinderGeometry(0.11, 0.11, 0.1, 20)
          : new THREE.BoxGeometry(0.42, 0.085, 0.11);
      if (isBoxyOffroad || isJimny) hlGeo.rotateX(Math.PI / 2);
      const hl = new THREE.Mesh(hlGeo, headlightMat);
      hl.position.set(side * (width * 0.33), hlY, frontNoseZ + 0.01);
      root.add(hl);
    }
  }

  // =========================================================================
  // REAR SIGNATURE DETAILS (TAILLIGHTS, WING, DIFFUSER, EXHAUST, SPARE TIRE)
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
      // Iconic Quad Round Afterburner Taillights ("四圓尾燈")!
      for (const x of [-0.68, -0.44, 0.44, 0.68]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.026, 10, 20), taillightMat);
        ring.position.set(x, tlY, rearTailZ - 0.03);
        root.add(ring);
      }
    } else if (style === 'porsche911' || style === 'supercar' || style === 'sedan' || style === 'mpv' || style === 'suv') {
      // Modern sculpted full-width LED lightbar
      const tl = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.84, 0.068, 0.09),
        taillightMat
      );
      tl.position.set(0, tlY, rearTailZ - 0.03);
      root.add(tl);
    } else {
      for (const side of [-1, 1]) {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.09), taillightMat);
        tl.position.set(side * (width * 0.33), tlY, rearTailZ - 0.03);
        root.add(tl);
      }
    }
  }

  // Rear GT Wing for Porsche GT3, Supercars & JDM Legends
  if (style === 'porsche911' || style === 'lamborghini' || style === 'supercar' || style === 'jdm') {
    const wingY = style === 'jdm' ? 1.18 : 1.04;
    const wingZ = rearTailZ + 0.18;
    const wingBlade = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.9, 0.042, 0.26),
      style === 'jdm' ? mainPaint : carbonMat
    );
    wingBlade.position.set(0, wingY, wingZ);
    wingBlade.rotation.x = 0.12;
    wingBlade.castShadow = true;
    root.add(wingBlade);

    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.26, 0.14), trimDarkMat);
      strut.position.set(side * 0.48, wingY - 0.13, wingZ + 0.04);
      root.add(strut);
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.3), carbonMat);
      endplate.position.set(side * (width * 0.45), wingY, wingZ);
      root.add(endplate);
    }
  }

  // Rear Tailgate Spare Tire for boxy off-roaders (G-Class, Jeep Wrangler, Defender, Jimny)
  if (isBoxyOffroad) {
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.24, 24), trimDarkMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.04, rearTailZ - 0.13);
    spare.castShadow = true;
    root.add(spare);
    const spareCover = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.26, 24), mainPaint);
    spareCover.rotation.x = Math.PI / 2;
    spareCover.position.set(0, 1.04, rearTailZ - 0.13);
    root.add(spareCover);
  }

  // Rear Diffuser + Exhaust Pipes (skip tailpipes on EVs!)
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(width * 0.8, 0.14, 0.14), carbonMat);
  diffuser.position.set(0, wheelRadius * 0.72, rearTailZ + 0.02);
  root.add(diffuser);

  if (!isTesla && !key.includes('byd') && !key.includes('spectre')) {
    const pipes =
      style === 'porsche911'
        ? [-0.14, 0.14] // Center twin GT3 pipes!
        : style === 'supercar' || style === 'lamborghini' || isBmw
          ? [-0.48, -0.34, 0.34, 0.48]
          : [-0.46, 0.46];
    for (const x of pipes) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 14), chromeMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(x, wheelRadius * 0.72, rearTailZ - 0.05);
      root.add(pipe);
    }
  }

  // Authentic Hong Kong Plates (White front, Yellow rear)
  const frontPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.1, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.3 })
  );
  frontPlate.position.set(0, 0.38, frontNoseZ + 0.08);
  root.add(frontPlate);

  const rearPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.1, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xf2c229, roughness: 0.3 })
  );
  rearPlate.position.set(0, 0.52, rearTailZ - 0.06);
  root.add(rearPlate);

  // 4 Realistic Forged Alloy Wheels + Drilled Rotors + Calipers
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
    // Flip left-side wheel so rim face always points outward!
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

  // Subtle Forward Headlight SpotLights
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
