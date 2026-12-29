import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildShadowMonarchCore,
  buildDungeonGatePortal,
  buildSystemHologramCore,
} from './SoloModels3D';

/**
 * Helper: Build a procedurally sculpted 3D Weapon
 * - Black Clover: Anti-Magic Greatsword (Demon-Slayer style)
 * - Solo Leveling: Kasaka's Venom Fang / Shadow Monarch curved assassin dagger-blade
 */
function buildAntiMagicSword({
  scale = 1,
  edgeColor = 0xff2e4c,
  accentColor = 0xe8be5a,
  slim = false,
  isSolo = false,
}) {
  const sword = new THREE.Group();

  const bladeShape = new THREE.Shape();
  let bladeLen = slim ? 2.65 : 2.75;
  let w = slim ? 0.17 : 0.36;
  let tipStart = bladeLen - (slim ? 0.44 : 0.58);

  if (isSolo) {
    // Sleek, sinister curved Shadow Monarch dagger-blade (Kasaka's Venom Fang style)
    bladeLen = slim ? 2.55 : 2.82;
    w = slim ? 0.15 : 0.22;
    bladeShape.moveTo(-w * 0.72, 0);
    bladeShape.lineTo(w * 0.95, 0);
    bladeShape.lineTo(w * 0.62, bladeLen * 0.18);
    bladeShape.lineTo(w * 1.12, bladeLen * 0.34);
    bladeShape.quadraticCurveTo(w * 1.15, bladeLen * 0.72, 0.14, bladeLen);
    bladeShape.quadraticCurveTo(-w * 0.65, bladeLen * 0.66, -w * 0.92, bladeLen * 0.24);
    bladeShape.closePath();
  } else {
    bladeShape.moveTo(-w, 0);
    bladeShape.lineTo(w, 0);
    bladeShape.lineTo(w * 0.92, tipStart);
    bladeShape.lineTo(0, bladeLen);
    bladeShape.lineTo(-w * 0.92, tipStart);
    bladeShape.closePath();
  }

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: slim ? 0.055 : isSolo ? 0.072 : 0.095,
    bevelEnabled: true,
    bevelThickness: slim ? 0.032 : 0.05,
    bevelSize: slim ? 0.036 : 0.052,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0, slim ? -0.028 : isSolo ? -0.036 : -0.048);

  const bladeMat = new THREE.MeshPhysicalMaterial({
    color: isSolo ? 0x071226 : 0x130d16,
    emissive: isSolo ? 0x06315e : 0x380814,
    emissiveIntensity: isSolo ? 0.92 : 0.72,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
  });
  sword.add(new THREE.Mesh(bladeGeo, bladeMat));

  // Luminous Edge Aura tracing the blade silhouette
  const auraShape = new THREE.Shape();
  if (isSolo) {
    const aw = w + (slim ? 0.065 : 0.095);
    auraShape.moveTo(-aw * 0.78, -0.02);
    auraShape.lineTo(aw * 1.04, -0.02);
    auraShape.lineTo(aw * 0.72, bladeLen * 0.18);
    auraShape.lineTo(aw * 1.24, bladeLen * 0.34);
    auraShape.quadraticCurveTo(aw * 1.28, bladeLen * 0.74, 0.16, bladeLen + 0.19);
    auraShape.quadraticCurveTo(-aw * 0.76, bladeLen * 0.68, -aw * 1.02, bladeLen * 0.24);
    auraShape.closePath();
  } else {
    const aw = w + (slim ? 0.065 : 0.105);
    auraShape.moveTo(-aw, -0.02);
    auraShape.lineTo(aw, -0.02);
    auraShape.lineTo(aw * 0.92, tipStart + 0.03);
    auraShape.lineTo(0, bladeLen + 0.18);
    auraShape.lineTo(-aw * 0.92, tipStart + 0.03);
    auraShape.closePath();
  }

  const auraMat = new THREE.MeshBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: isSolo ? 0.56 : 0.48,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  sword.add(new THREE.Mesh(new THREE.ShapeGeometry(auraShape), auraMat));

  // Blazing Central Energy Spine Vein down the blade
  const spineMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: isSolo ? 2.1 : 1.8,
    metalness: 0.4,
    roughness: 0.16,
  });
  const spineMesh = new THREE.Mesh(
    new THREE.BoxGeometry(slim ? 0.032 : isSolo ? 0.044 : 0.058, bladeLen * 0.72, slim ? 0.14 : 0.19),
    spineMat
  );
  spineMesh.position.set(isSolo ? 0.04 : 0, bladeLen * 0.41, 0);
  if (isSolo) spineMesh.rotation.z = -0.04;
  sword.add(spineMesh);

  // Sculpted Winged Crossguard (Ice Silver / Sapphire in Solo, Antique Gold in Clover)
  const guardMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: isSolo ? 0x0369a1 : 0x8a580a,
    emissiveIntensity: isSolo ? 0.85 : 0.65,
    metalness: 0.92,
    roughness: 0.16,
  });
  const guardMain = new THREE.Mesh(
    new THREE.BoxGeometry(slim ? 0.78 : isSolo ? 1.05 : 1.3, 0.15, 0.26),
    guardMat
  );
  guardMain.position.y = -0.04;
  sword.add(guardMain);

  [-1, 1].forEach((dir) => {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(0.11, slim ? 0.36 : 0.5, 4), guardMat);
    wing.position.set(dir * (slim ? 0.44 : isSolo ? 0.58 : 0.72), isSolo ? 0.12 : 0.06, 0);
    wing.rotation.z = dir * (isSolo ? -0.62 : -0.95);
    sword.add(wing);
  });

  // Glowing Arcane Crystal Core embedded at the guard center
  const gemMat = new THREE.MeshStandardMaterial({
    color: edgeColor,
    emissive: edgeColor,
    emissiveIntensity: 2.35,
    metalness: 0.2,
    roughness: 0.1,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(slim ? 0.12 : 0.16, 0), gemMat);
  gem.position.set(0, -0.04, 0);
  gem.scale.set(1, 1.25, 1.38);
  sword.add(gem);

  // Ribbed Hilt / Grip + Metallic Bands
  const hilt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.088, 0.94, 12),
    new THREE.MeshStandardMaterial({
      color: isSolo ? 0x0c172a : 0x1c1720,
      metalness: 0.38,
      roughness: 0.6,
    })
  );
  hilt.position.y = -0.55;
  sword.add(hilt);

  for (let i = 0; i < 3; i++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.019, 8, 20), guardMat);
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
 * Helper: Build a 3D Layered Magic Circle + Rising Double-Helix Mana Vortex
 * - Black Clover: 5-Pointed Crimson/Gold Five-Leaf Arcane Seal
 * - Solo Leveling: 6-Pointed Electric Blue/Ice-Silver Monarch System Hexagram
 */
