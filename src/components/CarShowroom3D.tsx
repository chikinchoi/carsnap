import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Image as ImageIcon, Box, CircleDot } from 'lucide-react';
import { buildRealisticCar, type BuiltCar } from '../three/buildRealisticCar';
import type { CarBodyType, PaintSwatch } from '../types';

export type ShowroomMode = 'turntable' | 'turning-circle';
export type StageView = 'photo' | '3d';

interface CarShowroom3DProps {
  bodyType: CarBodyType;
  color: string;
  carName: string;
  cantoneseName?: string;
  brandId?: string;
  modelId?: string;
  photoUrl?: string | null;
  defaultView?: StageView;
  turningRadiusM: number;
  swatches?: PaintSwatch[];
  onColorChange?: (hex: string) => void;
  compact?: boolean;
}

export function CarShowroom3D({
  bodyType,
  color,
  carName,
  cantoneseName,
  brandId,
  modelId,
  photoUrl,
  defaultView = 'photo',
  turningRadiusM,
  swatches,
  onColorChange,
  compact = false,
}: CarShowroom3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [stageView, setStageView] = useState<StageView>(
    photoUrl && defaultView === 'photo' ? 'photo' : '3d'
  );
  const [mode, setMode] = useState<ShowroomMode>('turntable');
  const [activeColor, setActiveColor] = useState(color);
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    setActiveColor(color);
  }, [color]);

  useEffect(() => {
    setPhotoLoaded(false);
    setPhotoError(false);
    if (!photoUrl) {
      setStageView('3d');
    }
  }, [photoUrl]);

  const effectiveView: StageView = photoUrl && !photoError ? stageView : '3d';

  const modeRef = useRef<ShowroomMode>(mode);
  const turningRadiusRef = useRef<number>(turningRadiusM);
  const builtCarRef = useRef<BuiltCar | null>(null);

  modeRef.current = mode;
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

  // Build & run Three.js scene only when in 3D view
  useEffect(() => {
    if (effectiveView !== '3d') return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f1115);
    scene.fog = new THREE.FogExp2(0x0f1115, 0.02);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(7.3, 3.15, 7.7);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Rich studio environment reflections for metallic clearcoat paint
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 4.2;
    controls.maxDistance = 26;
    controls.target.set(0, 1.1, 0);

    // Studio Lighting (fixed dramatic showroom lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 2.2);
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

    const rimLight = new THREE.DirectionalLight(0xd93829, 0.85);
    rimLight.position.set(-9, 5, -8);
    scene.add(rimLight);

    // Showroom Floor
    const floorGeo = new THREE.CircleGeometry(36, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x13161b,
      roughness: 0.4,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.receiveShadow = true;
    scene.add(floor);

    // 1. Turntable Pedestal Group
    const turntableGroup = new THREE.Group();
    scene.add(turntableGroup);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.4, 0.14, 64),
      new THREE.MeshStandardMaterial({
        color: 0x1b1e24,
        roughness: 0.26,
        metalness: 0.68,
      })
    );
    disc.position.y = 0.07;
    disc.receiveShadow = true;
    turntableGroup.add(disc);

    const ringGeo = new THREE.RingGeometry(3.24, 3.31, 80);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMesh = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xd93829,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    ringMesh.position.y = 0.145;
    turntableGroup.add(ringMesh);

    const tickMat = new THREE.MeshBasicMaterial({
      color: 0x9aa0aa,
      transparent: true,
      opacity: 0.4,
    });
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

    // Overhead studio softbox ring fixture
    const overheadHousing = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.085, 14, 72),
      new THREE.MeshStandardMaterial({ color: 0x20232a, roughness: 0.4, metalness: 0.7 })
    );
    overheadHousing.rotation.x = Math.PI / 2;
    overheadHousing.position.y = 3.28;
    turntableGroup.add(overheadHousing);

    const overheadRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.02, 0.042, 12, 72),
      new THREE.MeshBasicMaterial({ color: 0xfff8ee })
    );
    overheadRing.rotation.x = Math.PI / 2;
    overheadRing.position.y = 3.22;
    turntableGroup.add(overheadRing);

    const overheadSpot = new THREE.SpotLight(0xfff7ea, 16, 14, Math.PI / 2.6, 0.65, 1.2);
    overheadSpot.position.set(0, 3.2, 0);
    turntableGroup.add(overheadSpot);

    // 2. Turning Circle Skidpad Group
    const trackGroup = new THREE.Group();
    trackGroup.visible = false;
    scene.add(trackGroup);

    const buildTrackRings = (radiusM: number) => {
      while (trackGroup.children.length > 0) {
        trackGroup.remove(trackGroup.children[0]);
      }
      const sceneR = Math.max(3.6, Math.min(6.0, radiusM * 0.82));

      const centerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR - 0.04, sceneR + 0.04, 96),
        new THREE.MeshBasicMaterial({
          color: 0xd93829,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        })
      );
      centerRing.rotation.x = -Math.PI / 2;
      centerRing.position.y = 0.015;
      trackGroup.add(centerRing);

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR + 1.05, sceneR + 1.12, 96),
        new THREE.MeshBasicMaterial({
          color: 0xd8cfc2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.012;
      trackGroup.add(outerRing);

      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(sceneR - 1.05, sceneR - 1.0, 96),
        new THREE.MeshBasicMaterial({
          color: 0xd8cfc2,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.28,
        })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.012;
      trackGroup.add(innerRing);

      const centerMarker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.3, metalness: 0.4 })
      );
      centerMarker.position.y = 0.04;
      trackGroup.add(centerMarker);

      return sceneR;
    };

    let currentTrackRadius = buildTrackRings(turningRadiusRef.current);

    // Build realistic brand/model-specific 3D car
    const builtCar = buildRealisticCar({
      bodyType,
      hexColor: activeColor,
      brandId,
      modelId,
      modelName: carName,
    });
    builtCarRef.current = builtCar;
    scene.add(builtCar.root);

    let angle = 0.35;
    let lastTime = performance.now();
    let prevMode: ShowroomMode | null = null;
    let prevTrackRadiusM = turningRadiusRef.current;
    let animId = 0;

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const curMode = modeRef.current;

      if (Math.abs(prevTrackRadiusM - turningRadiusRef.current) > 0.01) {
        prevTrackRadiusM = turningRadiusRef.current;
        currentTrackRadius = buildTrackRings(prevTrackRadiusM);
      }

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
          camera.position.set(7.3, 3.15, 7.7);
          controls.target.set(0, 1.1, 0);
        }
      }

      if (curMode === 'turntable') {
        angle += dt * 0.38;
        turntableGroup.rotation.y = angle;
        builtCar.root.position.set(0, 0.14, 0);
        builtCar.root.rotation.set(0, angle, 0);

        for (const pivot of builtCar.frontWheelPivots) {
          pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, 0.14, 0.08);
        }
      } else {
        const speedRadPerSec = 0.65;
        angle += dt * speedRadPerSec;
        const r = currentTrackRadius;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        builtCar.root.position.set(x, 0.0, z);
        builtCar.root.rotation.set(0, -angle + Math.PI, 0);

        const steerAngle = Math.atan(2.75 / r);
        for (const pivot of builtCar.frontWheelPivots) {
          pivot.rotation.y = THREE.MathUtils.lerp(pivot.rotation.y, steerAngle, 0.14);
        }

        const linearSpeed = speedRadPerSec * r;
        const wheelSpinDelta = (linearSpeed * dt) / 0.37;
        for (const spin of builtCar.wheelSpinGroups) {
          spin.rotation.x += wheelSpinDelta;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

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
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      builtCarRef.current = null;
    };
  }, [bodyType, brandId, modelId, carName, effectiveView]);

  const handleSwatchClick = (hex: string) => {
    setActiveColor(hex);
    onColorChange?.(hex);
  };

  return (
    <div className={`showroom-shell ${compact ? 'showroom-compact' : ''}`}>
      <div className="showroom-canvas-wrap">
        {effectiveView === 'photo' && photoUrl ? (
          <div key="photo-stage" className="showroom-photo-stage">
            {!photoLoaded && <div className="showroom-photo-skeleton" aria-hidden="true" />}
            <img
              key={photoUrl}
              src={photoUrl}
              alt={`${carName}${cantoneseName ? ` (${cantoneseName})` : ''}`}
              className="showroom-photo-img"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onLoad={() => setPhotoLoaded(true)}
              onError={() => setPhotoError(true)}
            />
          </div>
        ) : (
          <div
            key="3d-stage"
            ref={containerRef}
            className="showroom-canvas"
            aria-label={`3D model of ${carName}${cantoneseName ? ` (${cantoneseName})` : ''}`}
          />
        )}
      </div>

      {/* Minimal dock: Photo / 3D / Turning Circle + icon-only paint dots in 3D mode */}
      <div className="showroom-dock">
        <div className="mode-segmented" role="tablist" aria-label="Car view mode">
          {photoUrl && !photoError && (
            <button
              type="button"
              id="btn-mode-photo"
              className={`seg-btn ${effectiveView === 'photo' ? 'active' : ''}`}
              onClick={() => setStageView('photo')}
            >
              <ImageIcon size={12} />
              <span>Photo</span>
            </button>
          )}
          <button
            type="button"
            id="btn-mode-turntable"
            className={`seg-btn ${effectiveView === '3d' && mode === 'turntable' ? 'active' : ''}`}
            onClick={() => {
              setStageView('3d');
              setMode('turntable');
            }}
          >
            <Box size={12} />
            <span>3D</span>
          </button>
          <button
            type="button"
            id="btn-mode-turning-circle"
            className={`seg-btn ${effectiveView === '3d' && mode === 'turning-circle' ? 'active' : ''}`}
            onClick={() => {
              setStageView('3d');
              setMode('turning-circle');
            }}
          >
            <CircleDot size={12} />
            <span>Turning Circle</span>
          </button>
        </div>

        {effectiveView === '3d' && swatches && swatches.length > 0 && (
          <div className="swatch-dots-row" role="group" aria-label="Car paint colors">
            {swatches.map((sw) => (
              <button
                key={sw.name}
                type="button"
                className={`swatch-icon-btn ${activeColor.toLowerCase() === sw.hex.toLowerCase() ? 'selected' : ''}`}
                onClick={() => handleSwatchClick(sw.hex)}
                title={sw.name}
                aria-label={sw.name}
              >
                <span className="swatch-dot-lg" style={{ backgroundColor: sw.hex }} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
