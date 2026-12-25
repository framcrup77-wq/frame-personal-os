import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flame, Sparkles, Rotate3d } from 'lucide-react';
import { sfx } from '../utils/sfx';

const CORE_FORMS = [
  { id: 'antimagic', label: 'แอนตี้เมจิก' },
  { id: 'grimoire', label: 'วงแหวนกรีมัวร์' },
  { id: 'fiveleaf', label: 'ผลึก 5 แฉก' },
];

export function HoloCore3D({ masteryPercent = 76 }) {
  const mountRef = useRef(null);
  const overdriveRef = useRef(0);
  const formRef = useRef('antimagic');
  const rebuildCoreRef = useRef(null);

  const [coreForm, setCoreForm] = useState('antimagic');
  const [overdriveActive, setOverdriveActive] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const triggerOverdrive = () => {
    sfx.correct();
    overdriveRef.current = 1.0;
    setOverdriveActive(true);
    setTimeout(() => setOverdriveActive(false), 1150);
  };

  const switchForm = (nextForm) => {
    sfx.lock();
    setCoreForm(nextForm);
    formRef.current = nextForm;
    overdriveRef.current = 0.6;
    rebuildCoreRef.current?.(nextForm);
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

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 260;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 6.2);

    // Black Clover Devil Union Lighting — Blazing Crimson + Antique Gold + Storm Steel
    const ambient = new THREE.AmbientLight(0xf1f5f9, 0.45);
    scene.add(ambient);

    const crimsonLight = new THREE.PointLight(0xff2a3c, 4.2, 24);
    crimsonLight.position.set(-3.4, 2.6, 3.8);
    scene.add(crimsonLight);

    const goldLight = new THREE.PointLight(0xe8be5a, 3.4, 22);
    goldLight.position.set(3.6, -2.2, 3.8);
    scene.add(goldLight);

    const steelLight = new THREE.PointLight(0x94a3b8, 2.0, 18);
    steelLight.position.set(0, 3.5, -3.5);
    scene.add(steelLight);

    // Master Interactive Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    // Obsidian Devil-Union Crystal Material
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x16090e,
      emissive: 0x991124,
      emissiveIntensity: 0.95,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1.0,
      flatShading: true,
      transparent: true,
      opacity: 0.95,
    });

    // Blazing Anti-Magic Crimson / Gold Cage
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    const innerGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.42,
    });

    const buildCoreGeometry = (type) => {
      while (coreGroup.children.length > 0) {
        const child = coreGroup.children[0];
        if (child.geometry) child.geometry.dispose();
        coreGroup.remove(child);
      }

      let mainGeo;
      let outerGeo;
      if (type === 'grimoire') {
        mainGeo = new THREE.TorusKnotGeometry(0.84, 0.24, 96, 18, 2, 3);
        outerGeo = new THREE.IcosahedronGeometry(1.44, 1);
      } else if (type === 'fiveleaf') {
        mainGeo = new THREE.OctahedronGeometry(1.18, 0);
        outerGeo = new THREE.OctahedronGeometry(1.56, 1);
      } else {
        mainGeo = new THREE.IcosahedronGeometry(1.06, 0);
        outerGeo = new THREE.IcosahedronGeometry(1.40, 1);
      }

      const solidMesh = new THREE.Mesh(mainGeo, coreMat);
      const wireMesh = new THREE.Mesh(outerGeo, wireMat);
      const heartMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), innerGlowMat);
      coreGroup.add(solidMesh, wireMesh, heartMesh);
    };

    buildCoreGeometry(formRef.current);
    rebuildCoreRef.current = buildCoreGeometry;

    // 3 Interlocking Grimoire Magic Circle Rings
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xff2e4c,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.85,
      metalness: 0.65,
      roughness: 0.22,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.036, 16, 100), ring1Mat);
    ring1.rotation.x = Math.PI / 2.6;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xe8be5a,
      emissive: 0x926515,
      emissiveIntensity: 0.65,
      metalness: 0.88,
      roughness: 0.20,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.024, 16, 100), ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    ring2.rotation.x = -Math.PI / 5;
    rootGroup.add(ring2);

    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      emissive: 0x52525b,
      emissiveIntensity: 0.45,
      metalness: 0.9,
      roughness: 0.2,
      transparent: true,
      opacity: 0.78,
    });
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.56, 0.016, 12, 100), ring3Mat);
    ring3.rotation.x = Math.PI / 1.9;
    ring3.rotation.z = Math.PI / 4;
    rootGroup.add(ring3);

    // 5 Orbiting Five-Leaf Anti-Magic Shards (Crimson + Antique Gold)
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardColors = [0xff2e4c, 0xe8be5a, 0xff2e4c, 0xf59e0b, 0xff4d6d];
    const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
    const shardMeshes = shardColors.map((hex, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.9,
        metalness: 0.5,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / shardColors.length) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.38, yOffset: (i % 2 === 0 ? 1 : -1) * 0.30 };
      mesh.position.set(Math.cos(angle) * 2.38, mesh.userData.yOffset, Math.sin(angle) * 2.38);
      shardsGroup.add(mesh);
      return mesh;
    });

    // Expanding Devil Union Shockwave Ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.28, 64), shockMat);
    scene.add(shockRing);

    // 3D Swirling Anti-Magic Ember Particle Field (400 particles)
    const particleCount = 400;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cRed = new THREE.Color(0xff2e4c);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmber = new THREE.Color(0xfb7185);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.55 + Math.random() * 3.15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.68;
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
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Drag-to-Orbit (Mouse & iPad Touch)
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;
    let velY = 0;

    const onPointerDown = (e) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velY = dx * 0.0085;
      velX = dy * 0.0085;
      rootGroup.rotation.y += velY;
      rootGroup.rotation.x = Math.max(-1.1, Math.min(1.1, rootGroup.rotation.x + velX));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerUp = () => {
      dragging = false;
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      const boost = overdriveRef.current;
      if (overdriveRef.current > 0.001) {
        overdriveRef.current = Math.max(0, overdriveRef.current - dt * 0.88);
      }
      const speedMult = 1 + boost * 5.6;

      if (!dragging) {
        rootGroup.rotation.y += 0.004 * speedMult + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.92;
        velY *= 0.92;
      }

      coreGroup.rotation.y += dt * 0.68 * speedMult;
      coreGroup.rotation.x += dt * 0.36 * speedMult;
      const pulse = 1 + Math.sin(t * 2.8) * 0.05 + boost * 0.18;
      coreGroup.scale.setScalar(pulse);
      coreMat.emissiveIntensity = 0.95 + Math.sin(t * 3.2) * 0.2 + boost * 2.1;

      ring1.rotation.z += dt * 0.48 * speedMult;
      ring1.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.95) * 0.16;
      ring2.rotation.y -= dt * 0.56 * speedMult;
      ring2.rotation.z += dt * 0.26 * speedMult;
      ring3.rotation.y += dt * 0.32 * speedMult;
      ring3.rotation.x = Math.PI / 1.9 + Math.cos(t * 0.72) * 0.18;

      shardMeshes.forEach((m, idx) => {
        const a = m.userData.angle + t * (0.45 + idx * 0.03) * (1 + boost * 2.0);
        const rad = m.userData.radius + boost * 0.48;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2.2 + idx) * 0.17,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * 2.0;
        m.rotation.x += dt * 1.2;
      });

      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.46;
      for (let i = 0; i < particleCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.16 * speedMult;

      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.scale.setScalar(1 + progress * 3.4);
        shockMat.opacity = boost * 0.9;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      crimsonLight.intensity = 4.2 + boost * 6.0 + Math.sin(t * 2.4) * 0.5;
      goldLight.intensity = 3.4 + boost * 4.5 + Math.cos(t * 1.9) * 0.4;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      shardGeo.dispose();
      ring1.geometry.dispose();
      ring2.geometry.dispose();
      ring3.geometry.dispose();
      shockRing.geometry.dispose();
      pGeo.dispose();
      coreMat.dispose();
      wireMat.dispose();
      innerGlowMat.dispose();
      ring1Mat.dispose();
      ring2Mat.dispose();
      ring3Mat.dispose();
      shockMat.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-full min-h-[300px] sm:min-h-[340px] glass-card-gold overflow-hidden flex flex-col justify-between p-4">
      {/* Subtle Anti-Magic Crimson/Gold Horizon Backglow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255, 46, 76, 0.22), rgba(232, 190, 90, 0.08) 44%, transparent 74%)',
        }}
      />

      {/* Top Overlay Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ff2e4c] animate-pulse" />
          <span className="text-xs font-bold text-[#f3cf7a] tracking-wide">
            ANTI-MAGIC 3D CORE
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 border border-white/15 text-[11px] text-slate-200">
          <Rotate3d className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
          <span>ลากหมุนได้ 360°</span>
        </span>
      </div>

      {/* Interactive Three.js WebGL Stage */}
      <div className="relative flex-1 min-h-[210px] w-full my-1">
        {webglError ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            อุปกรณ์ไม่รองรับ WebGL 3D
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full min-h-[210px]" />
        )}

        <div className="pointer-events-none absolute bottom-1 left-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-rose-400/35 font-mono text-[11px] text-rose-200">
          UNION SYNC: {masteryPercent}%
        </div>
      </div>

      {/* Bottom Interactive 3D Controls + DEVIL UNION Shockwave Button */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          {CORE_FORMS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => switchForm(f.id)}
              className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all ${
                coreForm === f.id
                  ? 'bg-rose-500/25 border-rose-400/60 text-rose-100'
                  : 'bg-white/[0.05] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={triggerOverdrive}
          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all active:scale-95 ${
            overdriveActive
              ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-white border-amber-200 shadow-[0_0_26px_rgba(255,46,76,0.85)]'
              : 'bg-gradient-to-r from-rose-600/35 to-amber-500/30 hover:from-rose-600/55 hover:to-amber-500/45 border-rose-400/55 text-rose-100'
          }`}
        >
          {overdriveActive ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
          ) : (
            <Flame className="w-3.5 h-3.5" strokeWidth={2} />
          )}
          <span>{overdriveActive ? 'DEVIL UNION!' : 'DEVIL UNION'}</span>
        </button>
      </div>
    </div>
  );
}