function buildArcaneMagicConstruct(isSolo = false) {
  const magic = new THREE.Group();

  const primaryMat = new THREE.MeshStandardMaterial({
    color: isSolo ? 0xbae6fd : 0xe8be5a,
    emissive: isSolo ? 0x0284c7 : 0xc2861a,
    emissiveIntensity: isSolo ? 1.38 : 1.25,
    metalness: 0.86,
    roughness: 0.15,
  });

  const secondaryMat = new THREE.MeshStandardMaterial({
    color: isSolo ? 0x38bdf8 : 0xff2e4c,
    emissive: isSolo ? 0x0ea5e9 : 0xe11d48,
    emissiveIntensity: isSolo ? 1.75 : 1.55,
    metalness: 0.55,
    roughness: 0.18,
  });

  const sealGroup = new THREE.Group();
  sealGroup.add(
    new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.036, 16, 96), primaryMat),
    new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.024, 14, 80), secondaryMat),
    new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.026, 14, 64), primaryMat)
  );

  if (isSolo) {
    // 6-Pointed Shadow Monarch System Hexagram (2 interlocking triangles)
    const hexPts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
      hexPts.push(new THREE.Vector3(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0));
    }
    [
      [0, 2, 4, 0],
      [1, 3, 5, 1],
    ].forEach((tri) => {
      for (let i = 0; i < 3; i++) {
        const curve = new THREE.LineCurve3(hexPts[tri[i]], hexPts[tri[i + 1]]);
        sealGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.024, 8, false), primaryMat));
      }
    });
    hexPts.forEach((pt) => {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), secondaryMat);
      node.position.copy(pt);
      sealGroup.add(node);
    });
  } else {
    // 5-Pointed Arcane Star Seal
    const starPts = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      starPts.push(new THREE.Vector3(Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0));
    }
    const starOrder = [0, 2, 4, 1, 3, 0];
    for (let i = 0; i < 5; i++) {
      const curve = new THREE.LineCurve3(starPts[starOrder[i]], starPts[starOrder[i + 1]]);
      sealGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 2, 0.024, 8, false), primaryMat));
    }
    starPts.forEach((pt) => {
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), secondaryMat);
      node.position.copy(pt);
      sealGroup.add(node);
    });
  }
  magic.add(sealGroup);

  const baseSeal = new THREE.Group();
  const baseOuter = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.026, 12, 96), secondaryMat);
  baseOuter.rotation.x = Math.PI / 2;
  const baseInner = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.02, 12, 72), primaryMat);
  baseInner.rotation.x = Math.PI / 2;
  baseSeal.add(baseOuter, baseInner);
  baseSeal.position.y = -0.34;
  magic.add(baseSeal);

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
        idx === 0 ? secondaryMat : primaryMat
      )
    );
  });
  magic.add(helixGroup);

  const coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), secondaryMat);
  const coreCage = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.66, 0),
    new THREE.MeshBasicMaterial({
      color: isSolo ? 0xbae6fd : 0xe8be5a,
      wireframe: true,
      transparent: true,
      opacity: 0.88,
    })
  );
  magic.add(coreCrystal, coreCage);

  return { group: magic, sealGroup, baseSeal, helixGroup, coreCrystal };
}

