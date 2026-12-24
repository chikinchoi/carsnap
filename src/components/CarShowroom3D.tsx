import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Compass, Pause, Play, RotateCcw, Sun, Moon, CircleDot } from 'lucide-react';
import type { CarBodyType, PaintSwatch } from '../types';

export type ShowroomMode = 'turntable' | 'turning-circle';

interface CarShowroom3DProps {
  bodyType: CarBodyType;
  color: string;
  carName: string;
  cantoneseName: string;
  turningRadiusM: number;
  swatches?: PaintSwatch[];
  onColorChange?: (hex: string) => void;
  compact?: boolean;
}

interface BuiltCar {
  root: THREE.Group;
  paintMaterials: THREE.MeshPhysicalMaterial[];
  frontWheelPivots: THREE.Group[];
  wheelSpinGroups: THREE.Group[];
  headlightMeshes: THREE.Mesh[];
  taillightMeshes: THREE.Mesh[];
  headlightSpotLeft: THREE.SpotLight;
  headlightSpotRight: THREE.SpotLight;
}

function createExtrudedProfile(
  points: Array<[number, number]>,
  width: number,
  bevelSize = 0.06,
  bevelThickness = 0.08
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevelThickness * 2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize,
    bevelThickness,
  });
  geom.center();
  // Rotate so X is left-right, Y is up, Z is front-back (+Z = front)
  geom.rotateY(Math.PI / 2);
  return geom;
}

function createWheelAssembly(
  radius: number,
  width: number,
  rimColor: number,
  caliperColor: number
): { pivot: THREE.Group; spin: THREE.Group } {
  const pivot = new THREE.Group();
  const spin = new THREE.Group();
  pivot.add(spin);

  // Tire
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 32);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16171a,
    roughness: 0.82,
    metalness: 0.05,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  spin.add(tire);

  // Alloy rim barrel
  const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.015, 24);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.24,
    metalness: 0.88,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  spin.add(rim);

  // Inner dark hub
  const hubGeo = new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 20);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x1e2026,
    roughness: 0.5,
    metalness: 0.6,
  });
  spin.add(new THREE.Mesh(hubGeo, hubMat));

  // 5 twin spokes
  const spokeMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.18,
    metalness: 0.92,
  });
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spokeGeo = new THREE.BoxGeometry(width + 0.032, radius * 0.095, radius * 0.62);
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.x = angle;
    spoke.position.y = Math.cos(angle) * radius * 0.31;
    spoke.position.z = Math.sin(angle) * radius * 0.31;
    spin.add(spoke);
  }

  // Center cap
  const capGeo = new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width + 0.04, 16);
  capGeo.rotateZ(Math.PI / 2);
  const cap = new THREE.Mesh(capGeo, spokeMat);
  spin.add(cap);

  // Brake caliper (fixed inside pivot so it doesn't spin!)
  const caliperGeo = new THREE.BoxGeometry(width * 0.45, radius * 0.32, radius * 0.22);
  const caliperMat = new THREE.MeshStandardMaterial({
    color: caliperColor,
    roughness: 0.3,
    metalness: 0.4,
  });
  const caliper = new THREE.Mesh(caliperGeo, caliperMat);
  caliper.position.set(0, radius * 0.22, -radius * 0.35);
  pivot.add(caliper);

  return { pivot, spin };
}

