import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Flame, Sparkles, Rotate3d, Play, Image } from 'lucide-react';
import { sfx } from '../utils/sfx';

const CORE_FORMS = [
  { id: 'antimagic', label: 'แอนตี้เมจิก' },
  { id: 'grimoire', label: 'วงแหวนกรีมัวร์' },
  { id: 'fiveleaf', label: 'ผลึก 5 แฉก' },
];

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
  const formRef = useRef('antimagic');
  const rebuildCoreRef = useRef(null);

  // Keep latest live data accessible inside requestAnimationFrame without recreating WebGL context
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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    // Closer centerpiece framing so the 3D Anti-Magic Core feels large and commanding
    camera.position.set(0, 0.08, 5.25);

    // Black Clover Devil Union Lighting
    const ambient = new THREE.AmbientLight(0xf1f5f9, 0.52);
    scene.add(ambient);

    const crimsonLight = new THREE.PointLight(0xff2e4c, 4.8, 26);
    crimsonLight.position.set(-3.4, 2.6, 3.8);
    scene.add(crimsonLight);

    const goldLight = new THREE.PointLight(0xe8be5a, 4.0, 24);
    goldLight.position.set(3.6, -2.2, 3.8);
    scene.add(goldLight);

    const steelLight = new THREE.PointLight(0x94a3b8, 2.2, 20);
    steelLight.position.set(0, 3.5, -3.5);
    scene.add(steelLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x16090e,
      emissive: 0x991124,
      emissiveIntensity: 0.95,
      metalness: 0.72,
      roughness: 0.15,
      clearcoat: 1.0,
      flatShading: true,
      transparent: true,
      opacity: 0.96,
    });

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe8be5a,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    });

    const innerGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      transparent: true,
      opacity: 0.5,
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
        outerGeo = new THREE.IcosahedronGeometry(1.4, 1);
      }

      const solidMesh = new THREE.Mesh(mainGeo, coreMat);
      const wireMesh = new THREE.Mesh(outerGeo, wireMat);
      const heartMesh = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 16), innerGlowMat);
      coreGroup.add(solidMesh, wireMesh, heartMesh);
    };

    buildCoreGeometry(formRef.current);
    rebuildCoreRef.current = buildCoreGeometry;

    // 3 Data-Linked Grimoire Magic Circle Rings
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0xe8be5a,
      emissive: 0xa16207,
      emissiveIntensity: 0.75,
      metalness: 0.88,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.036, 16, 100), ring1Mat);
    ring1.rotation.x = Math.PI / 2.6;
    rootGroup.add(ring1);

    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xff2e4c,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.88,
      metalness: 0.65,
      roughness: 0.22,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.028, 16, 100), ring2Mat);
    ring2.rotation.y = Math.PI / 3;
    ring2.rotation.x = -Math.PI / 5;
    rootGroup.add(ring2);

    const ring3Mat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0x64748b,
      emissiveIntensity: 0.48,
      metalness: 0.88,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    });
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.018, 12, 100), ring3Mat);
    ring3.rotation.x = Math.PI / 1.9;
    ring3.rotation.z = Math.PI / 4;
    rootGroup.add(ring3);

    // 6 Orbiting Topic Shards synced directly to the 6 Accounting Topics
    const shardsGroup = new THREE.Group();
    rootGroup.add(shardsGroup);
    const shardGeo = new THREE.OctahedronGeometry(0.17, 0);
    const shardMeshes = Array.from({ length: 6 }, (_, i) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe8be5a,
        emissive: 0xe8be5a,
        emissiveIntensity: 0.85,
        metalness: 0.5,
        roughness: 0.2,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 6) * Math.PI * 2;
      mesh.userData = { angle, radius: 2.4, yOffset: (i % 2 === 0 ? 1 : -1) * 0.32 };
      mesh.position.set(Math.cos(angle) * 2.4, mesh.userData.yOffset, Math.sin(angle) * 2.4);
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
    const shockRing = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.32, 64), shockMat);
    scene.add(shockRing);

    // 3D Swirling Anti-Magic Ember Field (420 particles)
    const particleCount = 420;
    const basePositions = new Float32Array(particleCount * 3);
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cRed = new THREE.Color(0xff2e4c);
    const cGold = new THREE.Color(0xe8be5a);
    const cEmber = new THREE.Color(0xfb7185);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.65 + Math.random() * 3.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.66;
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
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    rootGroup.add(particles);

    // Drag-to-Orbit (Mouse & Touch)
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
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      // Keep model generously framed on narrow portrait screens too
      camera.position.z = w < 480 ? 6.4 : 5.25;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const colGold = new THREE.Color(0xe8be5a);
    const colAmber = new THREE.Color(0xf59e0b);
    const colCrimson = new THREE.Color(0xff2e4c);
    const colEmissiveHigh = new THREE.Color(0x9a6b16);
    const colEmissiveLow = new THREE.Color(0xa61228);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const live = liveDataRef.current;

      const boost = overdriveRef.current;
      if (overdriveRef.current > 0.001) {
        overdriveRef.current = Math.max(0, overdriveRef.current - dt * 0.88);
      }

      const masteryFactor = Math.max(0.25, (live.masteryPercent || 0) / 100);
      const dailyFactor = Math.max(0.2, (live.dailySolved || 0) / 10);
      const speedMult = 0.85 + masteryFactor * 0.45 + boost * 5.2;

      if (!dragging) {
        rootGroup.rotation.y += 0.0038 * speedMult + velY;
        rootGroup.rotation.x += velX;
        velX *= 0.92;
        velY *= 0.92;
      }

      coreMat.emissive.copy(colEmissiveLow).lerp(colEmissiveHigh, Math.max(0, (masteryFactor - 0.5) * 1.4));
      coreMat.emissiveIntensity = 0.85 + Math.sin(t * 3.1) * 0.18 + boost * 2.1;

      coreGroup.rotation.y += dt * 0.65 * speedMult;
      coreGroup.rotation.x += dt * 0.34 * speedMult;
      const pulse = 1 + Math.sin(t * 2.8) * 0.045 + boost * 0.18;
      coreGroup.scale.setScalar(pulse);

      ring1Mat.emissiveIntensity = 0.35 + masteryFactor * 0.8 + boost * 1.1;
      ring2Mat.emissiveIntensity = 0.4 + dailyFactor * 0.9 + boost * 1.2;
      ring3Mat.opacity = 0.45 + ((live.memoryPercent || 0) / 100) * 0.5;

      ring1.rotation.z += dt * 0.48 * speedMult;
      ring1.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.95) * 0.16;
      ring2.rotation.y -= dt * (0.45 + dailyFactor * 0.4) * speedMult;
      ring2.rotation.z += dt * 0.25 * speedMult;
      ring3.rotation.y += dt * 0.3 * speedMult;
      ring3.rotation.x = Math.PI / 1.9 + Math.cos(t * 0.72) * 0.18;

      const ranking = live.weaknessRanking || [];
      shardMeshes.forEach((m, idx) => {
        const topicStat = ranking[idx];
        const acc = topicStat && topicStat.attempted > 0 ? topicStat.accuracy : 80;
        const isWeak = acc < 68;
        const targetColor = acc >= 80 ? colGold : acc >= 68 ? colAmber : colCrimson;

        m.material.color.lerp(targetColor, 0.1);
        m.material.emissive.lerp(targetColor, 0.1);
        m.material.emissiveIntensity = isWeak ? 1.25 + Math.sin(t * 6 + idx) * 0.45 : 0.75;

        const shardScale = isWeak ? 1.25 + Math.sin(t * 5 + idx) * 0.15 : 0.92;
        m.scale.setScalar(shardScale);

        const a = m.userData.angle + t * (0.42 + idx * 0.03) * (1 + boost * 2.0);
        const rad = m.userData.radius + boost * 0.48;
        m.position.set(
          Math.cos(a) * rad,
          m.userData.yOffset + Math.sin(t * 2.2 + idx) * 0.16,
          Math.sin(a) * rad
        );
        m.rotation.y += dt * (isWeak ? 3.2 : 1.6);
        m.rotation.x += dt * 1.1;
      });

      const posAttr = pGeo.attributes.position;
      const expand = 1 + boost * 0.46;
      for (let i = 0; i < particleCount; i++) {
        posAttr.array[i * 3] = basePositions[i * 3] * expand;
        posAttr.array[i * 3 + 1] = basePositions[i * 3 + 1] * expand;
        posAttr.array[i * 3 + 2] = basePositions[i * 3 + 2] * expand;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y -= dt * 0.15 * speedMult;

      if (boost > 0.02) {
        const progress = 1 - boost;
        shockRing.scale.setScalar(1 + progress * 3.4);
        shockMat.opacity = boost * 0.9;
        shockRing.lookAt(camera.position);
      } else {
        shockMat.opacity = 0;
      }

      crimsonLight.intensity = 4.0 + (live.mistakeCount > 0 ? 0.9 : 0) + boost * 6.0;
      goldLight.intensity = 3.0 + masteryFactor * 1.6 + boost * 4.5;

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
      shardMeshes.forEach((m) => m.material.dispose());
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
            'radial-gradient(circle at 50% 48%, rgba(255, 46, 76, 0.18) 0%, rgba(10, 8, 15, 0.72) 52%, rgba(6, 6, 10, 0.94) 100%)',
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
            <span>ลากหมุน 360°</span>
          </span>
        </div>
      </div>

      {/* HUGE CENTERED 3D THREE.JS STAGE */}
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
          <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-xs text-slate-200">
            6 ผลึก = 6 หมวดบัญชีขั้นต้น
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
