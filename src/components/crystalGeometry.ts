import * as THREE from 'three';

export interface CrystalShardSpec {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
  radius: number;
  sides: number;
  topTipRatio: number;
  bottomTipRatio: number;
  taper: number;
  coreIntensity: number;
  seed: number;
}

export interface RingOrbitSpec {
  id: string;
  radius: number;
  tubeWidth: number;
  tubeThickness: number;
  initialRotation: [number, number, number];
  /** Angular speeds in rad/s around X, Y, Z axes */
  spinSpeed: [number, number, number];
  /** Gentle harmonic wobble amplitude (rad) & frequency (rad/s) */
  wobbleAmp: [number, number, number];
  wobbleFreq: number;
  waveRadialAmp: number;
  waveRadialFreq: number;
  waveAxialAmp: number;
  waveAxialFreq: number;
  pinchAmp: number;
  pinchFreq: number;
  twistTurns: number;
  phase: number;
  roughness: number;
  metalness: number;
}

/**
 * Matches the reference sculpture layout: a cluster of faceted smoky-amethyst
 * quartz crystals protruding out of interwoven black metallic rings, centered
 * around an intense royal-violet glowing heart.
 */
export const CRYSTAL_SHARDS: CrystalShardSpec[] = [
  {
    id: 'upper-primary',
    position: [-0.08, 0.72, 0.08],
    rotation: [0.16, 0.25, -0.18],
    length: 2.35,
    radius: 0.34,
    sides: 6,
    topTipRatio: 0.24,
    bottomTipRatio: 0.16,
    taper: 0.9,
    coreIntensity: 0.95,
    seed: 1.1,
  },
  {
    id: 'right-primary',
    position: [0.78, 0.18, -0.06],
    rotation: [0.22, 0.38, -0.92],
    length: 2.15,
    radius: 0.33,
    sides: 6,
    topTipRatio: 0.23,
    bottomTipRatio: 0.15,
    taper: 0.88,
    coreIntensity: 0.9,
    seed: 2.3,
  },
  {
    id: 'bottom-primary',
    position: [-0.05, -0.78, 0.16],
    rotation: [-0.22, -0.3, -2.72],
    length: 2.2,
    radius: 0.32,
    sides: 6,
    topTipRatio: 0.25,
    bottomTipRatio: 0.17,
    taper: 0.86,
    coreIntensity: 1.0,
    seed: 3.7,
  },
  {
    id: 'left-lower-primary',
    position: [-0.9, -0.38, 0.05],
    rotation: [0.12, 0.22, 2.08],
    length: 1.75,
    radius: 0.26,
    sides: 6,
    topTipRatio: 0.26,
    bottomTipRatio: 0.15,
    taper: 0.84,
    coreIntensity: 0.82,
    seed: 4.9,
  },
  {
    id: 'left-lower-twin',
    position: [-0.74, -0.62, -0.22],
    rotation: [-0.34, 0.18, 2.48],
    length: 1.38,
    radius: 0.22,
    sides: 6,
    topTipRatio: 0.25,
    bottomTipRatio: 0.16,
    taper: 0.82,
    coreIntensity: 0.72,
    seed: 5.5,
  },
  {
    id: 'bottom-companion',
    position: [0.3, -0.82, -0.18],
    rotation: [0.28, 0.42, -2.38],
    length: 1.42,
    radius: 0.21,
    sides: 6,
    topTipRatio: 0.27,
    bottomTipRatio: 0.14,
    taper: 0.84,
    coreIntensity: 0.78,
    seed: 6.2,
  },
  {
    id: 'core-bridge',
    position: [0.02, 0.04, -0.02],
    rotation: [0.58, 0.35, -0.84],
    length: 1.9,
    radius: 0.29,
    sides: 6,
    topTipRatio: 0.2,
    bottomTipRatio: 0.2,
    taper: 0.94,
    coreIntensity: 1.15,
    seed: 7.4,
  },
  {
    id: 'rear-balance',
    position: [-0.32, 0.22, -0.58],
    rotation: [-0.88, -0.45, 0.56],
    length: 1.48,
    radius: 0.24,
    sides: 6,
    topTipRatio: 0.25,
    bottomTipRatio: 0.18,
    taper: 0.85,
    coreIntensity: 0.85,
    seed: 8.6,
  },
];

/**
 * Four distinct sculpted obsidian-black metallic ribbon rings that orbit
 * and counter-rotate around the crystal cluster at independent speeds and axes.
 */