function buildProceduralCar(bodyType: CarBodyType, hexColor: string): BuiltCar {
  const root = new THREE.Group();
  const paintMaterials: THREE.MeshPhysicalMaterial[] = [];
  const frontWheelPivots: THREE.Group[] = [];
  const wheelSpinGroups: THREE.Group[] = [];
  const headlightMeshes: THREE.Mesh[] = [];
  const taillightMeshes: THREE.Mesh[] = [];

  const mainPaint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(hexColor),
    metalness: 0.52,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    reflectivity: 1.0,
  });
  paintMaterials.push(mainPaint);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1018,
    metalness: 0.15,
    roughness: 0.06,
    transmission: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const trimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x15171b,
    roughness: 0.55,
    metalness: 0.35,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe3e7ee,
    roughness: 0.12,
    metalness: 0.96,
  });

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: 0xfff3d4,
    emissiveIntensity: 2.2,
    roughness: 0.1,
  });

  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e1e,
    emissive: 0xe81111,
    emissiveIntensity: 2.1,
    roughness: 0.15,
  });

  // Archetype geometry specs
  interface CarSpec {
    bodyPoints: Array<[number, number]>;
    cabinPoints: Array<[number, number]>;
    width: number;
    cabinWidth: number;
    cabinY: number;
    cabinZ: number;
    bodyY: number;
    wheelRadius: number;
    wheelWidth: number;
    frontZ: number;
    rearZ: number;
    trackX: number;
    rimColor: number;
    caliperColor: number;
    hasWing?: boolean;
    wingY?: number;
    wingZ?: number;
    hasChromeGrille?: boolean;
    hasSpareTire?: boolean;
    isTaxi?: boolean;
    headlightY: number;
    headlightZ: number;
    taillightY: number;
    taillightZ: number;
  }

  const specs: Record<CarBodyType, CarSpec> = {
    supercar: {
      bodyPoints: [
        [-2.25, 0.22],
        [-2.15, 0.64],
        [-1.35, 0.82],
        [0.45, 0.84],
        [1.55, 0.68],
        [2.28, 0.44],
        [2.24, 0.18],
        [-2.2, 0.18],
      ],
      cabinPoints: [
        [-1.15, 0.0],
        [-0.35, 0.43],
        [0.52, 0.4],
        [1.18, 0.0],
      ],
      width: 1.98,
      cabinWidth: 1.46,
      cabinY: 0.92,
      cabinZ: 0.08,
      bodyY: 0.56,
      wheelRadius: 0.37,
      wheelWidth: 0.3,
      frontZ: 1.38,
      rearZ: -1.36,
      trackX: 0.92,
      rimColor: 0xd0d4dc,
      caliperColor: 0xd93829,
      hasWing: true,
      wingY: 1.06,
      wingZ: -2.02,
      headlightY: 0.62,
      headlightZ: 2.15,
      taillightY: 0.72,
      taillightZ: -2.23,
    },
    jdm: {
      bodyPoints: [
        [-2.18, 0.24],
        [-2.12, 0.78],
        [-1.25, 0.88],
        [0.85, 0.88],
        [1.95, 0.72],
        [2.22, 0.48],
        [2.18, 0.22],
        [-2.12, 0.22],
      ],
      cabinPoints: [
        [-1.25, 0.0],
        [-0.78, 0.48],
        [0.42, 0.48],
        [1.05, 0.0],
      ],
      width: 1.88,
      cabinWidth: 1.5,
      cabinY: 1.04,
      cabinZ: -0.14,
      bodyY: 0.62,
      wheelRadius: 0.36,
      wheelWidth: 0.28,
      frontZ: 1.36,
      rearZ: -1.34,
      trackX: 0.88,
      rimColor: 0xb6955b, // classic bronze JDM forged rims!
      caliperColor: 0xe6a100,
      hasWing: true,
      wingY: 1.2,
      wingZ: -1.96,
      headlightY: 0.68,
      headlightZ: 2.14,
      taillightY: 0.76,
      taillightZ: -2.16,
    },
    mpv: {
      bodyPoints: [
        [-2.35, 0.26],
        [-2.32, 1.04],
        [1.45, 1.04],
        [2.18, 0.92],
        [2.34, 0.48],
        [2.28, 0.24],
        [-2.28, 0.24],
      ],
      cabinPoints: [
        [-2.24, 0.0],
        [-2.12, 0.78],
        [1.18, 0.78],
        [1.76, 0.0],
      ],
      width: 1.9,
      cabinWidth: 1.78,
      cabinY: 1.4,
      cabinZ: -0.16,
      bodyY: 0.74,
      wheelRadius: 0.38,
      wheelWidth: 0.26,
      frontZ: 1.48,
      rearZ: -1.46,
      trackX: 0.88,
      rimColor: 0xd8dce4,
      caliperColor: 0x4b5563,
      hasChromeGrille: true,
      headlightY: 0.92,
      headlightZ: 2.28,
      taillightY: 1.04,
      taillightZ: -2.33,
    },
    suv: {
      bodyPoints: [
        [-2.12, 0.38],
        [-2.12, 1.06],
        [1.15, 1.08],
        [2.08, 1.02],
        [2.15, 0.56],
        [2.08, 0.36],
        [-2.06, 0.36],
      ],
      cabinPoints: [
        [-2.04, 0.0],
        [-1.96, 0.72],
        [0.82, 0.72],
        [1.06, 0.0],
      ],
      width: 1.94,
      cabinWidth: 1.76,
      cabinY: 1.42,
      cabinZ: -0.35,
      bodyY: 0.78,
      wheelRadius: 0.44,
      wheelWidth: 0.31,
      frontZ: 1.38,
      rearZ: -1.36,
      trackX: 0.91,
      rimColor: 0x2a2d34,
      caliperColor: 0xd93829,
      hasSpareTire: true,
      headlightY: 0.98,
      headlightZ: 2.13,
      taillightY: 0.96,
      taillightZ: -2.12,
    },
    taxi: {
      bodyPoints: [
        [-2.18, 0.25],
        [-2.14, 0.84],
        [-1.35, 0.88],
        [1.25, 0.88],
        [2.14, 0.8],
        [2.18, 0.44],
        [2.14, 0.24],
        [-2.12, 0.24],
      ],
      cabinPoints: [
        [-1.36, 0.0],
        [-1.08, 0.56],
        [0.64, 0.56],
        [1.04, 0.0],
      ],
      width: 1.78,
      cabinWidth: 1.54,
      cabinY: 1.12,
      cabinZ: -0.1,
      bodyY: 0.62,
      wheelRadius: 0.35,
      wheelWidth: 0.24,
      frontZ: 1.36,
      rearZ: -1.32,
      trackX: 0.84,
      rimColor: 0xd8dce3,
      caliperColor: 0x6b7280,
      isTaxi: true,
      headlightY: 0.72,
      headlightZ: 2.16,
      taillightY: 0.74,
      taillightZ: -2.15,
    },
    sedan: {
      bodyPoints: [
        [-2.24, 0.24],
        [-2.18, 0.8],
        [-1.38, 0.9],
        [1.05, 0.9],
        [2.1, 0.74],
        [2.26, 0.46],
        [2.22, 0.22],
        [-2.18, 0.22],
      ],
      cabinPoints: [
        [-1.46, 0.0],
        [-0.86, 0.52],
        [0.48, 0.52],
        [1.12, 0.0],
      ],
      width: 1.9,
      cabinWidth: 1.56,
      cabinY: 1.09,
      cabinZ: -0.1,
      bodyY: 0.63,
      wheelRadius: 0.36,
      wheelWidth: 0.26,
      frontZ: 1.44,
      rearZ: -1.42,
      trackX: 0.89,
      rimColor: 0xd0d4dc,
      caliperColor: 0x3b82f6,
      headlightY: 0.7,
      headlightZ: 2.21,
      taillightY: 0.78,
      taillightZ: -2.21,
    },
  };

  const spec = specs[bodyType];

  // Main body hull
  const bodyGeo = createExtrudedProfile(spec.bodyPoints, spec.width, 0.06, 0.08);
  const bodyMesh = new THREE.Mesh(bodyGeo, mainPaint);
  bodyMesh.position.y = spec.bodyY;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  // Underbody chassis plate
  const chassisGeo = new THREE.BoxGeometry(spec.width * 0.9, 0.12, (spec.frontZ - spec.rearZ) + 1.3);
  const chassis = new THREE.Mesh(chassisGeo, trimDarkMat);
  chassis.position.y = spec.wheelRadius * 0.72;
  root.add(chassis);

  // Cabin glass greenhouse
  const cabinGeo = createExtrudedProfile(spec.cabinPoints, spec.cabinWidth, 0.04, 0.06);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.position.set(0, spec.cabinY, spec.cabinZ);
  cabinMesh.castShadow = true;
  root.add(cabinMesh);

  // Roof cap (for HK Taxi: signature metallic silver-white roof!)
  const roofMat = spec.isTaxi
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe3e6ec,
        metalness: 0.45,
        roughness: 0.2,
        clearcoat: 1.0,
      })
    : mainPaint;

  const roofLength =
    bodyType === 'mpv' ? 3.05 : bodyType === 'suv' ? 2.55 : bodyType === 'supercar' ? 0.95 : 1.5;
  const roofGeo = new THREE.BoxGeometry(spec.cabinWidth * 0.88, 0.065, roofLength);
  const roofMesh = new THREE.Mesh(roofGeo, roofMat);
  const roofTopY =
    bodyType === 'mpv'
      ? 1.79
      : bodyType === 'suv'
        ? 1.78
        : bodyType === 'supercar'
          ? 1.15
          : bodyType === 'taxi'
            ? 1.4
            : 1.35;
  roofMesh.position.set(0, roofTopY, spec.cabinZ - (bodyType === 'mpv' ? 0.25 : 0.14));
  roofMesh.castShadow = true;
  root.add(roofMesh);

  // HK Taxi iconic glowing TAXI roof sign + classic chrome bumpers + fender mirrors
  if (spec.isTaxi) {
    const signBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.18), trimDarkMat);
    signBase.position.set(0, roofTopY + 0.05, 0.1);
    root.add(signBase);

    const signLampMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e1,
      emissive: 0xffd166,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const signLamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.14), signLampMat);
    signLamp.position.set(0, roofTopY + 0.13, 0.1);
    root.add(signLamp);

    // Classic HK taxi silver bumpers
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.98, 0.12, 0.12), chromeMat);
    frontBumper.position.set(0, 0.34, 2.22);
    root.add(frontBumper);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.98, 0.12, 0.12), chromeMat);
    rearBumper.position.set(0, 0.34, -2.21);
    root.add(rearBumper);

    // Classic fender-mounted mirrors on front hood!
    for (const side of [-1, 1]) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.14, 8), trimDarkMat);
      stalk.position.set(side * 0.78, 0.96, 1.42);
      root.add(stalk);
      const mirrorHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), chromeMat);
      mirrorHead.position.set(side * 0.8, 1.03, 1.42);
      root.add(mirrorHead);
    }
  } else {
    // Modern door-mounted wing mirrors
    for (const side of [-1, 1]) {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.11), mainPaint);
      mirror.position.set(
        side * (spec.width * 0.5 + 0.06),
        bodyType === 'mpv' || bodyType === 'suv' ? 1.18 : 0.95,
        0.52
      );
      root.add(mirror);
    }
  }

  // Dramatic chrome waterfall front grille for HK Executive MPV (Alphard / Lexus LM)
  if (spec.hasChromeGrille) {
    const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.62, 0.08), trimDarkMat);
    grilleBg.position.set(0, 0.68, 2.31);
    root.add(grilleBg);

    for (let i = -4; i <= 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, 0.095), chromeMat);
      bar.position.set(i * 0.12, 0.68, 2.32);
      root.add(bar);
    }
  } else {
    // Standard dark intake grille
    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.58, 0.2, 0.06),
      trimDarkMat
    );
    grille.position.set(0, spec.headlightY - 0.16, spec.headlightZ + 0.04);
    root.add(grille);
  }

  // Rear GT Wing for Supercars & JDM Legends
  if (spec.hasWing && spec.wingY && spec.wingZ) {
    const wingBlade = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.92, 0.045, 0.28),
      bodyType === 'supercar' ? trimDarkMat : mainPaint
    );
    wingBlade.position.set(0, spec.wingY, spec.wingZ);
    wingBlade.rotation.x = 0.12;
    wingBlade.castShadow = true;
    root.add(wingBlade);

    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.16), trimDarkMat);
      strut.position.set(side * 0.52, spec.wingY - 0.14, spec.wingZ + 0.04);
      root.add(strut);

      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.34), trimDarkMat);
      endplate.position.set(side * (spec.width * 0.46), spec.wingY, spec.wingZ);
      root.add(endplate);
    }
  }

  // Tailgate spare wheel cover for SUVs (G-Class / Defender / Jimny)
  if (spec.hasSpareTire) {
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.24, 24), trimDarkMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, 1.08, -2.23);
    spare.castShadow = true;
    root.add(spare);

    const spareCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 24), mainPaint);
    spareCap.rotation.x = Math.PI / 2;
    spareCap.position.set(0, 1.08, -2.23);
    root.add(spareCap);
  }

  // Headlights
  for (const side of [-1, 1]) {
    const hlGeo =
      bodyType === 'suv'
        ? new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20)
        : new THREE.BoxGeometry(0.38, 0.1, 0.08);
    if (bodyType === 'suv') hlGeo.rotateX(Math.PI / 2);
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(side * (spec.width * 0.34), spec.headlightY, spec.headlightZ);
    root.add(hl);
    headlightMeshes.push(hl);
  }

  // Taillights (full-width blade for supercar/sedan/mpv, twin blocks for jdm/suv/taxi)
  if (bodyType === 'supercar' || bodyType === 'sedan' || bodyType === 'mpv') {
    const tl = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width * 0.82, 0.075, 0.06),
      taillightMat
    );
    tl.position.set(0, spec.taillightY, spec.taillightZ);
    root.add(tl);
    taillightMeshes.push(tl);
  } else {
    for (const side of [-1, 1]) {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.06), taillightMat);
      tl.position.set(side * (spec.width * 0.34), spec.taillightY, spec.taillightZ);
      root.add(tl);
      taillightMeshes.push(tl);
    }
  }

  // Rear diffuser + twin/quad exhausts
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(spec.width * 0.78, 0.14, 0.12), trimDarkMat);
  diffuser.position.set(0, 0.32, spec.taillightZ + 0.04);
  root.add(diffuser);

  const exhaustPositions =
    bodyType === 'supercar' ? [-0.46, -0.32, 0.32, 0.46] : [-0.46, 0.46];
  for (const x of exhaustPositions) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(x, 0.31, spec.taillightZ - 0.03);
    root.add(pipe);
  }

  // Hong Kong License Plate (Front white, Rear yellow — authentic HK style!)
  const frontPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.11, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.3 })
  );
  frontPlate.position.set(0, 0.42, spec.headlightZ + 0.08);
  root.add(frontPlate);

  const rearPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.11, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf2c229, roughness: 0.3 }) // Authentic HK yellow rear plate!
  );
  rearPlate.position.set(0, 0.54, spec.taillightZ - 0.03);
  root.add(rearPlate);

  // Wheels (4 corners)
  const wheelPositions: Array<{ x: number; z: number; isFront: boolean }> = [
    { x: -spec.trackX, z: spec.frontZ, isFront: true },
    { x: spec.trackX, z: spec.frontZ, isFront: true },
    { x: -spec.trackX, z: spec.rearZ, isFront: false },
    { x: spec.trackX, z: spec.rearZ, isFront: false },
  ];

  for (const pos of wheelPositions) {
    const { pivot, spin } = createWheelAssembly(
      spec.wheelRadius,
      spec.wheelWidth,
      spec.rimColor,
      spec.caliperColor
    );
    pivot.position.set(pos.x, spec.wheelRadius, pos.z);
    root.add(pivot);
    wheelSpinGroups.push(spin);
    if (pos.isFront) {
      frontWheelPivots.push(pivot);
    }
  }

  // Real Headlight SpotLights projecting forward onto the turning circle
  const headlightSpotLeft = new THREE.SpotLight(0xfff4d6, 0, 14, Math.PI / 5, 0.55, 1.4);
  headlightSpotLeft.position.set(-0.55, spec.headlightY, spec.headlightZ + 0.1);
  const targetLeft = new THREE.Object3D();
  targetLeft.position.set(-0.7, 0.0, spec.headlightZ + 6.5);
  root.add(targetLeft);
  headlightSpotLeft.target = targetLeft;
  root.add(headlightSpotLeft);

  const headlightSpotRight = new THREE.SpotLight(0xfff4d6, 0, 14, Math.PI / 5, 0.55, 1.4);
  headlightSpotRight.position.set(0.55, spec.headlightY, spec.headlightZ + 0.1);
  const targetRight = new THREE.Object3D();
  targetRight.position.set(0.7, 0.0, spec.headlightZ + 6.5);
  root.add(targetRight);
  headlightSpotRight.target = targetRight;
  root.add(headlightSpotRight);

  return {
    root,
    paintMaterials,
    frontWheelPivots,
    wheelSpinGroups,
    headlightMeshes,
    taillightMeshes,
    headlightSpotLeft,
    headlightSpotRight,
  };
}

