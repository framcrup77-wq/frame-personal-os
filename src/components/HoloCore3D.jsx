import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Zap, Sparkles, Rotate3d } from 'lucide-react';
import { sfx } from '../utils/sfx';

const CORE_FORMS = [
  { id: 'crystal', label: 'คริสตัล' },
  { id: 'torus', label: 'วงแหวนควอนตัม' },
  { id: 'matrix', label: 'แกนมิติ' },
];

export function HoloCore3D({ masteryPercent = 76 }) {
  const mountRef = useRef(null);
  const overdriveRef = useRef(0);
  const formRef = useRef('crystal');
  const rebuildCoreRef = useRef(null);

  const [coreForm, setCoreForm] = useState('crystal');
  const [overdriveActive, setOverdriveActive] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const triggerOverdrive = () => {
    sfx.correct();
    overdriveRef.current = 1.0;
    setOverdriveActive(true);
    setTimeout(() => setOverdriveActive(false), 1100);
  };

  const switchForm = (nextForm) => {
    sfx.lock();
    setCoreForm(nextForm);
    formRef.current = nextForm;
    overdriveRef.current = 0.55;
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

    // Lighting — Champagne Gold + Emerald Mint + Sky Cyan rim lights
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambient);

    const goldLight = new THREE.PointLight(0xe8be5a, 3.2, 22);
    goldLight.position.set(3.5, 3, 4);
    scene.add(goldLight);

    const emeraldLight = new THREE.PointLight(0x2ee59d, 3.4, 22);
    emeraldLight.position.set(-3.5, -2.5, 3.5);
    scene.add(emeraldLight);

    const skyLight = new THREE.PointLight(0x38bdf8, 2.2, 18);
    skyLight.position.set(0, 3.2, -3);
    scene.add(skyLight);

    // Master Interactive Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Inner Dynamic Core Group (switchable geometry)
    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x0b5d47,
      emissiveIntensity: 0.75,
      metalness: 0.45,
      roughness: 0.15,
      clearcoat: 1.0,
      flatShading: true,
      transparent: true,
      opacity: 0.92,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe8be5a,
      wireframe: true,
      transparent: true,
      opacity: 0.62,
    });

    const innerGlowMat = new THREE.MeshBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.35,
    });

    const buildCoreGeometry = (type) => {
      while (coreGroup.children.length > 0) {
        const child = coreGroup.children[0];
        if (child.geometry) child.geometry.dispose();
        coreGroup.remove(child);
      }

      let mainGeo;
      let outerGeo;
      if (type === 'torus') {
        mainGeo = new THREE.TorusKnotGeometry(0.82, 0.24, 96, 18, 2, 3);
        outerGeo = new THREE.IcosahedronGeometry(1.42, 1);
      } else if (type === 'matrix') {
        mainGeo = new THREE.OctahedronGeometry(1.15, 0);
        outerGeo = new THREE.OctahedronGeometry(1.52, 1);
      } else {
        mainGeo = new THREE.IcosahedronGeometry(1.05, 0);
        outerGeo = new THREE.IcosahedronGeometry(1.38, 1);
      }

      const solidMesh = new THREE.Mesh(mainGeo, coreMat);
      const wireMesh = new THREE.Mesh(outerGeo, wireMat);
      const heartMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), innerGlowMat);
      coreGroup.add(solidMesh, wireMesh, heartMesh);
    };

    buildCoreGeometry(formRef.current);
    rebuildCoreRef.current = buildCoreGeometry;

    // 3 Interlocking Celestial Gyroscope Rings
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xe8be5a,
      emissive: 0x996d1c,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.032, 16, 100), ring1Mat);
    ring1.rotation.x = Math.PI / 2.6;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0x2ee59d,
      emissive: 0x0d7a53,
      emissiveIntensity: 0.65,
      metalness: 0.65,
      roughness: 0.25,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.22, 0.022, 16, 100), ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    ring2.rotation.x = -Math.PI / 5;
    rootGroup.add(ring2);

    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0b5a8a,
      emissiveIntensity: 0.55,
      metalness: 0.7,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85,
    });
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.016, 12, 100), ring3Mat);
    ring3.rotation.x = Math.PI / 1.9;
    ring3.rotation.z = Math.PI / 4;
    rootGroup.add(ring3);

    // 6 Orbiting Jewel Shards (representing Frame's 6 Accounting / OS Domains)
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardColors = [0xfb4d6a, 0x38bdf8, 0xf5b942, 0xfb923c, 0x2ee59d, 0x2dd4bf];
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    const shardMeshes = shardColors.map((hex, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.75,
        metalness: 0.4,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / shardColors.length) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.38, yOffset: (i % 2 === 0 ? 1 : -1) * 0.28 };
      mesh.position.set(Math.cos(angle) * 2.38, mesh.userData.yOffset, Math.sin(angle) * 2.38);
      shardsGroup.add(mesh);
      return mesh;
    });

    // Expanding Overdrive Shockwave Ring
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xe8be5a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.24, 64), shockMat);
    scene.add(shockRing);

    // 3D Swirling Stardust Particle Field (380 particles)
    const particleCount = 380;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmerald = new THREE.Color(0x2ee59d);
    const cSky = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.6 + Math.random() * 3.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.65;
      const z = radius * Math.cos(phi);
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const pick = i % 3 === 0 ? cGold : i % 3 === 1 ? cEmerald : cSky;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Smooth Pointer / Touch Drag-to-Orbit Interaction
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

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation Loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      // Decay overdrive energy burst
      const boost = overdriveRef.current;
      if (overdriveRef.current > 0.001) {
        overdriveRef.current = Math.max(0, overdriveRef.current - dt * 0.92);
      }
      const speedMult = 1 + boost * 5.2;

      if (!dragging) {
        rootGroup.rotation.y += (0.0038 * speedMult) + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.92;
        velY *= 0.92;
      }

      // Dynamic core motion & pulse
      coreGroup.rotation.y += dt * 0.65 * speedMult;
      coreGroup.rotation.x += dt * 0.35 * speedMult;
      const pulse = 1 + Math.sin(t * 2.6) * 0.045 + boost * 0.16;
      coreGroup.scale.setScalar(pulse);
      coreMat.emissiveIntensity = 0.75 + Math.sin(t * 3) * 0.15 + boost * 1.4;

      // Gyroscope rings counter-rotation
      ring1.rotation.z += dt * 0.45 * speedMult;
      ring1.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.9) * 0.15;
      ring2.rotation.y -= dt * 0.55 * speedMult;
      ring2.rotation.z += dt * 0.25 * speedMult;
      ring3.rotation.y += dt * 0.3 * speedMult;
      ring3.rotation.x = Math.PI / 1.9 + Math.cos(t * 0.7) * 0.18;

      // Orbiting 6 jewel shards
      shardMeshes.forEach((m, idx) => {
        const a = m.userData.angle + t * (0.42 + idx * 0.03) * (1 + boost * 1.8);
        const rad = m.userData.radius + boost * 0.45;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2 + idx) * 0.16,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * 1.8;
        m.rotation.x += dt * 1.1;
      });

      // Expanding particle swirl during Overdrive
      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.42;
      for (let i = 0; i < particleCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.14 * speedMult;

      // Shockwave Ring VFX
      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.scale.setScalar(1 + progress * 3.2);
        shockMat.opacity = boost * 0.85;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      // Dynamic light shimmer
      goldLight.intensity = 3.2 + boost * 4.5 + Math.sin(t * 2.1) * 0.4;
      emeraldLight.intensity = 3.4 + boost * 4.5 + Math.cos(t * 1.8) * 0.4;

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
    <div className="relative h-full min-h-[300px] sm:min-h-[330px] glass-card-gold overflow-hidden flex flex-col justify-between p-4">
      {/* Subtle Energy Horizon Backglow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(46, 229, 157, 0.18), rgba(232, 190, 90, 0.08) 42%, transparent 72%)',
        }}
      />

      {/* Top Overlay Header */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-[#f3cf7a] tracking-wide">
            3D HOLO CORE • โมเดลโต้ตอบ
          </span>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 border border-white/15 text-[11px] text-slate-200">
          <Rotate3d className="w-3.5 h-3.5 text-emerald-300" strokeWidth={1.8} />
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

        {/* Mastery Telemetry Pill floating subtly */}
        <div className="pointer-events-none absolute bottom-1 left-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-emerald-400/30 font-mono text-[11px] text-emerald-200">
          SYNC: {masteryPercent}%
        </div>
      </div>

      {/* Bottom Interactive 3D Controls + OVERDRIVE Shockwave Button */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          {CORE_FORMS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => switchForm(f.id)}
              className={`min-h-[36px] px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition-all ${
                coreForm === f.id
                  ? 'bg-amber-400/20 border-amber-300/60 text-amber-200'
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
              ? 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 border-white shadow-[0_0_24px_rgba(232,190,90,0.75)]'
              : 'bg-gradient-to-r from-emerald-500/25 to-amber-500/25 hover:from-emerald-500/40 hover:to-amber-500/40 border-amber-300/50 text-amber-100'
          }`}
        >
          {overdriveActive ? (
            <Sparkles className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
          ) : (
            <Zap className="w-3.5 h-3.5" strokeWidth={2} />
          )}
          <span>{overdriveActive ? 'OVERDRIVE!' : 'ชาร์จพลัง 3D'}</span>
        </button>
      </div>
    </div>
  );
}