export const RING_ORBIT_CONFIGS: RingOrbitSpec[] = [
  {
    id: 'ring-outer-hero',
    radius: 1.38,
    tubeWidth: 0.245,
    tubeThickness: 0.14,
    initialRotation: [0.52, -0.28, 0.46],
    spinSpeed: [0.16, 0.34, -0.14],
    wobbleAmp: [0.09, 0.06, 0.08],
    wobbleFreq: 0.75,
    waveRadialAmp: 0.095,
    waveRadialFreq: 3,
    waveAxialAmp: 0.18,
    waveAxialFreq: 2,
    pinchAmp: 0.22,
    pinchFreq: 3,
    twistTurns: 1,
    phase: 0.0,
    roughness: 0.24,
    metalness: 0.94,
  },
  {
    id: 'ring-diagonal-sweep',
    radius: 1.24,
    tubeWidth: 0.215,
    tubeThickness: 0.125,
    initialRotation: [-0.62, 0.74, -0.32],
    spinSpeed: [-0.24, -0.28, 0.22],
    wobbleAmp: [0.08, 0.11, 0.05],
    wobbleFreq: 0.9,
    waveRadialAmp: 0.085,
    waveRadialFreq: 2,
    waveAxialAmp: 0.22,
    waveAxialFreq: 3,
    pinchAmp: 0.24,
    pinchFreq: 4,
    twistTurns: 1,
    phase: 1.7,
    roughness: 0.2,
    metalness: 0.96,
  },
  {
    id: 'ring-inner-forge',
    radius: 1.04,
    tubeWidth: 0.185,
    tubeThickness: 0.125,
    initialRotation: [1.08, 0.18, 0.92],
    spinSpeed: [-0.42, 0.26, 0.3],
    wobbleAmp: [0.07, 0.07, 0.1],
    wobbleFreq: 1.1,
    waveRadialAmp: 0.06,
    waveRadialFreq: 4,
    waveAxialAmp: 0.14,
    waveAxialFreq: 2,
    pinchAmp: 0.18,
    pinchFreq: 3,
    twistTurns: 2,
    phase: 3.1,
    roughness: 0.28,
    metalness: 0.92,
  },
  {
    id: 'ring-halo-orbit',
    radius: 1.56,
    tubeWidth: 0.17,
    tubeThickness: 0.1,
    initialRotation: [-0.26, -0.85, 1.12],
    spinSpeed: [0.22, -0.2, -0.26],
    wobbleAmp: [0.1, 0.08, 0.07],
    wobbleFreq: 0.65,
    waveRadialAmp: 0.11,
    waveRadialFreq: 3,
    waveAxialAmp: 0.2,
    waveAxialFreq: 3,
    pinchAmp: 0.26,
    pinchFreq: 2,
    twistTurns: 1,
    phase: 4.5,
    roughness: 0.18,
    metalness: 0.97,
  },
];

