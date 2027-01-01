import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CRYSTAL_SHARDS,
  RING_ORBIT_CONFIGS,
  computeCrystalRotation,
  computeFloatOffset,
  computeRingRotation,
  createCrystalGeometry,
  createSculptedRingGeometry,
} from './crystalGeometry';
import { useMotionPreferences } from './InteractiveMotion';
import { useTheme } from '../context/ThemeContext';

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

interface CrystalCore3DProps {
  className?: string;
}

/**
 * Interactive 3D smoky-amethyst crystal cluster surrounded by four
 * independently orbiting sculpted obsidian-black metallic ribbon rings.
 */
export function CrystalCore3D({ className = '' }: CrystalCore3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { reduced, touch } = useMotionPreferences();
  const { isDark } = useTheme();
  const motionRef = useRef({ reduced, touch });
  motionRef.current = { reduced, touch };
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.setAttribute(
      'aria-label',
      'Animated 3D smoky-amethyst crystal cluster surrounded by orbiting black metallic rings',
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0, 7.6);
    camera.lookAt(0, 0, 0);

    // Studio procedural environment map dialed low so obsidian rings stay rich jet-black
    // with crisp specular ridge highlights instead of looking silver-grey.
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;
    pmremGenerator.dispose();

    // Dramatic studio lighting rig matching the reference image mood:
    // dark ambient base, focused cool-lavender key, crisp purple rim lights, rich royal-violet core glow
    const hemiLight = new THREE.HemisphereLight('#a78bfa', '#080312', 0.28);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f2ecff', 1.85);
    keyLight.position.set(4.8, 5.2, 5.6);
    scene.add(keyLight);

    const rimTopLeft = new THREE.DirectionalLight('#c4b5fd', 2.4);
    rimTopLeft.position.set(-5.2, 4.0, -2.5);
    scene.add(rimTopLeft);

    const rimBottomRight = new THREE.DirectionalLight('#9333ea', 2.0);
    rimBottomRight.position.set(4.5, -4.6, -2.0);
    scene.add(rimBottomRight);

    const fillFrontLeft = new THREE.DirectionalLight('#7c3aed', 0.9);
    fillFrontLeft.position.set(-3.8, -1.8, 4.2);
    scene.add(fillFrontLeft);

    // Inner purple core lights kiss the inside curves of the jet-black metallic rings
    const coreLightPrimary = new THREE.PointLight('#7c3aed', 18, 4.6, 2.0);
    coreLightPrimary.position.set(0.0, 0.0, 0.0);
    scene.add(coreLightPrimary);

    const coreLightUpper = new THREE.PointLight('#a855f7', 9.0, 4.2, 2.0);
    coreLightUpper.position.set(0.15, 0.65, 0.4);
    scene.add(coreLightUpper);

    const coreLightLower = new THREE.PointLight('#7c3aed', 11.0, 4.5, 2.0);
    coreLightLower.position.set(-0.2, -0.65, 0.3);
    scene.add(coreLightLower);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const innerEntries: Array<{ mat: THREE.MeshPhysicalMaterial; coreIntensity: number }> = [];
    const ringMaterials: THREE.MeshPhysicalMaterial[] = [];

    // Master assembly (handles floating up/down + smooth mouse tilt & parallax)
    const assemblyGroup = new THREE.Group();
    assemblyGroup.name = 'crystal_core_assembly';
    scene.add(assemblyGroup);

    // Crystal cluster group (continuous X/Y/Z rotation)
    const crystalGroup = new THREE.Group();
    crystalGroup.name = 'amethyst_crystal_cluster';
    assemblyGroup.add(crystalGroup);

    const outerCrystalMaterial = new THREE.MeshPhysicalMaterial({
      color: '#432e58',
      emissive: '#240c4a',
      emissiveIntensity: 0.34,
      metalness: 0.38,
      roughness: isSoftwareGl ? 0.08 : 0.05,
      flatShading: true,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      ior: 1.78,
      thickness: 1.35,
      attenuationColor: new THREE.Color('#6d28d9'),
      attenuationDistance: 1.4,
      envMapIntensity: 1.7,
      transmission: isSoftwareGl ? 0 : 0.62,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 0.94,
      depthWrite: true,
      side: THREE.FrontSide,
    });
    materials.push(outerCrystalMaterial);

    for (const shard of CRYSTAL_SHARDS) {
      const outerGeo = createCrystalGeometry(shard);
      geometries.push(outerGeo);

      const shardGroup = new THREE.Group();
      shardGroup.position.set(shard.position[0], shard.position[1], shard.position[2]);
      shardGroup.rotation.set(shard.rotation[0], shard.rotation[1], shard.rotation[2]);

      const outerMesh = new THREE.Mesh(outerGeo, outerCrystalMaterial);
      outerMesh.name = `crystal_${shard.id}`;
      outerMesh.renderOrder = 3;
      shardGroup.add(outerMesh);

      // Deep royal-violet internal refraction core visible through smoky quartz faces
      const innerGeo = createCrystalGeometry({
        ...shard,
        length: shard.length * 0.64,
        radius: shard.radius * 0.48,
      });
      geometries.push(innerGeo);
      const innerMat = new THREE.MeshPhysicalMaterial({
        color: '#5b21b6',
        emissive: '#7c3aed',
        emissiveIntensity: 0.68 * shard.coreIntensity,
        roughness: 0.14,
        metalness: 0.25,
        flatShading: true,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      });
      materials.push(innerMat);
      innerEntries.push({ mat: innerMat, coreIntensity: shard.coreIntensity });

      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.renderOrder = 2;
      shardGroup.add(innerMesh);

      crystalGroup.add(shardGroup);
    }

    // Subtle deep-violet internal plasma nucleus refracted inside the cluster
    const coreGlowGeo = new THREE.OctahedronGeometry(0.28, 1);
    geometries.push(coreGlowGeo);
    const coreGlowMat = new THREE.MeshBasicMaterial({
      color: '#7c3aed',
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(coreGlowMat);
    const coreGlowMesh = new THREE.Mesh(coreGlowGeo, coreGlowMat);
    coreGlowMesh.renderOrder = 1;
    crystalGroup.add(coreGlowMesh);

    // 4 sculpted glossy jet-black obsidian metallic rings orbiting independently
    const ringEntries: Array<{
      group: THREE.Group;
      spec: (typeof RING_ORBIT_CONFIGS)[number];
    }> = [];

    for (const spec of RING_ORBIT_CONFIGS) {
      const ringGeo = createSculptedRingGeometry(spec, isSoftwareGl ? 96 : 144, isSoftwareGl ? 16 : 24);
      geometries.push(ringGeo);

      const ringMat = new THREE.MeshPhysicalMaterial({
        color: '#050508',
        metalness: 0.82,
        roughness: spec.roughness,
        clearcoat: 1.0,
        clearcoatRoughness: 0.11,
        reflectivity: 1.0,
        envMapIntensity: 0.95,
        emissive: '#080312',
        emissiveIntensity: 0.1,
      });
      materials.push(ringMat);
      ringMaterials.push(ringMat);

      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.name = spec.id;

      const ringGroup = new THREE.Group();
      ringGroup.name = `${spec.id}_orbit`;
      ringGroup.rotation.set(
        spec.initialRotation[0],
        spec.initialRotation[1],
        spec.initialRotation[2],
      );
      ringGroup.add(ringMesh);
      assemblyGroup.add(ringGroup);

      ringEntries.push({ group: ringGroup, spec });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth mouse-follow state (damped inside loop, zero React re-renders)
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handleMouseMove = (e: MouseEvent) => {
      if (motionRef.current.reduced || motionRef.current.touch) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleMouseLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    if (!motionRef.current.touch) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.addEventListener('mouseleave', handleMouseLeave);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Expose live animation angles for automated verification without visual UI clutter
    const canvasEl = renderer.domElement;
    let disposed = false;
    let inView = true;
    let paused = document.hidden;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView && !paused && !disposed && rafId === 0) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(container);

    const handleVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && inView && !disposed && rafId === 0) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            timerId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 6);
      } else {
        timerId = window.setTimeout(cb, 80);
      }
    }

    // Pre-allocated theme colors for zero-GC smooth crossfade between Dark and Light modes
    const darkHemiSky = new THREE.Color('#a78bfa');
    const lightHemiSky = new THREE.Color('#f8fafc');
    const darkHemiGround = new THREE.Color('#080312');
    const lightHemiGround = new THREE.Color('#ddd6fe');
    const darkRimLeft = new THREE.Color('#c4b5fd');
    const lightRimLeft = new THREE.Color('#60a5fa');
    const darkOuterColor = new THREE.Color('#432e58');
    const lightOuterColor = new THREE.Color('#6d28d9');
    const darkOuterEmissive = new THREE.Color('#240c4a');
    const lightOuterEmissive = new THREE.Color('#3b0764');
    const darkInnerColor = new THREE.Color('#5b21b6');
    const lightInnerColor = new THREE.Color('#7c3aed');
    const darkRingColor = new THREE.Color('#050508');
    const lightRingColor = new THREE.Color('#0e1018');
    const scratchColor = new THREE.Color();

    let themeBlend = isDarkRef.current ? 1 : 0; // 1 = dark, 0 = light

    function applyThemeLighting(darkWeight: number, time: number) {
      const t = darkWeight; // 0 = light, 1 = dark
      scene.environmentIntensity = THREE.MathUtils.lerp(0.72, 0.42, t);
      hemiLight.intensity = THREE.MathUtils.lerp(0.92, 0.28, t);
      hemiLight.color.copy(scratchColor.copy(lightHemiSky).lerp(darkHemiSky, t));
      hemiLight.groundColor.copy(scratchColor.copy(lightHemiGround).lerp(darkHemiGround, t));
      keyLight.intensity = THREE.MathUtils.lerp(2.2, 1.85, t);
      rimTopLeft.intensity = THREE.MathUtils.lerp(1.9, 2.4, t);
      rimTopLeft.color.copy(scratchColor.copy(lightRimLeft).lerp(darkRimLeft, t));
      rimBottomRight.intensity = THREE.MathUtils.lerp(1.7, 2.0, t);
      fillFrontLeft.intensity = THREE.MathUtils.lerp(1.15, 0.9, t);

      outerCrystalMaterial.color.copy(scratchColor.copy(lightOuterColor).lerp(darkOuterColor, t));
      outerCrystalMaterial.emissive.copy(
        scratchColor.copy(lightOuterEmissive).lerp(darkOuterEmissive, t),
      );
      outerCrystalMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.18, 0.34, t);
      outerCrystalMaterial.metalness = THREE.MathUtils.lerp(0.24, 0.38, t);
      outerCrystalMaterial.envMapIntensity = THREE.MathUtils.lerp(1.88, 1.7, t);
      outerCrystalMaterial.opacity = THREE.MathUtils.lerp(
        isSoftwareGl ? 0.84 : 0.92,
        isSoftwareGl ? 0.88 : 0.94,
        t,
      );

      for (let i = 0; i < innerEntries.length; i++) {
        const entry = innerEntries[i];
        entry.mat.color.copy(scratchColor.copy(lightInnerColor).lerp(darkInnerColor, t));
        entry.mat.emissiveIntensity =
          THREE.MathUtils.lerp(0.5, 0.68, t) * entry.coreIntensity;
        entry.mat.opacity = THREE.MathUtils.lerp(0.52, 0.4, t);
      }

      for (let i = 0; i < ringMaterials.length; i++) {
        const rm = ringMaterials[i];
        rm.color.copy(scratchColor.copy(lightRingColor).lerp(darkRingColor, t));
        rm.metalness = THREE.MathUtils.lerp(0.76, 0.82, t);
        rm.envMapIntensity = THREE.MathUtils.lerp(1.32, 0.95, t);
      }

      const pulseBase = THREE.MathUtils.lerp(0.14, 0.22, t);
      coreGlowMat.opacity = pulseBase + Math.sin(time * 2.1) * 0.05;
      coreLightPrimary.intensity = THREE.MathUtils.lerp(11.5, 17.0, t) + Math.sin(time * 2.0) * 2.5;
    }

    function applyTransforms(time: number, dt: number) {
      const [cx, cy, cz] = computeCrystalRotation(time);
      crystalGroup.rotation.set(cx, cy, cz);

      for (let i = 0; i < ringEntries.length; i++) {
        const entry = ringEntries[i];
        const [rx, ry, rz] = computeRingRotation(entry.spec, time);
        entry.group.rotation.set(rx, ry, rz);
      }

      const targetWeight = isDarkRef.current ? 1 : 0;
      themeBlend = THREE.MathUtils.damp(themeBlend, targetWeight, 8.5, dt);
      applyThemeLighting(themeBlend, time);

      // Smooth subtle breathing/pulse of inner violet core
      const coreScale = 0.94 + Math.sin(time * 1.7) * 0.08;
      coreGlowMesh.scale.setScalar(coreScale);

      // Damped mouse response on master assembly
      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.2, dt);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.2, dt);

      assemblyGroup.rotation.y = pointerCurrent.x * 0.42;
      assemblyGroup.rotation.x = pointerCurrent.y * 0.28;
      assemblyGroup.position.x = pointerCurrent.x * 0.18;
      assemblyGroup.position.y = computeFloatOffset(time) - pointerCurrent.y * 0.12;

      canvasEl.dataset.elapsed = time.toFixed(2);
      canvasEl.dataset.theme = isDarkRef.current ? 'dark' : 'light';
      canvasEl.dataset.crystalRy = cy.toFixed(3);
      canvasEl.dataset.ring0Ry = ringEntries[0].group.rotation.y.toFixed(3);
      canvasEl.dataset.ring1Ry = ringEntries[1].group.rotation.y.toFixed(3);
      canvasEl.dataset.floatY = assemblyGroup.position.y.toFixed(3);
      canvasEl.dataset.pointerX = pointerCurrent.x.toFixed(3);
    }

    function tick(now: number) {
      rafId = 0;
      if (disposed || paused || !inView) return;
      const dt = Math.max(0, Math.min((now - lastTime) * 0.001, 0.25));
      lastTime = now;

      if (!motionRef.current.reduced) {
        elapsed += dt;
      }

      applyTransforms(elapsed, Math.max(dt, 0.016));
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed && !paused && inView && rafId === 0) {
            rafId = window.requestAnimationFrame(tick);
          }
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    // Initial synchronous paint so the sculpture appears immediately on page load
    applyTransforms(0, 0.016);
    renderer.render(scene, camera);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      for (const geo of geometries) geo.dispose();
      for (const mat of materials) mat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="crystal-core-3d"
      className={`relative h-full w-full ${className}`}
    />
  );
}