/**
 * Full-Viewport 3D WebGL Layer (fixed inset-0, zero container clipping!).
 * Particles, energy rings, shockwaves, and the 3D Weapon / Magic Vortex
 * flow freely across the ENTIRE Home screen without any invisible wall.
 */
export function HoloCore3D({
  coreForm = 'sword',
  animeTheme = 'solo',
  overdriveSignal = 0,
  masteryPercent = 0,
  memoryPercent = 0,
  dailySolved = 0,
  weaknessRanking = [],
  mistakeCount = 0,
  onSlashTriggered,
}) {
  const mountRef = useRef(null);
  const overdriveRef = useRef(0);
  const slashBurstRef = useRef(0);
  const rebuildModelRef = useRef(null);
  const applyThemeRef = useRef(null);
  const themeRef = useRef(animeTheme);
  const slashCallbackRef = useRef(onSlashTriggered);
  const [webglError, setWebglError] = useState(false);

  const liveDataRef = useRef({
    masteryPercent,
    memoryPercent,
    dailySolved,
    weaknessRanking,
    mistakeCount,
  });

  useEffect(() => {
    slashCallbackRef.current = onSlashTriggered;
  }, [onSlashTriggered]);

  useEffect(() => {
    liveDataRef.current = {
      masteryPercent,
      memoryPercent,
      dailySolved,
      weaknessRanking,
      mistakeCount,
    };
  }, [masteryPercent, memoryPercent, dailySolved, weaknessRanking, mistakeCount]);

  // Switch 3D construct & palette cleanly when form or animeTheme changes
  useEffect(() => {
    themeRef.current = animeTheme;
    if (applyThemeRef.current) {
      applyThemeRef.current(animeTheme);
    }
    if (rebuildModelRef.current) {
      overdriveRef.current = Math.max(overdriveRef.current, 0.72);
      slashBurstRef.current = 0.85;
      rebuildModelRef.current(coreForm, animeTheme);
    }
  }, [coreForm, animeTheme]);

  // Trigger ARISE / Devil Union shockwave when external button increments signal
  useEffect(() => {
    if (overdriveSignal > 0) {
      overdriveRef.current = 1.0;
      slashBurstRef.current = 1.0;
    }
  }, [overdriveSignal]);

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

    const getCamParams = (w) => {
      if (w < 640) return { z: 9.0, yOffset: 1.72, scale: 0.6 };
      if (w < 1024) return { z: 7.9, yOffset: 1.4, scale: 0.8 };
      return { z: 6.75, yOffset: 0.14, scale: 0.94 };
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let camParams = getCamParams(width);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0, camParams.z);

    scene.add(new THREE.AmbientLight(0xf1f5f9, 0.65));

    const initialSolo = themeRef.current === 'solo';

    const crimsonLight = new THREE.PointLight(initialSolo ? 0x38bdf8 : 0xff2e4c, 6.0, 32);
    crimsonLight.position.set(-3.6, 2.6, 4.8);
    scene.add(crimsonLight);

    const goldLight = new THREE.PointLight(initialSolo ? 0xbae6fd : 0xe8be5a, 5.0, 30);
    goldLight.position.set(3.8, -2.0, 4.8);
    scene.add(goldLight);

    const rimLight = new THREE.PointLight(0xf8fafc, 3.0, 26);
    rimLight.position.set(0, 3.8, -3.5);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    rootGroup.position.y = camParams.yOffset;
    rootGroup.scale.setScalar(camParams.scale);
    scene.add(rootGroup);

    const modelSlot = new THREE.Group();
    rootGroup.add(modelSlot);
    let activeRefs = {};

    const disposeObject = (obj) => {
      obj.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
    };

    const buildModel = (type, theme = themeRef.current) => {
      const isSolo = theme === 'solo';
      while (modelSlot.children.length > 0) {
        const c = modelSlot.children[0];
        modelSlot.remove(c);
        disposeObject(c);
      }
      activeRefs = {};

      if (isSolo) {
        if (type === 'magic') {
          const gate = buildDungeonGatePortal();
          modelSlot.add(gate.group);
          activeRefs = gate;
        } else if (type === 'twinblade') {
          const sys = buildSystemHologramCore();
          modelSlot.add(sys.group);
          activeRefs = sys;
        } else {
          const monarch = buildShadowMonarchCore();
          modelSlot.add(monarch.group);
          activeRefs = monarch;
        }
        return;
      }

      if (type === 'magic') {
        const constructed = buildArcaneMagicConstruct(false);
        modelSlot.add(constructed.group);
        activeRefs = { type: 'magic', ...constructed };
      } else if (type === 'twinblade') {
        const twinGroup = new THREE.Group();
        const leftBlade = buildAntiMagicSword({
          scale: 0.94,
          edgeColor: 0xff2e4c,
          accentColor: 0xe8be5a,
          slim: true,
          isSolo: false,
        });
        const rightBlade = buildAntiMagicSword({
          scale: 0.94,
          edgeColor: 0xe8be5a,
          accentColor: 0xff2e4c,
          slim: true,
          isSolo: false,
        });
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
        const blade = buildAntiMagicSword({
          scale: 1.02,
          edgeColor: 0xff2e4c,
          accentColor: 0xe8be5a,
          slim: false,
          isSolo: false,
        });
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

    buildModel(coreForm, themeRef.current);
    rebuildModelRef.current = buildModel;

    // 2 Wide Sweeping Halo Rings extending seamlessly into the full viewport
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: initialSolo ? 0xbae6fd : 0xe8be5a,
      emissive: initialSolo ? 0x0284c7 : 0xa16207,
      emissiveIntensity: 0.88,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.024, 14, 108), ring1Mat);
    ring1.rotation.x = Math.PI / 2.25;
    ring1.rotation.y = 0.22;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: initialSolo ? 0x38bdf8 : 0xff2e4c,
      emissive: initialSolo ? 0x0369a1 : 0xb91c1c,
      emissiveIntensity: 0.98,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 0.86,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.36, 0.019, 12, 108), ring2Mat);
    ring2.rotation.x = -Math.PI / 2.8;
    ring2.rotation.y = -0.45;
    rootGroup.add(ring2);

    // 6 Data-Synced Orbiting Accounting Magic Shards
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardGeo = new THREE.OctahedronGeometry(0.145, 0);
    const shardMeshes = Array.from({ length: 6 }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: initialSolo ? 0x38bdf8 : 0xe8be5a,
        emissive: initialSolo ? 0x38bdf8 : 0xe8be5a,
        emissiveIntensity: 0.92,
        metalness: 0.5,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.24, yOffset: (i % 2 === 0 ? 1 : -1) * 0.42 };
      mesh.position.set(Math.cos(angle) * 2.24, mesh.userData.yOffset, Math.sin(angle) * 2.24);
      shardsGroup.add(mesh);
      return mesh;
    });

    // 3D Crescent Slash Arc + Expanding Full-Viewport Shockwave Ring
    const slashArcMat = new THREE.MeshBasicMaterial({
      color: initialSolo ? 0x38bdf8 : 0xff2e4c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const slashArc = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.2, 48, 1, -0.8, 2.2), slashArcMat);
    scene.add(slashArc);

    const shockMat = new THREE.MeshBasicMaterial({
      color: initialSolo ? 0xbae6fd : 0xe8be5a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.36, 64), shockMat);
    scene.add(shockRing);

    // 1) Wide Full-Screen Ethereal Mana Nebula (520 particles spanning entire viewport!)
    const orbitCount = 520;
    const basePositions = new Float32Array(orbitCount * 3);
    const orbitPositions = new Float32Array(orbitCount * 3);
    const orbitColors = new Float32Array(orbitCount * 3);

    const cRed = new THREE.Color(0xff2e4c);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmber = new THREE.Color(0xfb7185);
    const cSky = new THREE.Color(0x38bdf8);
    const cIce = new THREE.Color(0xbae6fd);
    const cSapphire = new THREE.Color(0x0284c7);

    for (let i = 0; i < orbitCount; i++) {
      // Spread wide horizontally across full 16:9 screen so mana floats everywhere!
      const radius = 1.6 + Math.random() * 6.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta) * 1.38;
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.78;
      const z = radius * Math.cos(phi) * 0.85;
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      orbitPositions[i * 3] = x;
      orbitPositions[i * 3 + 1] = y;
      orbitPositions[i * 3 + 2] = z;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(orbitPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(orbitColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.062,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // 2) Full-Screen Forward-Popping Depth Embers (240 particles drifting OUT toward the viewer across entire screen!)
    const streamCount = 240;
    const streamPos = new Float32Array(streamCount * 3);
    const streamCol = new Float32Array(streamCount * 3);
    const streamVel = new Float32Array(streamCount);

    for (let i = 0; i < streamCount; i++) {
      streamPos[i * 3] = (Math.random() - 0.5) * 14.0;
      streamPos[i * 3 + 1] = (Math.random() - 0.5) * 8.2;
      streamPos[i * 3 + 2] = -4.5 + Math.random() * 8.8;
      streamVel[i] = 0.65 + Math.random() * 1.4;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(streamPos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(streamCol, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.072,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const depthStream = new THREE.Points(sGeo, sMat);
    scene.add(depthStream);

    const applyThemeColors = (theme) => {
      const isSolo = theme === 'solo';
      crimsonLight.color.setHex(isSolo ? 0x38bdf8 : 0xff2e4c);
      goldLight.color.setHex(isSolo ? 0xbae6fd : 0xe8be5a);

      ring1Mat.color.setHex(isSolo ? 0xbae6fd : 0xe8be5a);
      ring1Mat.emissive.setHex(isSolo ? 0x0284c7 : 0xa16207);

      ring2Mat.color.setHex(isSolo ? 0x38bdf8 : 0xff2e4c);
      ring2Mat.emissive.setHex(isSolo ? 0x0369a1 : 0xb91c1c);

      slashArcMat.color.setHex(isSolo ? 0x38bdf8 : 0xff2e4c);
      shockMat.color.setHex(isSolo ? 0xbae6fd : 0xe8be5a);

      const pColAttr = pGeo.attributes.color;
      for (let i = 0; i < orbitCount; i++) {
        const pick = isSolo
          ? i % 3 === 0
            ? cSky
            : i % 3 === 1
              ? cIce
              : cSapphire
          : i % 3 === 0
            ? cRed
            : i % 3 === 1
              ? cGold
              : cEmber;
        pColAttr.array[i * 3] = pick.r;
        pColAttr.array[i * 3 + 1] = pick.g;
        pColAttr.array[i * 3 + 2] = pick.b;
      }
      pColAttr.needsUpdate = true;

      const sColAttr = sGeo.attributes.color;
      for (let i = 0; i < streamCount; i++) {
        const pick = isSolo ? (i % 2 === 0 ? cIce : cSky) : i % 2 === 0 ? cGold : cRed;
        sColAttr.array[i * 3] = pick.r;
        sColAttr.array[i * 3 + 1] = pick.g;
        sColAttr.array[i * 3 + 2] = pick.b;
      }
      sColAttr.needsUpdate = true;
    };

    applyThemeColors(themeRef.current);
    applyThemeRef.current = applyThemeColors;

    // Drag-to-Orbit + Tap-to-Slash on open canvas + Full-Viewport Mouse Parallax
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
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      startX = prevX = e.clientX;
      startY = prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      parallax.targetX = ((e.clientX / window.innerWidth) - 0.5) * 0.65;
      parallax.targetY = -((e.clientY / window.innerHeight) - 0.5) * 0.42;

      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velY = dx * 0.0085;
      velX = dy * 0.0085;
      rootGroup.rotation.y += velY;
      rootGroup.rotation.x = Math.max(-1.0, Math.min(1.0, rootGroup.rotation.x + velX));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      const moved = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (moved < 9) {
        slashDir *= -1;
        slashArc.rotation.z = slashDir > 0 ? -0.45 : 2.55;
        slashBurstRef.current = 1.0;
        overdriveRef.current = Math.max(overdriveRef.current, 0.78);
        velY += slashDir * 0.16;
        slashCallbackRef.current?.();
      }
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camParams = getCamParams(width);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      rootGroup.position.y = camParams.yOffset;
      rootGroup.scale.setScalar(camParams.scale);
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    const colGold = new THREE.Color(0xe8be5a);
    const colSoloHealthy = new THREE.Color(0x38bdf8);
    const colAmber = new THREE.Color(0xf59e0b);
    const colCrimson = new THREE.Color(0xff2e4c);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const live = liveDataRef.current;
      const isSoloNow = themeRef.current === 'solo';

      const boost = overdriveRef.current;
      if (overdriveRef.current > 0.001) {
        overdriveRef.current = Math.max(0, overdriveRef.current - dt * 0.92);
      }
      const slash = slashBurstRef.current;
      if (slashBurstRef.current > 0.001) {
        slashBurstRef.current = Math.max(0, slashBurstRef.current - dt * 2.0);
      }

      camera.position.x += (parallax.targetX - camera.position.x) * 0.06;
      camera.position.y += (parallax.targetY - camera.position.y) * 0.06;
      camera.position.z += (camParams.z - boost * 0.5 - camera.position.z) * 0.08;
      camera.lookAt(0, camParams.yOffset * 0.35, 0);

      const masteryFactor = Math.max(0.25, (live.masteryPercent || 0) / 100);
      const dailyFactor = Math.max(0.2, (live.dailySolved || 0) / 10);
      const speedMult = 0.85 + masteryFactor * 0.4 + boost * 4.5;

      if (!dragging) {
        const autoSpin = activeRefs.type === 'solo_gate' ? 0.0018 : 0.0044;
        rootGroup.rotation.y += autoSpin * speedMult + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.91;
        velY *= 0.91;
      }

      modelSlot.position.y = Math.sin(t * 2.0) * 0.14;
      modelSlot.position.z = Math.sin(t * 1.4) * 0.2 + boost * 0.45;

      // Hide generic orbital torus rings on Dungeon Gate & [SYSTEM] Hologram so silhouettes stay razor-clean
      const showOuterRings = !isSoloNow || activeRefs.type === 'solo_monarch';
      ring1.visible = showOuterRings;
      ring2.visible = !isSoloNow;

      if (activeRefs.type === 'solo_monarch') {
        // Lub-dub Black Heartbeat + hovering Gothic Sovereign Crown + rising ARISE tendrils
        const beat = Math.pow(Math.max(0, Math.sin(t * 3.6)), 6) * 0.14 + boost * 0.22;
        activeRefs.heartGroup.scale.setScalar(1 + beat);
        activeRefs.heartGroup.rotation.y += dt * (0.75 + boost * 3.0);
        activeRefs.heartGroup.rotation.x = Math.sin(t * 0.9) * 0.22;
        activeRefs.heartCorona.material.opacity = 0.2 + beat * 1.4;
        activeRefs.crownGroup.rotation.y -= dt * (0.45 + boost * 2.4);
        activeRefs.crownGroup.position.y = 0.84 + Math.sin(t * 2.4) * 0.08 + boost * 0.18;
        activeRefs.zenithGem.rotation.y += dt * 2.6;
        activeRefs.tendrilGroup.rotation.y += dt * (0.95 + boost * 3.6);
        activeRefs.tendrilMat.opacity = Math.min(0.95, 0.46 + Math.sin(t * 3.5) * 0.12 + boost * 0.4);
        activeRefs.wingsGroup.rotation.y -= dt * (0.65 + boost * 2.8);
      } else if (activeRefs.type === 'solo_gate') {
        // Swirling S-Rank Dungeon Gate vortex + zero-gravity floating obsidian monolith debris
        activeRefs.vortexFront.rotation.z -= dt * (1.2 + boost * 5.2);
        activeRefs.vortexBack.rotation.z += dt * (0.85 + boost * 4.0);
        activeRefs.vortexFront.scale.setScalar(1 + Math.sin(t * 3.2) * 0.03 + boost * 0.14);
        activeRefs.tunnelGroup.rotation.z += dt * (0.35 + boost * 1.8);
        activeRefs.rocks.forEach((rock, idx) => {
          const a = rock.userData.angle + t * rock.userData.speed * (1 + boost * 2.4);
          const rad = rock.userData.rad + Math.sin(t * 1.8 + idx) * 0.08 + boost * 0.28;
          rock.position.set(
            Math.cos(a) * rad,
            Math.sin(a) * rad,
            rock.userData.baseZ + Math.cos(t * 2.0 + idx) * 0.12
          );
          rock.rotation.x += dt * (0.7 + idx * 0.08);
          rock.rotation.y += dt * (0.9 + idx * 0.06);
        });
      } else if (activeRefs.type === 'solo_system') {
        // Spinning [SYSTEM] Tesseract + 3 orbiting 3D Holographic Solo Leveling UI Windows
        activeRefs.innerGroup.rotation.x += dt * (0.8 + boost * 3.2);
        activeRefs.innerGroup.rotation.y += dt * (1.1 + boost * 3.6);
        activeRefs.outerGroup.rotation.x -= dt * (0.45 + boost * 2.0);
        activeRefs.outerGroup.rotation.y -= dt * (0.65 + boost * 2.5);
        activeRefs.panelsGroup.rotation.y += dt * (0.38 + boost * 2.2);
        activeRefs.panels.forEach((panel, idx) => {
          const rad = panel.userData.radius + boost * 0.35;
          panel.position.set(
            Math.cos(panel.userData.baseAngle) * rad,
            panel.userData.baseY + Math.sin(t * 2.2 + idx * 2.1) * 0.08,
            Math.sin(panel.userData.baseAngle) * rad
          );
        });
        activeRefs.floorRing.rotation.z -= dt * (0.5 + boost * 2.4);
      } else if (activeRefs.type === 'magic') {
        activeRefs.sealGroup.rotation.z -= dt * (0.45 + boost * 3.0);
        activeRefs.baseSeal.rotation.y += dt * (0.7 + boost * 3.5);
        activeRefs.helixGroup.rotation.y -= dt * (1.25 + boost * 4.0);
        activeRefs.coreCrystal.rotation.y += dt * 1.8;
        activeRefs.coreCrystal.rotation.x += dt * 1.1;
        activeRefs.coreCrystal.scale.setScalar(1 + Math.sin(t * 4) * 0.1 + boost * 0.28);
      } else if (activeRefs.auraMats) {
        const auraPulse = 0.44 + Math.sin(t * 4.2) * 0.14 + boost * 0.48;
        activeRefs.auraMats.forEach((m) => {
          m.opacity = Math.min(0.95, auraPulse);
        });
      }

      ring1Mat.emissiveIntensity = 0.45 + masteryFactor * 0.85 + boost * 1.25;
      ring2Mat.emissiveIntensity = 0.5 + dailyFactor * 0.95 + boost * 1.35;
      ring1.rotation.z += dt * 0.52 * speedMult;
      ring2.rotation.z -= dt * 0.65 * speedMult;

      const ranking = live.weaknessRanking || [];
      const healthyCol = isSoloNow ? colSoloHealthy : colGold;
      shardMeshes.forEach((m, idx) => {
        const topicStat = ranking[idx];
        const acc = topicStat && topicStat.attempted > 0 ? topicStat.accuracy : 80;
        const isWeak = acc < 68;
        const targetColor = acc >= 80 ? healthyCol : acc >= 68 ? colAmber : colCrimson;

        m.material.color.lerp(targetColor, 0.1);
        m.material.emissive.lerp(targetColor, 0.1);
        m.material.emissiveIntensity = isWeak ? 1.35 + Math.sin(t * 6 + idx) * 0.45 : 0.85;
        m.scale.setScalar(isWeak ? 1.28 + Math.sin(t * 5 + idx) * 0.15 : 0.96);

        const a = m.userData.angle + t * (0.46 + idx * 0.03) * (1 + boost * 2.0);
        const rad = m.userData.radius + boost * 0.55;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2.4 + idx) * 0.18,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * (isWeak ? 3.2 : 1.6);
        m.rotation.x += dt * 1.1;
      });

      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.45;
      for (let i = 0; i < orbitCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.14 * speedMult;

      // Full-screen forward-popping embers drifting toward viewer (+Z)
      const sAttr = sGeo.attributes.position;
      const streamSpeed = 1 + boost * 3.8;
      for (let i = 0; i < streamCount; i++) {
        sAttr.array[i * 3 + 2] += dt * streamVel[i] * streamSpeed;
        if (sAttr.array[i * 3 + 2] > camParams.z - 0.5) {
          sAttr.array[i * 3] = (Math.random() - 0.5) * 14.0;
          sAttr.array[i * 3 + 1] = (Math.random() - 0.5) * 8.2;
          sAttr.array[i * 3 + 2] = -4.5 - Math.random() * 1.6;
        }
      }
      sAttr.needsUpdate = true;

      if (slash > 0.02) {
        const p = 1 - slash;
        slashArc.position.y = camParams.yOffset;
        slashArc.scale.setScalar(0.9 + p * 1.7);
        slashArc.rotation.z += dt * 9.5 * slashDir;
        slashArcMat.opacity = slash * 0.94;
        slashArc.lookAt(camera.position);
      } else {
        slashArcMat.opacity = 0;
      }

      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.position.y = camParams.yOffset;
        shockRing.scale.setScalar(1 + progress * 4.2);
        shockMat.opacity = boost * 0.88;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      crimsonLight.intensity = 5.0 + (live.mistakeCount > 0 ? 0.9 : 0) + boost * 6.5;
      goldLight.intensity = 4.0 + masteryFactor * 1.6 + boost * 4.8;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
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

  if (webglError) return null;

  return (
    <div
      ref={mountRef}
      aria-label={
        animeTheme === 'solo'
          ? 'โมเดล 3D จักรพรรดิเงาเต็มหน้าจอ ลากหมุนหรือแตะเพื่อฟัน'
          : 'โมเดล 3D แอนตี้เมจิกเต็มหน้าจอ ลากหมุนหรือแตะเพื่อฟัน'
      }
      className="fixed inset-0 z-[2] w-screen h-screen"
    />
  );
}
