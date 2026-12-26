import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flame, Sparkles } from 'lucide-react';
import { sfx } from '../utils/sfx';

const CORE_FORMS = [
  { id: 'sword', label: 'ดาบแอนตี้เมจิก' },
  { id: 'magic', label: 'พลังเวทกรีมัวร์' },
  { id: 'twinblade', label: 'ดาบคู่เดวิล' },
];

/**
 * Helper: Build a procedurally sculpted 3D Anti-Magic Greatsword (Demon-Slayer style)
 */
function buildAntiMagicSword({ scale = 1, edgeColor = 0xff2e4c, accentColor = 0xe8be5a, slim = false }) {
  const sword = new THREE.Group();

  const w = slim ? 0.17 : 0.36;
  const bladeLen = slim ? 2.65 : 2.75;
  const tipStart = bladeLen - (slim ? 0.44 : 0.58);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-w, 0);
  bladeShape.lineTo(w, 0);
  bladeShape.lineTo(w * 0.92, tipStart);
  bladeShape.lineTo(0, bladeLen);
  bladeShape.lineTo(-w * 0.92, tipStart);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: slim ? 0.055 : 0.095,
    bevelEnabled: true,
    bevelThickness: slim ? 0.032 : 0.06,
    bevelSize: slim ? 0.038 : 0.065,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, slim ? -0.028 : -0.048);

  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: 0x130d16,
    emissive: 0x380814,
    emissiveIntensity: 0.68,
    metalness: 0.9,
    roughness: 0.16,
    clearcoat: 1.0,
  });
  sword.add(new THREE.Mesh(bladeGeo, bladeMat));

  // Luminous Anti-Magic Edge Aura tracing the blade outline
  const auraShape = new THREE.Shape();
  const aw = w + (slim ? 0.065 : 0.105);
  auraShape.moveTo(-aw, -0.02);
  auraShape.lineTo(aw, -0.02);
  auraShape.lineTo(aw * 0.92, tipStart + 0.03);
  auraShape.lineTo(0, bladeLen + 0.18);
  auraShape.lineTo(-aw * 0.92, tipStart + 0.03);
  auraShape.closePath();

  const auraMat = new THREE.MeshBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  sword.add(new THREE.Mesh(new THREE.ShapeGeometry(auraShape), auraMat));

  // Blazing Central Energy Spine Vein down the blade
  const spineMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: 1.75,
    metalness: 0.4,
    roughness: 0.18,
  });
  const spineMesh = new THREE.Mesh(
    new THREE.BoxGeometry(slim ? 0.032 : 0.058, bladeLen * 0.74, slim ? 0.14 : 0.22),
    spineMat
  );
  spineMesh.position.y = bladeLen * 0.41;
  sword.add(spineMesh);

  // Sculpted Winged Crossguard (Antique Gold)
  const guardMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: 0x8a580a,
    emissiveIntensity: 0.65,
    metalness: 0.92,
    roughness: 0.18,
  });
  const guardMain = new THREE.Mesh(new THREE.BoxGeometry(slim ? 0.82 : 1.3, 0.16, 0.28), guardMat);
  guardMain.position.y = -0.04;
  sword.add(guardMain);

  [-1, 1].forEach((dir) => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.12, slim ? 0.36 : 0.52, 4), guardMat);
    wing.position.set(dir * (slim ? 0.46 : 0.72), 0.06, 0);
    wing.rotation.z = dir * -0.95;
    sword.add(wing);
  });

  // Glowing Arcane Crystal Core embedded at the guard center
  const gemMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: 2.2,
    metalness: 0.2,
    roughness: 0.1,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(slim ? 0.12 : 0.17, 0), gemMat);
  gem.position.set(0, -0.04, 0);
  gem.scale.set(1, 1.25, 1.38);
  sword.add(gem);

  // Ribbed Hilt / Grip + Gold Bands
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.09, 0.94, 12),
    new THREE.MeshStandardMaterial({ color: 0x1c1720, metalness: 0.35, roughness: 0.65 })
  );
  hilt.position.y = -0.55;
  sword.add(hilt);

  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.019, 8, 20), guardMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.28 - i * 0.24;
    sword.add(band);
  }

  // Pommel Ring
  const pommel = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.034, 10, 24), guardMat);
  pommel.position.y = -1.12;
  sword.add(pommel);

  sword.position.y = -0.8 * scale;
  sword.scale.setScalar(scale);

  return { group: sword, auraMat, spineMat, gemMat };
}