function deterministicNoise(index: number, seed: number): number {
  const x = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Checks average signed volume of a closed indexed triangle mesh; flips winding
 * if negative so every face normal is guaranteed to point outward.
 */
function ensureOutwardWinding(geometry: THREE.BufferGeometry): void {
  const pos = geometry.getAttribute('position') as THREE.BufferAttribute;
  const idx = geometry.getIndex();
  if (!idx) return;

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let signedVolume = 0;

  for (let i = 0; i < idx.count; i += 3) {
    v0.fromBufferAttribute(pos, idx.getX(i));
    v1.fromBufferAttribute(pos, idx.getX(i + 1));
    v2.fromBufferAttribute(pos, idx.getX(i + 2));
    cross.crossVectors(v1, v2);
    signedVolume += v0.dot(cross) / 6;
  }

  if (signedVolume < 0) {
    const arr = idx.array as Uint16Array | Uint32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    idx.needsUpdate = true;
  }
}

/**
 * Builds a sharp, flat-faceted double-terminated quartz/amethyst crystal
 * with subtle natural asymmetry and guaranteed outward normals.
 */
export function createCrystalGeometry(spec: CrystalShardSpec): THREE.BufferGeometry {
  const sides = Math.max(5, Math.round(spec.sides));
  const halfLen = spec.length * 0.5;
  const topShoulderY = halfLen - spec.length * spec.topTipRatio;
  const bottomShoulderY = -halfLen + spec.length * spec.bottomTipRatio;

  const vertices: number[] = [];
  const indices: number[] = [];

  // Slightly offset tips for organic mineral crystal facets
  const topTipOffsetX = (deterministicNoise(1, spec.seed) - 0.5) * spec.radius * 0.14;
  const topTipOffsetZ = (deterministicNoise(2, spec.seed) - 0.5) * spec.radius * 0.14;
  const botTipOffsetX = (deterministicNoise(3, spec.seed) - 0.5) * spec.radius * 0.12;
  const botTipOffsetZ = (deterministicNoise(4, spec.seed) - 0.5) * spec.radius * 0.12;

  const topTipIndex = 0;
  vertices.push(topTipOffsetX, halfLen, topTipOffsetZ);

  const upperRingStart = 1;
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + (deterministicNoise(i + 10, spec.seed) - 0.5) * 0.14;
    const radVar = 0.86 + deterministicNoise(i + 20, spec.seed) * 0.26;
    const r = spec.radius * spec.taper * radVar;
    const yVar = (deterministicNoise(i + 30, spec.seed) - 0.5) * spec.length * 0.055;
    vertices.push(Math.cos(angle) * r, topShoulderY + yVar, Math.sin(angle) * r);
  }

  const lowerRingStart = 1 + sides;
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + (deterministicNoise(i + 10, spec.seed) - 0.5) * 0.14;
    const radVar = 0.88 + deterministicNoise(i + 40, spec.seed) * 0.24;
    const r = spec.radius * radVar;
    const yVar = (deterministicNoise(i + 50, spec.seed) - 0.5) * spec.length * 0.05;
    vertices.push(Math.cos(angle) * r, bottomShoulderY + yVar, Math.sin(angle) * r);
  }

  const bottomTipIndex = 1 + sides * 2;
  vertices.push(botTipOffsetX, -halfLen, botTipOffsetZ);

  // Top pyramid facets
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    indices.push(topTipIndex, upperRingStart + next, upperRingStart + i);
  }

  // Main hexagonal shaft facets
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    const u0 = upperRingStart + i;
    const u1 = upperRingStart + next;
    const l0 = lowerRingStart + i;
    const l1 = lowerRingStart + next;
    indices.push(u0, u1, l1);
    indices.push(u0, l1, l0);
  }

  // Bottom pyramid facets
  for (let i = 0; i < sides; i++) {
    const next = (i + 1) % sides;
    indices.push(bottomTipIndex, lowerRingStart + i, lowerRingStart + next);
  }

  const indexed = new THREE.BufferGeometry();
  indexed.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  indexed.setIndex(indices);
  ensureOutwardWinding(indexed);

  // Convert to non-indexed so every quartz face has razor-sharp flat normals
  const faceted = indexed.toNonIndexed();
  indexed.dispose();
  faceted.computeVertexNormals();
  faceted.computeBoundingSphere();
  return faceted;
}

/**
 * Builds a closed, sculpted liquid-obsidian metallic ribbon ring using a
 * periodic parallel-transport frame with zero seam twist and outward winding.
 */