export function CarShowroom3D({
  bodyType,
  color,
  carName,
  cantoneseName,
  turningRadiusM,
  swatches,
  onColorChange,
  compact = false,
}: CarShowroom3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<ShowroomMode>('turntable');
  const [isPlaying, setIsPlaying] = useState(true);
  const [nightMood, setNightMood] = useState(true);
  const [activeColor, setActiveColor] = useState(color);

  // Sync activeColor when selected car changes
  useEffect(() => {
    setActiveColor(color);
  }, [color]);

  // Refs for live animation loop updates without rebuilding WebGL context
  const modeRef = useRef<ShowroomMode>(mode);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const nightMoodRef = useRef<boolean>(nightMood);
  const turningRadiusRef = useRef<number>(turningRadiusM);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const builtCarRef = useRef<BuiltCar | null>(null);

  modeRef.current = mode;
  isPlayingRef.current = isPlaying;
  nightMoodRef.current = nightMood;
  turningRadiusRef.current = turningRadiusM;

  // Live paint color update
  useEffect(() => {
    const car = builtCarRef.current;
    if (!car) return;
    const nextColor = new THREE.Color(activeColor);
    for (const mat of car.paintMaterials) {
      mat.color.copy(nextColor);
    }
  }, [activeColor]);

  // Build & run Three.js scene (rebuilds car mesh cleanly when bodyType changes)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(nightMoodRef.current ? 0x101215 : 0xe8e4dc);
    scene.fog = new THREE.FogExp2(nightMoodRef.current ? 0x101215 : 0xe8e4dc, 0.022);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(5.4, 2.7, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 3.2;
    controls.maxDistance = 24;
    controls.target.set(0, 0.7, 0);
    controlsRef.current = controls;

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.1);
    keyLight.position.set(8, 12, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 40;
    const d = 12;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd93829, 0.9);
    rimLight.position.set(-9, 5, -8);
    scene.add(rimLight);

    // Showroom Floor
    const floorGeo = new THREE.CircleGeometry(36, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x14161a,
      roughness: 0.42,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    scene.add(floor);

    // 1. Turntable Pedestal Group
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const discGeo = new THREE.CylinderGeometry(3.25, 3.4, 0.14, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x1d2026,
      roughness: 0.28,
      metalness: 0.65,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = 0.07;
    disc.receiveShadow = true;
    turntableGroup.add(disc);

    // Outer subtle vermilion accent ring on turntable
    const ringGeo = new THREE.RingGeometry(3.24, 3.31, 80);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd93829,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.145;
    turntableGroup.add(ringMesh);

    // Degree tick marks around the turntable perimeter
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x9aa0aa, transparent: true, opacity: 0.45 });
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const isMajor = i % 9 === 0;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(isMajor ? 0.04 : 0.018, 0.005, isMajor ? 0.26 : 0.13),
        tickMat
      );
      tick.position.set(Math.sin(a) * 3.05, 0.146, Math.cos(a) * 3.05);
      tick.rotation.y = a;
      turntableGroup.add(tick);
    }

    // Overhead studio softbox ring
    const overheadRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.9, 0.045, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xfff8ee })
    );
    overheadRing.rotation.x = Math.PI / 2;
    overheadRing.position.y = 4.6;
    turntableGroup.add(overheadRing);

    // 2. Turning Circle Skidpad Group (shown in 'turning-circle' mode)
    const trackGroup = new THREE.Group();
    trackGroup.visible = false;
    scene.add(trackGroup);

    const buildTrackRings = (radiusM: number) => {
      while (trackGroup.children.length > 0) {
        const child = trackGroup.children[0];
        trackGroup.remove(child);
      }
      // Map real turning radius (4.7m - 6.8m) cleanly to scene units (3.8 - 5.6)
      const sceneR = Math.max(3.6, Math.min(6.0, radiusM * 0.82));

      // Centerline painted turning-circle arc
      const centerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR - 0.04, sceneR + 0.04, 96),
        new THREE.MeshBasicMaterial({ color: 0xd93829, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      centerRing.rotation.x = -Math.PI / 2;
      centerRing.position.y = 0.015;
      trackGroup.add(centerRing);

      // Outer curb-to-curb envelope ring
      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR + 1.05, sceneR + 1.12, 96),
        new THREE.MeshBasicMaterial({ color: 0xd8cfc2, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.012;
      trackGroup.add(outerRing);

      // Inner wheel arc
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR - 1.05, sceneR - 1.0, 96),
        new THREE.MeshBasicMaterial({ color: 0xd8cfc2, side: THREE.DoubleSide, transparent: true, opacity: 0.28 })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.012;
      trackGroup.add(innerRing);

      // Center turning-pivot pylon + radius spoke
      const centerMarker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.3, metalness: 0.4 })
      );
      centerMarker.position.y = 0.04;
      trackGroup.add(centerMarker);

      return sceneR;
    };

    let currentTrackRadius = buildTrackRings(turningRadiusRef.current);

    // Build Car Mesh
    const builtCar = buildProceduralCar(bodyType, activeColor);
    builtCarRef.current = builtCar;
    scene.add(builtCar.root);

    // Animation loop state
    let angle = 0;
    let lastTime = performance.now();
    let prevMode: ShowroomMode | null = null;
    let prevTrackRadiusM = turningRadiusRef.current;
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Update night/day studio mood
      const isNight = nightMoodRef.current;
      const bgHex = isNight ? 0x101215 : 0xe9e4dc;
      if ((scene.background as THREE.Color).getHex() !== bgHex) {
        scene.background = new THREE.Color(bgHex);
        scene.fog = new THREE.FogExp2(bgHex, 0.02);
        floorMat.color.setHex(isNight ? 0x14161a : 0xd9d2c7);
        discMat.color.setHex(isNight ? 0x1d2026 : 0xcbc3b6);
        ambientLight.intensity = isNight ? 0.42 : 0.88;
        keyLight.intensity = isNight ? 2.0 : 2.6;
        rimLight.intensity = isNight ? 1.0 : 0.45;
      }

      // Headlights beam glow in night studio
      const spotIntensity = isNight ? 18 : 0;
      builtCar.headlightSpotLeft.intensity = spotIntensity;
      builtCar.headlightSpotRight.intensity = spotIntensity;

      const curMode = modeRef.current;

      // Rebuild track ring if turning radius prop changed
      if (Math.abs(prevTrackRadiusM - turningRadiusRef.current) > 0.01) {
        prevTrackRadiusM = turningRadiusRef.current;
        currentTrackRadius = buildTrackRings(prevTrackRadiusM);
      }

      // Smoothly transition camera framing when switching between modes
      if (prevMode !== curMode) {
        prevMode = curMode;
        if (curMode === 'turning-circle') {
          turntableGroup.visible = false;
          trackGroup.visible = true;
          camera.position.set(0, 9.8, 11.4);
          controls.target.set(0, 0.3, 0);
        } else {
          turntableGroup.visible = true;
          trackGroup.visible = false;
          camera.position.set(5.4, 2.7, 5.8);
          controls.target.set(0, 0.7, 0);
        }
      }

      if (curMode === 'turntable') {
        if (isPlayingRef.current) {
          angle += dt * 0.42;
        }
        turntableGroup.rotation.y = angle;
        builtCar.root.position.set(0, 0.14, 0);
        builtCar.root.rotation.set(0, angle, 0);

        // Straighten front wheels smoothly on turntable
        for (const pivot of builtCar.frontWheelPivots) {
          pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, 0.16, 0.08);
        }
      } else {
        // Turning Circle Drive Mode!
        const speedRadPerSec = 0.65;
        if (isPlayingRef.current) {
          angle += dt * speedRadPerSec;
        }
        const r = currentTrackRadius;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        builtCar.root.position.set(x, 0.0, z);
        // Car tangent heading along counter-clockwise circle
        // At angle=0 -> pos=(r, 0), moving toward -Z, so +Z forward points to -Z (rotation.y = PI)
        builtCar.root.rotation.set(0, -angle + Math.PI, 0);

        // Accurate Ackermann-like front wheel steering angle inward toward circle center
        const steerAngle = Math.atan(2.75 / r);
        for (const pivot of builtCar.frontWheelPivots) {
          pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, steerAngle, 0.14);
        }

        // Spin all 4 wheels proportional to ground speed
        if (isPlayingRef.current) {
          const linearSpeed = speedRadPerSec * r;
          const wheelSpinDelta = (linearSpeed * dt) / 0.37;
          for (const spin of builtCar.wheelSpinGroups) {
            spin.rotation.x += wheelSpinDelta;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    // Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      envTex.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      builtCarRef.current = null;
    };
  }, [bodyType]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    if (mode === 'turning-circle') {
      cameraRef.current.position.set(0, 9.8, 11.4);
      controlsRef.current.target.set(0, 0.3, 0);
    } else {
      cameraRef.current.position.set(5.4, 2.7, 5.8);
      controlsRef.current.target.set(0, 0.7, 0);
    }
    controlsRef.current.update();
  };

  const handleSwatchClick = (hex: string) => {
    setActiveColor(hex);
    onColorChange?.(hex);
  };

  return (
    <div className={`showroom-shell ${compact ? 'showroom-compact' : ''}`}>
      <div className="showroom-canvas-wrap">
        <div ref={containerRef} className="showroom-canvas" aria-label={`3D model of ${carName}`} />

        {/* Top-left telemetry badge */}
        <div className="showroom-overlay-top">
          <div className="showroom-title-block">
            <span className="showroom-kicker">
              {mode === 'turning-circle' ? 'TURNING CIRCLE DEMO · 迴轉半徑模擬' : '360° STUDIO TURNTABLE · 3D 展廳'}
            </span>
            <h3 className="showroom-car-title">{carName}</h3>
            <span className="showroom-car-sub">{cantoneseName}</span>
          </div>

          <div className="showroom-radius-readout">
            <span className="radius-label">Turning Radius 迴轉半徑</span>
            <span className="radius-value">{turningRadiusM.toFixed(1)} m</span>
          </div>
        </div>

        {/* Bottom floating controls */}
        <div className="showroom-controls-bar">
          <div className="mode-segmented" role="tablist" aria-label="3D view mode">
            <button
              type="button"
              id="btn-mode-turntable"
              className={`seg-btn ${mode === 'turntable' ? 'active' : ''}`}
              onClick={() => setMode('turntable')}
            >
              <Compass size={14} />
              <span>Turntable 轉盤</span>
            </button>
            <button
              type="button"
              id="btn-mode-turning-circle"
              className={`seg-btn ${mode === 'turning-circle' ? 'active' : ''}`}
              onClick={() => setMode('turning-circle')}
            >
              <CircleDot size={14} />
              <span>Turning Circle 轉圈</span>
            </button>
          </div>

          <div className="showroom-actions">
            <button
              type="button"
              className="icon-ctrl-btn"
              onClick={() => setIsPlaying((p) => !p)}
              title={isPlaying ? 'Pause motion' : 'Resume motion'}
              aria-label={isPlaying ? 'Pause motion' : 'Resume motion'}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              type="button"
              className="icon-ctrl-btn"
              onClick={() => setNightMood((n) => !n)}
              title={nightMood ? 'Switch to daylight studio' : 'Switch to night studio'}
              aria-label="Toggle studio lighting"
            >
              {nightMood ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <button
              type="button"
              className="icon-ctrl-btn"
              onClick={handleResetCamera}
              title="Reset 3D camera"
              aria-label="Reset 3D camera"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
      </div>

      {swatches && swatches.length > 0 && (
        <div className="swatch-strip">
          <span className="swatch-label">Paint 車身塗裝</span>
          <div className="swatch-list">
            {swatches.map((sw) => (
              <button
                key={sw.name}
                type="button"
                className={`swatch-btn ${activeColor.toLowerCase() === sw.hex.toLowerCase() ? 'selected' : ''}`}
                onClick={() => handleSwatchClick(sw.hex)}
                title={sw.name}
              >
                <span className="swatch-dot" style={{ backgroundColor: sw.hex }} />
                <span className="swatch-name">{sw.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