/**
 * Helper: Build a 3D Layered Arcane Magic Circle + Rising Double-Helix Mana Vortex
 */
function buildArcaneMagicConstruct() {
  const magic = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe8be5a,
    emissive: 0xc2861a,
    emissiveIntensity: 1.25,
    metalness: 0.85,
    roughness: 0.16,
  });

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xff2e4c,
    emissive: 0xe11d48,
    emissiveIntensity: 1.55,
    metalness: 0.55,
    roughness: 0.18,
  });

  const sealGroup = new THREE.Group();
  sealGroup.add(
    new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.036, 16, 96), goldMat),
    new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.024, 14, 80), crimsonMat),
    new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.026, 14, 64), goldMat)
  );

  // 5-Pointed Arcane Star Seal
  const starPts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    starPts.push(new THREE.Vector3(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0));
  }
  const starOrder = [0, 2, 4, 1, 3, 0];
  for (let i = 0; i < 5; i++) {
    const curve = new THREE.LineCurve3(starPts[starOrder[i]], starPts[starOrder[i + 1]]);
    sealGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.024, 8, false), goldMat));
  }
  starPts.forEach((pt) => {
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), crimsonMat);
    node.position.copy(pt);
    sealGroup.add(node);
  });
  magic.add(sealGroup);

  // Horizontal counter-rotating mana halo
  const baseSeal = new THREE.Group();
  const baseOuter = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.026, 12, 96), crimsonMat);
  baseOuter.rotation.x = Math.PI / 2;
  const baseInner = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.02, 12, 72), goldMat);
  baseInner.rotation.x = Math.PI / 2;
  baseSeal.add(baseOuter, baseInner);
  baseSeal.position.y = -0.34;
  magic.add(baseSeal);

  // Rising Double-Helix Energy Ribbons
  const helixGroup = new THREE.Group();
  [0, Math.PI].forEach((offset, idx) => {
    const pts = [];
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const angle = offset + u * Math.PI * 3.5;
      const rad = 0.44 + Math.sin(u * Math.PI) * 0.76;
      pts.push(new THREE.Vector3(Math.cos(angle) * rad, (u - 0.5) * 2.6, Math.sin(angle) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    helixGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 56, 0.034, 8, false),
        idx === 0 ? crimsonMat : goldMat
      )
    );
  });
  magic.add(helixGroup);

  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), crimsonMat);
  const coreCage = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.66, 0),
    new THREE.MeshBasicMaterial({ color: 0xe8be5a, wireframe: true, transparent: true, opacity: 0.88 })
  );
  magic.add(coreCrystal, coreCage);

  return { group: magic, sealGroup, baseSeal, helixGroup, coreCrystal };
}

