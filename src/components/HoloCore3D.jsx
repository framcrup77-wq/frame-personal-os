import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flame, Sparkles, Rotate3d, Play, Image, Swords } from 'lucide-react';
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

  const w = slim ? 0.16 : 0.34;
  const bladeLen = slim ? 2.55 : 2.65;
  const tipStart = bladeLen - (slim ? 0.42 : 0.56);

  // 1. Wide beveled dark obsidian metallic blade
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-w, 0);
  bladeShape.lineTo(w, 0);
  bladeShape.lineTo(w * 0.92, tipStart);
  bladeShape.lineTo(0, bladeLen);
  bladeShape.lineTo(-w * 0.92, tipStart);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: slim ? 0.05 : 0.09,
    bevelEnabled: true,
    bevelThickness: slim ? 0.03 : 0.055,
    bevelSize: slim ? 0.035 : 0.06,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, slim ? -0.025 : -0.045);

  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: 0x120d14,
    emissive: 0x2a0710,
    emissiveIntensity: 0.55,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
  sword.add(bladeMesh);

  // 2. Luminous Anti-Magic Edge Aura tracing the blade outline
  const auraShape = new THREE.Shape();
  const aw = w + (slim ? 0.055 : 0.085);
  auraShape.moveTo(-aw, -0.02);
  auraShape.lineTo(aw, -0.02);
  auraShape.lineTo(aw * 0.92, tipStart + 0.02);
  auraShape.lineTo(0, bladeLen + 0.14);
  auraShape.lineTo(-aw * 0.92, tipStart + 0.02);
  auraShape.closePath();

  const auraGeo = new THREE.ShapeGeometry(auraShape);
  const auraMat = new THREE.MeshBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  sword.add(auraMesh);

  // 3. Blazing Central Energy Spine Vein down the blade
  const spineGeo = new THREE.BoxGeometry(slim ? 0.03 : 0.055, bladeLen * 0.72, slim ? 0.13 : 0.21);
  const spineMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: 1.6,
    metalness: 0.4,
    roughness: 0.2,
  });
  const spineMesh = new THREE.Mesh(spineGeo, spineMat);
  spineMesh.position.y = bladeLen * 0.4;
  sword.add(spineMesh);

  // 4. Sculpted Winged Crossguard (Antique Gold + Dark Obsidian)
  const guardMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: 0x7a4e08,
    emissiveIntensity: 0.55,
    metalness: 0.92,
    roughness: 0.2,
  });
  const guardMain = new THREE.Mesh(
    new THREE.BoxGeometry(slim ? 0.78 : 1.24, 0.15, 0.26),
    guardMat
  );
  guardMain.position.y = -0.04;
  sword.add(guardMain);

  // Guard side wings angled upward
  [-1, 1].forEach((dir) => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.11, slim ? 0.34 : 0.48, 4), guardMat);
    wing.position.set(dir * (slim ? 0.44 : 0.68), 0.05, 0);
    wing.rotation.z = dir * -0.95;
    sword.add(wing);
  });

  // Glowing Arcane Crystal Core embedded at the guard center
  const gemMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: 2.0,
    metalness: 0.2,
    roughness: 0.1,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(slim ? 0.11 : 0.16, 0), gemMat);
  gem.position.set(0, -0.04, 0);
  gem.scale.set(1, 1.25, 1.35);
  sword.add(gem);

  // 5. Ribbed Hilt / Grip
  const hiltMat = new THREE.MeshStandardMaterial({
    color: 0x1c1720,
    metalness: 0.35,
    roughness: 0.65,
  });
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.088, 0.92, 12), hiltMat);
  hilt.position.y = -0.54;
  sword.add(hilt);

  // Gold grip bands
  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 8, 20), guardMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.28 - i * 0.24;
    sword.add(band);
  }

  // 6. Pommel Ring
  const pommel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 10, 24), guardMat);
  pommel.position.y = -1.1;
  sword.add(pommel);

  // Center the sword vertically so it pivots cleanly around its balance point
  sword.position.y = -0.78 * scale;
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
    emissive: 0xb47b16,
    emissiveIntensity: 1.15,
    metalness: 0.85,
    roughness: 0.18,
  });

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xff2e4c,
    emissive: 0xd91636,
    emissiveIntensity: 1.45,
    metalness: 0.55,
    roughness: 0.2,
  });

  // 1. Main Vertical Arcane Magic Circle Disc (facing viewer with subtle angle)
  const sealGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.035, 16, 96), goldMat);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.022, 14, 80), crimsonMat);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.026, 14, 64), goldMat);
  sealGroup.add(outerRing, midRing, innerRing);

  // 5-Pointed Arcane Star (Pentagram) inscribed inside the Magic Circle
  const starPts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    starPts.push(new THREE.Vector3(Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0));
  }
  const starOrder = [0, 2, 4, 1, 3, 0];
  for (let i = 0; i < 5; i++) {
    const pA = starPts[starOrder[i]];
    const pB = starPts[starOrder[i + 1]];
    const curve = new THREE.LineCurve3(pA, pB);
    const beam = new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.022, 8, false), goldMat);
    sealGroup.add(beam);
  }

  // 5 Glowing Clover-Leaf Rune Nodes at the 5 star vertices
  starPts.forEach((pt) => {
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), crimsonMat);
    node.position.copy(pt);
    sealGroup.add(node);
  });
  magic.add(sealGroup);

  // 2. Second Counter-Rotating Magic Seal Ring (horizontal mana halo)
  const baseSeal = new THREE.Group();
  const baseOuter = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.024, 12, 96), crimsonMat);
  baseOuter.rotation.x = Math.PI / 2;
  const baseInner = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.018, 12, 72), goldMat);
  baseInner.rotation.x = Math.PI / 2;
  baseSeal.add(baseOuter, baseInner);
  baseSeal.position.y = -0.35;
  magic.add(baseSeal);

  // 3. Rising Double-Helix Anti-Magic Energy Ribbons
  const helixGroup = new THREE.Group();
  [0, Math.PI].forEach((offset, idx) => {
    const pts = [];
    for (let s = 0; s <= 40; s++) {
      const u = s / 40;
      const angle = offset + u * Math.PI * 3.5;
      const rad = 0.42 + Math.sin(u * Math.PI) * 0.72;
      pts.push(new THREE.Vector3(Math.cos(angle) * rad, (u - 0.5) * 2.5, Math.sin(angle) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 56, 0.032, 8, false),
      idx === 0 ? crimsonMat : goldMat
    );
    helixGroup.add(tube);
  });
  magic.add(helixGroup);

  // 4. Blazing Center Mana Singularity Crystal
  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crimsonMat);
  const coreCage = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.62, 0),
    new THREE.MeshBasicMaterial({ color: 0xe8be5a, wireframe: true, transparent: true, opacity: 0.85 })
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
  profileName = 'FRAME (เฟรม)',
  totalXP = 0,
  backdropImage = '',
  backdropPos = 'object-center',
  backdropLabel = '',
  backdropIndex = 0,
  backdropTotal = 4,
  onCycleBackdrop,
  onStartDailyQuiz,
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
    overdriveRef.current = 0.65;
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
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.08, width < 480 ? 6.6 : 5.4);

    // Dramatic Black Clover Anti-Magic Lighting
    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.58));

    const crimsonLight = new THREE.PointLight(0xff2e4c, 5.2, 26);
    crimsonLight.position.set(-3.4, 2.5, 4.0);
    scene.add(crimsonLight);

    const goldLight = new THREE.PointLight(0xe8be5a, 4.4, 24);
    goldLight.position.set(3.6, -2.0, 4.0);
    scene.add(goldLight);

    const rimLight = new THREE.PointLight(0xf8fafc, 2.4, 22);
    rimLight.position.set(0, 3.8, -3.5);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Dynamic centerpiece model slot (Sword / Magic Vortex / Twin Blades)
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
        const leftBlade = buildAntiMagicSword({ scale: 0.88, edgeColor: 0xff2e4c, accentColor: 0xe8be5a, slim: true });
        const rightBlade = buildAntiMagicSword({ scale: 0.88, edgeColor: 0xe8be5a, accentColor: 0xff2e4c, slim: true });
        leftBlade.group.rotation.z = 0.52;
        leftBlade.group.position.x = 0.25;
        rightBlade.group.rotation.z = -0.52;
        rightBlade.group.position.x = -0.25;
        rightBlade.group.position.z = 0.14;
        twinGroup.add(leftBlade.group, rightBlade.group);
        modelSlot.add(twinGroup);
        activeRefs = {
          type: 'twinblade',
          group: twinGroup,
          auraMats: [leftBlade.auraMat, rightBlade.auraMat],
        };
      } else {
        // Default: Iconic Anti-Magic Demon-Slayer Greatsword at heroic diagonal levitation
        const swordHolder = new THREE.Group();
        const blade = buildAntiMagicSword({ scale: 0.96, edgeColor: 0xff2e4c, accentColor: 0xe8be5a, slim: false });
        swordHolder.add(blade.group);
        swordHolder.rotation.z = -0.24;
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

    // 2 Orbiting Grimoire Magic Halo Rings around the Sword / Magic
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xe8be5a,
      emissive: 0xa16207,
      emissiveIntensity: 0.78,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.026, 14, 100), ring1Mat);
    ring1.rotation.x = Math.PI / 2.25;
    ring1.rotation.y = 0.22;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xff2e4c,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.9,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 0.85,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.02, 12, 100), ring2Mat);
    ring2.rotation.x = -Math.PI / 2.8;
    ring2.rotation.y = -0.45;
    rootGroup.add(ring2);

    // 6 Data-Synced Orbiting Accounting Magic Shards
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardGeo = new THREE.OctahedronGeometry(0.15, 0);
    const shardMeshes = Array.from({ length: 6 }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe8be5a,
        emissive: 0xe8be5a,
        emissiveIntensity: 0.88,
        metalness: 0.5,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.38, yOffset: (i % 2 === 0 ? 1 : -1) * 0.42 };
      mesh.position.set(Math.cos(angle) * 2.38, mesh.userData.yOffset, Math.sin(angle) * 2.38);
      shardsGroup.add(mesh);
      return mesh;
    });

    // 3D Click/Tap Crescent Anti-Magic Slash Arc + Expanding Shockwave Ring
    const slashArcMat = new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashArc = new THREE.Mesh(
      new THREE.RingGeometry(1.45, 2.05, 48, 1, -0.8, 2.2),
      slashArcMat
    );
    scene.add(slashArc);

    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xe8be5a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.34, 64), shockMat);
    scene.add(shockRing);

    // 3D Swirling Anti-Magic Ember Field (460 particles)
    const particleCount = 460;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cRed = new THREE.Color(0xff2e4c);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmber = new THREE.Color(0xfb7185);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.65 + Math.random() * 3.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = radius * Math.cos(phi);
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const pick = i % 3 === 0 ? cRed : i % 3 === 1 ? cGold : cEmber;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.056,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Drag-to-Orbit + Tap-to-Slash 3D Interaction
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;
    let slashDir = 1;

    const onPointerDown = (e) => {
      dragging = true;
      startX = prevX = e.clientX;
      startY = prevY = e.clientY;
    };
    const onPointerMove = (e) => {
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
      // Short click/tap on the 3D Sword/Magic unleashes a 3D Slash & Mana Shockwave!
      if (moved < 9) {
        sfx.lock();
        slashDir *= -1;
        slashArc.rotation.z = slashDir > 0 ? -0.45 : 2.55;
        slashBurstRef.current = 1.0;
        overdriveRef.current = Math.max(overdriveRef.current, 0.72);
        velY += slashDir * 0.14;
      }
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'pointer';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.position.z = w < 480 ? 6.6 : 5.4;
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

      const masteryFactor = Math.max(0.25, (live.masteryPercent || 0) / 100);
      const dailyFactor = Math.max(0.2, (live.dailySolved || 0) / 10);
      const speedMult = 0.85 + masteryFactor * 0.4 + boost * 4.5;

      if (!dragging) {
        rootGroup.rotation.y += 0.0042 * speedMult + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.91;
        velY *= 0.91;
      }

      // Levitation & mode-specific animation
      modelSlot.position.y = Math.sin(t * 2.1) * 0.14;
      if (activeRefs.type === 'magic') {
        activeRefs.sealGroup.rotation.z -= dt * (0.45 + boost * 3.0);
        activeRefs.baseSeal.rotation.y += dt * (0.7 + boost * 3.5);
        activeRefs.helixGroup.rotation.y -= dt * (1.25 + boost * 4.0);
        activeRefs.coreCrystal.rotation.y += dt * 1.8;
        activeRefs.coreCrystal.rotation.x += dt * 1.1;
        activeRefs.coreCrystal.scale.setScalar(1 + Math.sin(t * 4) * 0.1 + boost * 0.28);
      } else if (activeRefs.auraMats) {
        const auraPulse = 0.36 + Math.sin(t * 4.2) * 0.14 + boost * 0.45;
        activeRefs.auraMats.forEach((m) => {
          m.opacity = Math.min(0.95, auraPulse);
        });
      }

      // Orbiting magic halo rings
      ring1Mat.emissiveIntensity = 0.4 + masteryFactor * 0.85 + boost * 1.2;
      ring2Mat.emissiveIntensity = 0.45 + dailyFactor * 0.95 + boost * 1.3;
      ring1.rotation.z += dt * 0.52 * speedMult;
      ring2.rotation.z -= dt * 0.65 * speedMult;

      // Sync the 6 orbiting shards directly to the 6 Accounting Topics
      const ranking = live.weaknessRanking || [];
      shardMeshes.forEach((m, idx) => {
        const topicStat = ranking[idx];
        const acc = topicStat && topicStat.attempted > 0 ? topicStat.accuracy : 80;
        const isWeak = acc < 68;
        const targetColor = acc >= 80 ? colGold : acc >= 68 ? colAmber : colCrimson;

        m.material.color.lerp(targetColor, 0.1);
        m.material.emissive.lerp(targetColor, 0.1);
        m.material.emissiveIntensity = isWeak ? 1.3 + Math.sin(t * 6 + idx) * 0.45 : 0.78;
        m.scale.setScalar(isWeak ? 1.28 + Math.sin(t * 5 + idx) * 0.15 : 0.94);

        const a = m.userData.angle + t * (0.45 + idx * 0.03) * (1 + boost * 2.0);
        const rad = m.userData.radius + boost * 0.5;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2.4 + idx) * 0.18,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * (isWeak ? 3.2 : 1.6);
        m.rotation.x += dt * 1.1;
      });

      // Ember expansion on slash/overdrive
      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.48;
      for (let i = 0; i < particleCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.18 * speedMult;

      // 3D Crescent Slash Arc sweep on tap/click
      if (slash > 0.02) {
        const p = 1 - slash;
        slashArc.scale.setScalar(0.85 + p * 1.35);
        slashArc.rotation.z += dt * 9.5 * slashDir;
        slashArcMat.opacity = slash * 0.92;
        slashArc.lookAt(camera.position);
      } else {
        slashArcMat.opacity = 0;
      }

      // Expanding Shockwave Ring
      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.scale.setScalar(1 + progress * 3.2);
        shockMat.opacity = boost * 0.85;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      crimsonLight.intensity = 4.4 + (live.mistakeCount > 0 ? 0.9 : 0) + boost * 6.5;
      goldLight.intensity = 3.4 + masteryFactor * 1.6 + boost * 4.8;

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
      ring1Mat.dispose();
      ring2Mat.dispose();
      slashArcMat.dispose();
      shockMat.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative min-h-[430px] sm:min-h-[490px] lg:min-h-[540px] glass-card-gold overflow-hidden flex flex-col justify-between p-4 sm:p-6">
      {/* Soft Atmospheric Black Clover Backdrop behind the 3D Stage */}
      {backdropImage && (
        <img
          src={backdropImage}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none select-none absolute inset-0 w-full h-full object-cover ${backdropPos} opacity-25 transition-all duration-500`}
        />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 46, 76, 0.20) 0%, rgba(10, 8, 15, 0.72) 52%, rgba(6, 6, 10, 0.94) 100%)',
        }}
      />

      {/* Minimal Top Bar inside 3D Centerpiece */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff2e4c] animate-pulse" />
          <h1 className="text-sm sm:text-base font-bold text-white tracking-wide">
            {profileName}
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/35 font-mono text-xs font-bold text-amber-200 tabular-nums">
            {totalXP} XP
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onCycleBackdrop && (
            <button
              type="button"
              onClick={onCycleBackdrop}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 hover:bg-black/80 border border-amber-300/30 text-[11px] font-medium text-amber-200 transition-colors"
              title={`ฉากหลัง: ${backdropLabel}`}
            >
              <Image className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span className="hidden sm:inline">{backdropLabel}</span>
              <span className="font-mono">({backdropIndex + 1}/{backdropTotal})</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 border border-white/15 text-[11px] text-slate-200">
            <Rotate3d className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
            <span>แตะเพื่อฟัน · หมุน 360°</span>
          </span>
        </div>
      </div>

      {/* HUGE CENTERED 3D ANTI-MAGIC SWORD / MAGIC POWER STAGE */}
      <div className="relative flex-1 min-h-[290px] sm:min-h-[340px] lg:min-h-[385px] w-full my-1">
        {webglError ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            อุปกรณ์ไม่รองรับ WebGL 3D
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full min-h-[290px] sm:min-h-[340px] lg:min-h-[385px]" />
        )}

        {/* Floating Live Telemetry Pills */}
        <div className="pointer-events-none absolute bottom-1 inset-x-0 flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-amber-300/40 font-mono text-xs text-amber-200 font-semibold">
              แม่นยำ {masteryPercent}%
            </span>
            <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-rose-400/40 font-mono text-xs text-rose-200 font-semibold">
              ความจำ {memoryPercent}%
            </span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-xs text-slate-200">
            <Swords className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.8} />
            <span>6 ผลึก = 6 หมวดบัญชีขั้นต้น</span>
          </span>
        </div>
      </div>

      {/* Clean Bottom Controls + Primary Daily Quiz CTA */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-white/10">
        <div className="flex flex-wrap items-center gap-1.5">
          {CORE_FORMS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => switchForm(f.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                coreForm === f.id
                  ? 'bg-rose-500/25 border-rose-400/60 text-rose-100'
                  : 'bg-black/45 border-white/12 text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              {f.label}
            </button>
          ))}

          <button
            type="button"
            onClick={triggerOverdrive}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all active:scale-95 ${
              overdriveActive
                ? 'bg-[#be123c] text-white border-amber-200'
                : 'bg-rose-600/25 hover:bg-rose-600/40 border-rose-400/50 text-rose-100'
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

        {onStartDailyQuiz && (
          <button
            type="button"
            onClick={() => {
              sfx.lock();
              onStartDailyQuiz();
            }}
            className="min-h-[42px] px-5 py-2 rounded-xl hud-btn-solid text-xs sm:text-sm inline-flex items-center gap-2"
          >
            <Play className="w-4 h-4" strokeWidth={2} />
            <span>เริ่มควิซวันนี้ ({dailySolved}/10)</span>
          </button>
        )}
      </div>
    </section>
  );
}