export function createSculptedRingGeometry(
  spec: RingOrbitSpec,
  tubularSegments = 128,
  radialSegments = 20,
): THREE.BufferGeometry {
  const centers: THREE.Vector3[] = [];
  for (let i = 0; i < tubularSegments; i++) {
    const u = i / tubularSegments;
    const theta = u * Math.PI * 2;
    const r =
      spec.radius +
      Math.sin(theta * spec.waveRadialFreq + spec.phase) * spec.waveRadialAmp +
      Math.cos(theta * 2 - spec.phase * 0.6) * (spec.waveRadialAmp * 0.35);
    const y =
      Math.sin(theta * spec.waveAxialFreq + spec.phase * 0.9) * spec.waveAxialAmp +
      Math.cos(theta * 3 + spec.phase) * (spec.waveAxialAmp * 0.25);
    centers.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }

  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i < tubularSegments; i++) {
    const prev = centers[(i - 1 + tubularSegments) % tubularSegments];
    const next = centers[(i + 1) % tubularSegments];
    tangents.push(new THREE.Vector3().subVectors(next, prev).normalize());
  }

  // Parallel-transport frame around the closed loop
  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];

  const up = new THREE.Vector3(0, 1, 0);
  if (Math.abs(tangents[0].dot(up)) > 0.9) {
    up.set(1, 0, 0);
  }
  const n0 = new THREE.Vector3().crossVectors(tangents[0], up).normalize();
  const b0 = new THREE.Vector3().crossVectors(tangents[0], n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  const axis = new THREE.Vector3();
  const rotMat = new THREE.Matrix4();
  for (let i = 1; i <= tubularSegments; i++) {
    const prevT = tangents[i - 1];
    const currT = tangents[i % tubularSegments];
    const prevN = normals[i - 1].clone();
    axis.crossVectors(prevT, currT);
    const sinLen = axis.length();
    if (sinLen > 1e-6) {
      axis.normalize();
      const angle = Math.acos(THREE.MathUtils.clamp(prevT.dot(currT), -1, 1));
      rotMat.makeRotationAxis(axis, angle);
      prevN.applyMatrix4(rotMat).normalize();
    }
    const currB = new THREE.Vector3().crossVectors(currT, prevN).normalize();
    if (i < tubularSegments) {
      normals.push(prevN);
      binormals.push(currB);
    } else {
      // Measure seam holonomy twist error and evenly distribute it around the loop
      const nEnd = prevN;
      const dot = THREE.MathUtils.clamp(nEnd.dot(normals[0]), -1, 1);
      let twistErr = Math.acos(dot);
      if (normals[0].dot(binormals[0].clone().cross(tangents[0])) !== 0) {
        const signCheck = new THREE.Vector3().crossVectors(nEnd, normals[0]).dot(tangents[0]);
        if (signCheck < 0) twistErr = -twistErr;
      }
      for (let j = 0; j < tubularSegments; j++) {
        const correction = (j / tubularSegments) * twistErr;
        const n = normals[j];
        const b = binormals[j];
        const c = Math.cos(correction);
        const s = Math.sin(correction);
        const nn = new THREE.Vector3().addScaledVector(n, c).addScaledVector(b, s).normalize();
        const nb = new THREE.Vector3().crossVectors(tangents[j], nn).normalize();
        normals[j] = nn;
        binormals[j] = nb;
      }
    }
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stride = radialSegments + 1;

  for (let i = 0; i <= tubularSegments; i++) {
    const ci = i % tubularSegments;
    const u = i / tubularSegments;
    const theta = u * Math.PI * 2;
    const center = centers[ci];
    const n = normals[ci];
    const b = binormals[ci];

    // Sculptural organic swelling / pinched liquid-metal ribbon cross-section
    const pinch = 1 + Math.sin(theta * spec.pinchFreq + spec.phase) * spec.pinchAmp;
    const widthWave = 1 + Math.cos(theta * (spec.pinchFreq + 1) - spec.phase * 0.7) * (spec.pinchAmp * 0.65);
    const rx = spec.tubeWidth * widthWave;
    const ry = spec.tubeThickness * pinch;
    const twist = theta * spec.twistTurns;
    const ct = Math.cos(twist);
    const st = Math.sin(twist);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const phi = v * Math.PI * 2;
      // Superellipse squircle contour creates crisp sculpted metallic bevel ridges
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const localX = Math.sign(cp) * Math.pow(Math.abs(cp), 0.78) * rx;
      const localY = Math.sign(sp) * Math.pow(Math.abs(sp), 0.85) * ry;

      const rotX = localX * ct - localY * st;
      const rotY = localX * st + localY * ct;

      const px = center.x + n.x * rotX + b.x * rotY;
      const py = center.y + n.y * rotX + b.y * rotY;
      const pz = center.z + n.z * rotX + b.z * rotY;
      positions.push(px, py, pz);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Pure kinematic transform helpers (zero allocations, deterministic for unit tests).
 */
export function computeCrystalRotation(elapsed: number): [number, number, number] {
  return [
    elapsed * 0.24 + Math.sin(elapsed * 0.45) * 0.14,
    elapsed * 0.36,
    elapsed * 0.15 + Math.cos(elapsed * 0.38) * 0.1,
  ];
}

export function computeRingRotation(spec: RingOrbitSpec, elapsed: number): [number, number, number] {
  return [
    spec.initialRotation[0] +
      elapsed * spec.spinSpeed[0] +
      Math.sin(elapsed * spec.wobbleFreq + spec.phase) * spec.wobbleAmp[0],
    spec.initialRotation[1] +
      elapsed * spec.spinSpeed[1] +
      Math.cos(elapsed * spec.wobbleFreq * 0.85 + spec.phase) * spec.wobbleAmp[1],
    spec.initialRotation[2] +
      elapsed * spec.spinSpeed[2] +
      Math.sin(elapsed * spec.wobbleFreq * 1.1 + spec.phase * 1.3) * spec.wobbleAmp[2],
  ];
}

export function computeFloatOffset(elapsed: number): number {
  return Math.sin(elapsed * 1.15) * 0.13 + Math.sin(elapsed * 0.52) * 0.04;
}