export function HoloCore3D({
  masteryPercent = 0,
  memoryPercent = 0,
  dailySolved = 0,
  weaknessRanking = [],
  mistakeCount = 0,
}) {
  const mountRef = useRef(null);
  const overdriveRef = useRef(0);
  const slashBurstRef = useRef(0);
  const formRef = useRef('sword');
  const rebuildModelRef = useRef(null);

  const liveDataRef = useRef({
    masteryPercent,
    memoryPercent,
    dailySolved,
    weaknessRanking,
    mistakeCount,
  });

  useEffect(() => {
    liveDataRef.current = {
      masteryPercent,
      memoryPercent,
      dailySolved,
      weaknessRanking,
      mistakeCount,
    };
  }, [masteryPercent, memoryPercent, dailySolved, weaknessRanking, mistakeCount]);

  const [coreForm, setCoreForm] = useState('sword');
  const [overdriveActive, setOverdriveActive] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const triggerOverdrive = () => {
    sfx.correct();
    overdriveRef.current = 1.0;
    slashBurstRef.current = 1.0;
    setOverdriveActive(true);
    setTimeout(() => setOverdriveActive(false), 1150);
  };

  const switchForm = (nextForm) => {
    sfx.lock();
    setCoreForm(nextForm);
    formRef.current = nextForm;
    overdriveRef.current = 0.7;
    slashBurstRef.current = 0.85;
    rebuildModelRef.current?.(nextForm);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    const getBaseCamZ = (w) => (w < 440 ? 6.1 : w < 640 ? 5.3 : 4.75);
    let baseCamZ = getBaseCamZ(width);
    camera.position.set(0, 0.06, baseCamZ);

    // Rich Anti-Magic Studio Lighting
    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.62));

    const crimsonLight = new THREE.PointLight(0xff2e4c, 5.8, 28);
    crimsonLight.position.set(-3.2, 2.4, 4.4);
    scene.add(crimsonLight);

    const goldLight = new THREE.PointLight(0xe8be5a, 4.8, 26);
    goldLight.position.set(3.4, -2.0, 4.4);
    scene.add(goldLight);

    const rimLight = new THREE.PointLight(0xf8fafc, 2.8, 22);
    rimLight.position.set(0, 3.6, -3.2);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const modelSlot = new THREE.Group();
    rootGroup.add(modelSlot);
    let activeRefs = {};

    const disposeObject = (obj) => {
      obj.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
          else child.material.dispose();
        }
      });
    };

    const buildModel = (type) => {
      while (modelSlot.children.length > 0) {
        const c = modelSlot.children[0];
        modelSlot.remove(c);
        disposeObject(c);
      }
      activeRefs = {};

      if (type === 'magic') {
        const constructed = buildArcaneMagicConstruct();
        modelSlot.add(constructed.group);
        activeRefs = { type: 'magic', ...constructed };
      } else if (type === 'twinblade') {
        const twinGroup = new THREE.Group();
        const leftBlade = buildAntiMagicSword({ scale: 0.92, edgeColor: 0xff2e4c, accentColor: 0xe8be5a, slim: true });
        const rightBlade = buildAntiMagicSword({ scale: 0.92, edgeColor: 0xe8be5a, accentColor: 0xff2e4c, slim: true });
        leftBlade.group.rotation.z = 0.5;
        leftBlade.group.position.x = 0.26;
        rightBlade.group.rotation.z = -0.5;
        rightBlade.group.position.x = -0.26;
        rightBlade.group.position.z = 0.16;
        twinGroup.add(leftBlade.group, rightBlade.group);
        modelSlot.add(twinGroup);
        activeRefs = {
          type: 'twinblade',
          group: twinGroup,
          auraMats: [leftBlade.auraMat, rightBlade.auraMat],
        };
      } else {
        const swordHolder = new THREE.Group();
        const blade = buildAntiMagicSword({ scale: 1.0, edgeColor: 0xff2e4c, accentColor: 0xe8be5a, slim: false });
        swordHolder.add(blade.group);
        swordHolder.rotation.z = -0.22;
        modelSlot.add(swordHolder);
        activeRefs = {
          type: 'sword',
          group: swordHolder,
          auraMats: [blade.auraMat],
        };
      }
    };

    buildModel(formRef.current);
    rebuildModelRef.current = buildModel;

    // 2 Wide Orbiting Ethereal Halo Rings
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xe8be5a,
      emissive: 0xa16207,
      emissiveIntensity: 0.85,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.025, 14, 100), ring1Mat);
    ring1.rotation.x = Math.PI / 2.25;
    ring1.rotation.y = 0.22;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xff2e4c,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.95,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 0.85,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.02, 12, 100), ring2Mat);
    ring2.rotation.x = -Math.PI / 2.8;
    ring2.rotation.y = -0.45;
    rootGroup.add(ring2);

    // 6 Data-Synced Orbiting Accounting Magic Shards
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardGeo = new THREE.OctahedronGeometry(0.155, 0);
    const shardMeshes = Array.from({ length: 6 }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe8be5a,
        emissive: 0xe8be5a,
        emissiveIntensity: 0.92,
        metalness: 0.5,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.38, yOffset: (i % 2 === 0 ? 1 : -1) * 0.44 };
      mesh.position.set(Math.cos(angle) * 2.38, mesh.userData.yOffset, Math.sin(angle) * 2.38);
      shardsGroup.add(mesh);
      return mesh;
    });

    // 3D Crescent Anti-Magic Slash Arc + Expanding Shockwave Ring
    const slashArcMat = new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashArc = new THREE.Mesh(new THREE.RingGeometry(1.45, 2.1, 48, 1, -0.8, 2.2), slashArcMat);
    scene.add(slashArc);

    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xe8be5a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.35, 64), shockMat);
    scene.add(shockRing);

    // 1) Orbiting Ethereal Nebula Embers (320 particles)
    const orbitCount = 320;
    const basePositions = new Float32Array(orbitCount * 3);
    const orbitPositions = new Float32Array(orbitCount * 3);
    const orbitColors = new Float32Array(orbitCount * 3);
    const cRed = new THREE.Color(0xff2e4c);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmber = new THREE.Color(0xfb7185);

    for (let i = 0; i < orbitCount; i++) {
      const radius = 1.55 + Math.random() * 3.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.74;
      const z = radius * Math.cos(phi);
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      orbitPositions[i * 3] = x;
      orbitPositions[i * 3 + 1] = y;
      orbitPositions[i * 3 + 2] = z;

      const pick = i % 3 === 0 ? cRed : i % 3 === 1 ? cGold : cEmber;
      orbitColors[i * 3] = pick.r;
      orbitColors[i * 3 + 1] = pick.g;
      orbitColors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(orbitPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(orbitColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // 2) Forward-Popping Depth Embers (160 particles flying OUT toward the viewer!)
    const streamCount = 160;
    const streamPos = new Float32Array(streamCount * 3);
    const streamCol = new Float32Array(streamCount * 3);
    const streamVel = new Float32Array(streamCount);

    for (let i = 0; i < streamCount; i++) {
      const spread = 0.5 + Math.random() * 3.1;
      const a = Math.random() * Math.PI * 2;
      streamPos[i * 3] = Math.cos(a) * spread;
      streamPos[i * 3 + 1] = Math.sin(a) * spread * 0.85;
      streamPos[i * 3 + 2] = -3.8 + Math.random() * 7.2;
      streamVel[i] = 0.7 + Math.random() * 1.45;
      const pick = i % 2 === 0 ? cGold : cRed;
      streamCol[i * 3] = pick.r;
      streamCol[i * 3 + 1] = pick.g;
      streamCol[i * 3 + 2] = pick.b;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(streamCol, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.072,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const depthStream = new THREE.Points(sGeo, sMat);
    scene.add(depthStream);

    // Drag-to-Orbit + Tap-to-Slash + Subtle Viewport Mouse Parallax
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;
    let slashDir = 1;
    const parallax = { targetX: 0, targetY: 0 };

    const onPointerDown = (e) => {
      dragging = true;
      startX = prevX = e.clientX;
      startY = prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      // Gentle holographic camera parallax across viewport
      parallax.targetX = ((e.clientX / window.innerWidth) - 0.5) * 0.55;
      parallax.targetY = -((e.clientY / window.innerHeight) - 0.5) * 0.36;

      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velY = dx * 0.009;
      velX = dy * 0.009;
      rootGroup.rotation.y += velY;
      rootGroup.rotation.x = Math.max(-1.05, Math.min(1.05, rootGroup.rotation.x + velX));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      const moved = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (moved < 9) {
        sfx.lock();
        slashDir *= -1;
        slashArc.rotation.z = slashDir > 0 ? -0.45 : 2.55;
        slashBurstRef.current = 1.0;
        overdriveRef.current = Math.max(overdriveRef.current, 0.78);
        velY += slashDir * 0.16;
      }
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'pointer';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      baseCamZ = getBaseCamZ(w);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const colGold = new THREE.Color(0xe8be5a);
    const colAmber = new THREE.Color(0xf59e0b);
    const colCrimson = new THREE.Color(0xff2e4c);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const live = liveDataRef.current;

      const boost = overdriveRef.current;
      if (overdriveRef.current > 0.001) {
        overdriveRef.current = Math.max(0, overdriveRef.current - dt * 0.92);
      }
      const slash = slashBurstRef.current;
      if (slashBurstRef.current > 0.001) {
        slashBurstRef.current = Math.max(0, slashBurstRef.current - dt * 2.1);
      }

      // Smooth holographic parallax camera follow
      camera.position.x += (parallax.targetX - camera.position.x) * 0.06;
      camera.position.y += (0.06 + parallax.targetY - camera.position.y) * 0.06;
      camera.position.z += (baseCamZ - boost * 0.45 - camera.position.z) * 0.08;
      camera.lookAt(0, 0, 0);

      const masteryFactor = Math.max(0.25, (live.masteryPercent || 0) / 100);
      const dailyFactor = Math.max(0.2, (live.dailySolved || 0) / 10);
      const speedMult = 0.85 + masteryFactor * 0.4 + boost * 4.5;

      if (!dragging) {
        rootGroup.rotation.y += 0.0044 * speedMult + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.91;
        velY *= 0.91;
      }

      // Ethereal levitation + subtle forward depth pop
      modelSlot.position.y = Math.sin(t * 2.0) * 0.16;
      modelSlot.position.z = Math.sin(t * 1.4) * 0.22 + boost * 0.42;

      if (activeRefs.type === 'magic') {
        activeRefs.sealGroup.rotation.z -= dt * (0.45 + boost * 3.0);
        activeRefs.baseSeal.rotation.y += dt * (0.7 + boost * 3.5);
        activeRefs.helixGroup.rotation.y -= dt * (1.25 + boost * 4.0);
        activeRefs.coreCrystal.rotation.y += dt * 1.8;
        activeRefs.coreCrystal.rotation.x += dt * 1.1;
        activeRefs.coreCrystal.scale.setScalar(1 + Math.sin(t * 4) * 0.1 + boost * 0.28);
      } else if (activeRefs.auraMats) {
        const auraPulse = 0.4 + Math.sin(t * 4.2) * 0.14 + boost * 0.48;
        activeRefs.auraMats.forEach((m) => {
          m.opacity = Math.min(0.95, auraPulse);
        });
      }

      ring1Mat.emissiveIntensity = 0.45 + masteryFactor * 0.85 + boost * 1.25;
      ring2Mat.emissiveIntensity = 0.5 + dailyFactor * 0.95 + boost * 1.35;
      ring1.rotation.z += dt * 0.52 * speedMult;
      ring2.rotation.z -= dt * 0.65 * speedMult;

      const ranking = live.weaknessRanking || [];
      shardMeshes.forEach((m, idx) => {
        const topicStat = ranking[idx];
        const acc = topicStat && topicStat.attempted > 0 ? topicStat.accuracy : 80;
        const isWeak = acc < 68;
        const targetColor = acc >= 80 ? colGold : acc >= 68 ? colAmber : colCrimson;

        m.material.color.lerp(targetColor, 0.1);
        m.material.emissive.lerp(targetColor, 0.1);
        m.material.emissiveIntensity = isWeak ? 1.35 + Math.sin(t * 6 + idx) * 0.45 : 0.82;
        m.scale.setScalar(isWeak ? 1.28 + Math.sin(t * 5 + idx) * 0.15 : 0.96);

        const a = m.userData.angle + t * (0.46 + idx * 0.03) * (1 + boost * 2.0);
        const rad = m.userData.radius + boost * 0.52;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2.4 + idx) * 0.18,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * (isWeak ? 3.2 : 1.6);
        m.rotation.x += dt * 1.1;
      });

      // Orbiting nebula expansion
      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.5;
      for (let i = 0; i < orbitCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.18 * speedMult;

      // Forward-popping depth stream flying OUT toward the camera (+Z)
      const sAttr = sGeo.attributes.position;
      const streamSpeed = 1 + boost * 3.8;
      for (let i = 0; i < streamCount; i++) {
        sAttr.array[i * 3 + 2] += dt * streamVel[i] * streamSpeed;
        if (sAttr.array[i * 3 + 2] > baseCamZ - 0.6) {
          const spread = 0.55 + Math.random() * 2.9;
          const a = Math.random() * Math.PI * 2;
          sAttr.array[i * 3] = Math.cos(a) * spread;
          sAttr.array[i * 3 + 1] = Math.sin(a) * spread * 0.85;
          sAttr.array[i * 3 + 2] = -3.8 - Math.random() * 1.5;
        }
      }
      sAttr.needsUpdate = true;

      if (slash > 0.02) {
        const p = 1 - slash;
        slashArc.scale.setScalar(0.85 + p * 1.4);
        slashArc.rotation.z += dt * 9.5 * slashDir;
        slashArcMat.opacity = slash * 0.94;
        slashArc.lookAt(camera.position);
      } else {
        slashArcMat.opacity = 0;
      }

      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.scale.setScalar(1 + progress * 3.4);
        shockMat.opacity = boost * 0.88;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      crimsonLight.intensity = 4.8 + (live.mistakeCount > 0 ? 0.9 : 0) + boost * 6.5;
      goldLight.intensity = 3.8 + masteryFactor * 1.6 + boost * 4.8;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      disposeObject(modelSlot);
      shardGeo.dispose();
      shardMeshes.forEach((m) => m.material.dispose());
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      slashArc.geometry.dispose();
      shockRing.geometry.dispose();
      pGeo.dispose();
      sGeo.dispose();
      ring1Mat.dispose();
      ring2Mat.dispose();
      slashArcMat.dispose();
      shockMat.dispose();
      pMat.dispose();
      sMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {/* Soft Ethereal Feathered Volumetric Mist Halo (ZERO box edge!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-[340px] h-[340px] sm:w-[460px] sm:h-[460px] lg:w-[540px] lg:h-[540px] rounded-full blur-3xl opacity-85"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 46, 76, 0.24) 0%, rgba(232, 190, 90, 0.13) 40%, transparent 72%)',
        }}
      />

      {/* Frameless Floating 3D WebGL Stage */}
      <div className="relative z-10 w-full h-[380px] sm:h-[450px] lg:h-[540px]">
        {webglError ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            อุปกรณ์ไม่รองรับ WebGL 3D
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" />
        )}
      </div>

      {/* Whisper-Light Floating Mode Switcher (borderless, ethereal) */}
      <div className="relative z-10 -mt-2 flex flex-wrap items-center justify-center gap-2">
        {CORE_FORMS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => switchForm(f.id)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              coreForm === f.id
                ? 'bg-rose-500/25 text-white ring-1 ring-amber-300/45'
                : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.09]'
            }`}
          >
            {f.label}
          </button>
        ))}

        <button
          type="button"
          onClick={triggerOverdrive}
          className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all active:scale-95 ${
            overdriveActive
              ? 'bg-[#be123c] text-white'
              : 'bg-rose-600/25 hover:bg-rose-600/40 text-rose-100'
          }`}
        >
          {overdriveActive ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
          ) : (
            <Flame className="w-3.5 h-3.5" strokeWidth={2} />
          )}
          <span>DEVIL UNION</span>
        </button>
      </div>
    </div>
  );
}
