import * as THREE from 'three';

/**
 * Procedural high-DPI CanvasTexture for S-Rank Dungeon Gate swirling vortex.
 */
function createDungeonVortexTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Outer glowing event-horizon nebula
  const baseGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.48);
  baseGrad.addColorStop(0.0, 'rgba(3, 8, 22, 0.98)');
  baseGrad.addColorStop(0.28, 'rgba(7, 36, 78, 0.92)');
  baseGrad.addColorStop(0.58, 'rgba(14, 165, 233, 0.85)');
  baseGrad.addColorStop(0.82, 'rgba(186, 230, 253, 0.92)');
  baseGrad.addColorStop(0.94, 'rgba(56, 189, 248, 0.35)');
  baseGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // 7 Sweeping logarithmic spiral energy arms (iconic S-Rank Blue Gate vortex)
  ctx.save();
  ctx.translate(cx, cy);
  for (let arm = 0; arm < 7; arm++) {
    const startAngle = (arm / 7) * Math.PI * 2;
    ctx.beginPath();
    for (let s = 0; s <= 54; s++) {
      const u = s / 54;
      const r = 24 + u * (size * 0.42);
      const a = startAngle + u * 3.1;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = arm % 2 === 0 ? 'rgba(224, 242, 254, 0.82)' : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = arm % 2 === 0 ? 5.5 : 3.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 16;
    ctx.stroke();
  }

  // Concentric dimensional shock ripples
  [0.24, 0.34, 0.43].forEach((frac, idx) => {
    ctx.beginPath();
    ctx.arc(0, 0, size * frac, 0, Math.PI * 2);
    ctx.strokeStyle = idx === 2 ? 'rgba(224, 242, 254, 0.85)' : 'rgba(56, 189, 248, 0.48)';
    ctx.lineWidth = idx === 2 ? 4 : 2;
    ctx.setLineDash(idx === 1 ? [14, 10] : []);
    ctx.stroke();
  });
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural high-DPI CanvasTexture for Solo Leveling holographic [SYSTEM] windows.
 */
function createSystemPanelTexture({ title, subtitle, lines, barPercent = 82 }) {
  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Deep translucent holographic obsidian-blue plate
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, 'rgba(6, 24, 54, 0.86)');
  bg.addColorStop(0.5, 'rgba(4, 15, 36, 0.78)');
  bg.addColorStop(1, 'rgba(6, 30, 68, 0.88)');
  ctx.fillStyle = bg;
  ctx.fillRect(10, 10, w - 20, h - 20);

  // Subtle horizontal scanlines
  ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
  for (let y = 16; y < h - 16; y += 8) {
    ctx.fillRect(14, y, w - 28, 2);
  }

  // Outer glowing cyan double-frame border
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 14;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  // Iconic Solo Leveling L-bracket corners
  const bLen = 28;
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 4;
  [
    [12, 12, 1, 1],
    [w - 12, 12, -1, 1],
    [12, h - 12, 1, -1],
    [w - 12, h - 12, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * bLen);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * bLen, y);
    ctx.stroke();
  });

  // Top [SYSTEM] title badge
  ctx.fillStyle = 'rgba(14, 165, 233, 0.24)';
  ctx.fillRect(36, 36, w - 72, 46);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, w - 72, 46);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.fillText(title, w / 2, 68);
  ctx.shadowBlur = 0;

  // Subtitle
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 17px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, w / 2, 114);

  // Divider line
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(46, 132);
  ctx.lineTo(w - 46, 132);
  ctx.stroke();

  // Telemetry lines
  ctx.textAlign = 'left';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  lines.forEach((line, idx) => {
    const y = 168 + idx * 34;
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('▸', 48, y);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillText(line, 72, y);
  });

  // Glowing power progress bar at bottom
  const barX = 48;
  const barY = h - 62;
  const barW = w - 96;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(barX, barY, barW, 18);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(barX, barY, barW, 18);

  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fillGrad.addColorStop(0, '#0284c7');
  fillGrad.addColorStop(0.6, '#38bdf8');
  fillGrad.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = fillGrad;
  ctx.fillRect(barX + 2, barY + 2, (barW - 4) * (barPercent / 100), 14);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1) SOLO LEVELING FORM 1: SHADOW MONARCH SOVEREIGN CROWN & BLACK HEART
 * Completely distinct from any sword:
 * - Pulsing faceted Obsidian Black Heart (Ashborn's Core) with inner cyan mana veins
 * - Floating 8-Spire Gothic Obsidian Sovereign Crown levitating above the Heart
 * - 6 Rising Translucent Shadow Extraction Flame Tendrils + 3 Orbiting Wing Crests
 */
export function buildShadowMonarchCore() {
  const root = new THREE.Group();

  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x050b18,
    emissive: 0x041e42,
    emissiveIntensity: 0.72,
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.15,
    metalness: 0.35,
    roughness: 0.15,
  });

  const iceMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
    metalness: 0.82,
    roughness: 0.16,
  });

  // --- A. BLACK HEART CORE (Center) ---
  const heartGroup = new THREE.Group();
  heartGroup.position.y = -0.22;

  const innerHeart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), obsidianMat);
  heartGroup.add(innerHeart);

  // Glowing cyan energy lattice veining the Black Heart
  const heartVeins = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 1),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    })
  );
  heartGroup.add(heartVeins);

  // Inner radiant mana nucleus peeking through the obsidian facets
  const heartCorona = new THREE.Mesh(
    new THREE.SphereGeometry(0.84, 24, 24),
    new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  heartGroup.add(heartCorona);

  // Twin crossed armored energy bands clutching the Black Heart
  const heartBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.032, 12, 64), iceMat);
  heartBand1.rotation.x = Math.PI / 3;
  const heartBand2 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.024, 12, 64), cyanGlowMat);
  heartBand2.rotation.x = -Math.PI / 3;
  heartBand2.rotation.y = Math.PI / 4;
  heartGroup.add(heartBand1, heartBand2);
  root.add(heartGroup);

  // --- B. LEVITATING SOVEREIGN MONARCH CROWN (Hovering above the Heart) ---
  const crownGroup = new THREE.Group();
  crownGroup.position.y = 0.82;

  // Base circlet ring + luminous cyan inner trim
  const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.068, 12, 48), obsidianMat);
  circlet.rotation.x = Math.PI / 2;
  const circletTrim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.022, 10, 48), cyanGlowMat);
  circletTrim.rotation.x = Math.PI / 2;
  circletTrim.position.y = 0.055;
  crownGroup.add(circlet, circletTrim);

  // 8 Gothic Swept Sovereign Spires (taller center/cardinal spikes like a dark monarch helm-crown)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    const spireH = isMajor ? 1.18 : 0.72;
    const spireR = isMajor ? 0.13 : 0.095;

    const spireHolder = new THREE.Group();
    spireHolder.position.set(Math.cos(a) * 0.92, 0, Math.sin(a) * 0.92);
    spireHolder.rotation.y = -a + Math.PI / 2;

    const spire = new THREE.Mesh(new THREE.ConeGeometry(spireR, spireH, 4), obsidianMat);
    spire.position.set(0, spireH * 0.48, 0.08);
    spire.rotation.x = -0.22; // flare dramatically outward
    spireHolder.add(spire);

    // Blazing cyan spine running along the spire edge
    const edge = new THREE.Mesh(
      new THREE.ConeGeometry(spireR * 0.42, spireH * 0.92, 4),
      isMajor ? cyanGlowMat : iceMat
    );
    edge.position.set(0, spireH * 0.46, 0.13);
    edge.rotation.x = -0.22;
    spireHolder.add(edge);

    // Floating crystal finial above the 4 major crown spires
    if (isMajor) {
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), iceMat);
      finial.position.set(0, spireH + 0.18, 0.2);
      spireHolder.add(finial);
    }

    crownGroup.add(spireHolder);
  }

  // Hovering Sovereign Diamond Crest floating at the crown zenith
  const zenithGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), cyanGlowMat);
  zenithGem.position.y = 0.72;
  zenithGem.scale.set(0.8, 1.45, 0.8);
  crownGroup.add(zenithGem);

  root.add(crownGroup);

  // --- C. RISING SHADOW EXTRACTION FLAME TENDRILS ("ARISE" Mist) ---
  const tendrilGroup = new THREE.Group();
  const tendrilMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i++) {
    const baseAngle = (i / 6) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 24; s++) {
      const u = s / 24;
      const a = baseAngle + u * Math.PI * 1.65;
      const rad = 1.25 - u * 0.48 + Math.sin(u * Math.PI * 2) * 0.18;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, -1.55 + u * 2.95, Math.sin(a) * rad));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    tendrilGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.028, 6, false), tendrilMat));
  }
  root.add(tendrilGroup);

  // --- D. 3 ORBITING MONARCH WING-CREST FINIALS ---
  const wingsGroup = new THREE.Group();
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, -0.58);
  wingShape.lineTo(0.2, 0.05);
  wingShape.lineTo(0.06, 0.78);
  wingShape.lineTo(-0.18, 0.16);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const wHolder = new THREE.Group();
    const wMesh = new THREE.Mesh(wingGeo, obsidianMat);
    const wTrim = new THREE.Mesh(new THREE.ShapeGeometry(wingShape), tendrilMat);
    wTrim.scale.setScalar(1.16);
    wTrim.position.z = 0.02;
    wHolder.add(wMesh, wTrim);
    wHolder.position.set(Math.cos(a) * 1.62, -0.15, Math.sin(a) * 1.62);
    wHolder.rotation.y = -a + Math.PI / 2;
    wHolder.rotation.x = 0.18;
    wingsGroup.add(wHolder);
  }
  root.add(wingsGroup);

  return {
    type: 'solo_monarch',
    group: root,
    heartGroup,
    heartCorona,
    crownGroup,
    zenithGem,
    tendrilGroup,
    tendrilMat,
    wingsGroup,
  };
}

/**
 * 2) SOLO LEVELING FORM 2: S-RANK BLUE DUNGEON GATE PORTAL
 * Monumental dimensional rift with swirling procedural vortex layers,
 * twin curved obsidian gate pylons, recessed depth tunnel rings,
 * and 12 floating shattered monolith rocks torn upward by S-Rank mana.
 */
export function buildDungeonGatePortal() {
  const gate = new THREE.Group();

  const obsidianStoneMat = new THREE.MeshPhysicalMaterial({
    color: 0x071022,
    emissive: 0x07264a,
    emissiveIntensity: 0.65,
    metalness: 0.72,
    roughness: 0.28,
    clearcoat: 0.6,
  });

  const cyanBeamMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.0,
    metalness: 0.4,
    roughness: 0.15,
  });

  const iceRimMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.55,
    metalness: 0.85,
    roughness: 0.14,
  });

  // --- A. LAYERED VOLUMETRIC VORTEX PORTAL ---
  const vortexTex = createDungeonVortexTexture();
  const vortexFrontMat = new THREE.MeshBasicMaterial({
    map: vortexTex,
    transparent: true,
    opacity: 0.94,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const vortexBackMat = new THREE.MeshBasicMaterial({
    map: vortexTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.68,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const vortexFront = new THREE.Mesh(new THREE.CircleGeometry(1.56, 64), vortexFrontMat);
  vortexFront.position.z = 0.06;
  const vortexBack = new THREE.Mesh(new THREE.CircleGeometry(1.42, 64), vortexBackMat);
  vortexBack.position.z = -0.14;
  gate.add(vortexFront, vortexBack);

  // Dark obsidian event-horizon backing disc so the portal reads solid from all angles
  const abyssDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.22, 48),
    new THREE.MeshBasicMaterial({
      color: 0x020612,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  abyssDisc.position.z = -0.04;
  gate.add(abyssDisc);

  // --- B. RECESSED 3D DIMENSIONAL TUNNEL RINGS (True depth when rotated!) ---
  const tunnelGroup = new THREE.Group();
  [
    { r: 1.56, z: 0.12, tube: 0.045, mat: iceRimMat },
    { r: 1.38, z: -0.26, tube: 0.032, mat: cyanBeamMat },
    { r: 1.12, z: -0.62, tube: 0.026, mat: iceRimMat },
    { r: 0.82, z: -0.96, tube: 0.022, mat: cyanBeamMat },
  ].forEach(({ r, z, tube, mat }) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 72), mat);
    ring.position.z = z;
    tunnelGroup.add(ring);
  });
  gate.add(tunnelGroup);

  // --- C. TWIN SCULPTED OBSIDIAN GATE PYLONS (Curved Jagged Arch) ---
  [-1, 1].forEach((side) => {
    const pylonGroup = new THREE.Group();
    const segments = 5;
    for (let s = 0; s < segments; s++) {
      const u = s / (segments - 1);
      const angle = -1.12 + u * 2.24;
      const x = side * Math.cos(angle) * 1.78;
      const y = Math.sin(angle) * 1.78;
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.56 - Math.abs(u - 0.5) * 0.16, 0.28),
        obsidianStoneMat
      );
      block.position.set(x, y, 0.02);
      block.rotation.z = side * (angle - Math.PI / 2) * 0.85;
      pylonGroup.add(block);

      // Glowing cyan rune inlay facing the portal
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.3), cyanBeamMat);
      rune.position.set(x - side * 0.1, y, 0.03);
      rune.rotation.z = block.rotation.z;
      pylonGroup.add(rune);
    }
    gate.add(pylonGroup);
  });

  // --- D. 12 FLOATING SHATTERED MONOLITH ROCKS (Zero-Gravity S-Rank Rift Debris) ---
  const debrisGroup = new THREE.Group();
  const rockGeo = new THREE.DodecahedronGeometry(0.15, 0);
  const rocks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const rad = 1.95 + (i % 3) * 0.26;
    const rock = new THREE.Mesh(rockGeo, i % 4 === 0 ? cyanBeamMat : obsidianStoneMat);
    rock.scale.set(
      0.7 + (i % 3) * 0.32,
      1.1 + ((i + 1) % 3) * 0.35,
      0.65 + (i % 2) * 0.3
    );
    const baseZ = ((i % 3) - 1) * 0.45;
    rock.position.set(Math.cos(a) * rad, Math.sin(a) * rad, baseZ);
    rock.userData = { angle: a, rad, baseZ, speed: 0.25 + (i % 4) * 0.1 };
    debrisGroup.add(rock);
    return rock;
  });
  gate.add(debrisGroup);

  return {
    type: 'solo_gate',
    group: gate,
    vortexFront,
    vortexBack,
    tunnelGroup,
    debrisGroup,
    rocks,
  };
}

/**
 * 3) SOLO LEVELING FORM 3: 3D HOLOGRAPHIC [SYSTEM] CORE & FLOATING QUEST WINDOWS
 * Spinning translucent cyan [SYSTEM] Tesseract hypercube at the center
 * orbited by 3 real 3D holographic Solo Leveling UI windows with crisp procedural text.
 */
export function buildSystemHologramCore() {
  const sys = new THREE.Group();

  const coreObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x051024,
    emissive: 0x0369a1,
    emissiveIntensity: 0.95,
    metalness: 0.9,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const cyanFrameMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 2.0,
    metalness: 0.5,
    roughness: 0.15,
  });

  const iceNodeMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 1.8,
    metalness: 0.6,
    roughness: 0.12,
  });

  // --- A. SPINNING [SYSTEM] TESSERACT HYPERCUBE ---
  const innerCube = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), coreObsidian);
  const innerWire = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.8, 0.8),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      wireframe: true,
      transparent: true,
      opacity: 0.92,
    })
  );
  const innerGroup = new THREE.Group();
  innerGroup.add(innerCube, innerWire);
  sys.add(innerGroup);

  const outerGroup = new THREE.Group();
  const outerWire = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 1.38, 1.38),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.72,
    })
  );
  outerGroup.add(outerWire);

  // 8 Luminous corner vertices on the outer hypercube
  const cornerGeo = new THREE.OctahedronGeometry(0.085, 0);
  const half = 0.69;
  [-half, half].forEach((x) => {
    [-half, half].forEach((y) => {
      [-half, half].forEach((z) => {
        const node = new THREE.Mesh(cornerGeo, iceNodeMat);
        node.position.set(x, y, z);
        outerGroup.add(node);
      });
    });
  });
  sys.add(outerGroup);

  // --- B. 3 ORBITING 3D HOLOGRAPHIC [SYSTEM] WINDOWS ---
  const panelsGroup = new THREE.Group();
  const panelSpecs = [
    {
      title: '[ SYSTEM ]',
      subtitle: 'SHADOW MONARCH OS',
      lines: ['PLAYER : FRAME (UTCC)', 'RANK   : S-CLASS', 'STATE  : AWAKENED'],
      barPercent: 86,
      angle: 0,
      yOffset: 0.14,
    },
    {
      title: '[ DAILY QUEST ]',
      subtitle: 'PREPARE TO BECOME STRONG',
      lines: ['ACCOUNTING : ACTIVE', 'FINANCE OS : SYNCED', 'REWARD     : +XP'],
      barPercent: 74,
      angle: (Math.PI * 2) / 3,
      yOffset: -0.18,
    },
    {
      title: '[ ARISE ]',
      subtitle: 'SHADOW EXTRACTION READY',
      lines: ['DOMAIN : MONARCH', 'MANA   : OVERDRIVE', 'SYNC   : 100.0%'],
      barPercent: 95,
      angle: (Math.PI * 4) / 3,
      yOffset: 0.08,
    },
  ];

  const panels = panelSpecs.map((spec) => {
    const holder = new THREE.Group();
    const tex = createSystemPanelTexture(spec);
    const screenMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.94,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.02), screenMat);
    holder.add(screen);

    // Clean translucent cyan matrix backplate so text never reads mirrored from behind
    const backMat = new THREE.MeshBasicMaterial({
      color: 0x0ea5e9,
      transparent: true,
      opacity: 0.22,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    const backPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.02), backMat);
    backPlate.rotation.y = Math.PI;
    backPlate.position.z = -0.008;
    holder.add(backPlate);

    // 3D holographic neon top/bottom rails so panels feel physical in 3D space
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.032, 0.032), cyanFrameMat);
    railTop.position.y = 0.52;
    const railBottom = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.032, 0.032), cyanFrameMat);
    railBottom.position.y = -0.52;
    holder.add(railTop, railBottom);

    const radius = 1.88;
    holder.position.set(Math.cos(spec.angle) * radius, spec.yOffset, Math.sin(spec.angle) * radius);
    holder.lookAt(0, spec.yOffset, 0);
    holder.rotateY(Math.PI); // face outward away from center cube
    holder.userData = { baseAngle: spec.angle, baseY: spec.yOffset, radius };

    panelsGroup.add(holder);
    return holder;
  });
  sys.add(panelsGroup);

  // Subtle horizontal holographic projection floor grid ring
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.018, 10, 84), cyanFrameMat);
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = -0.95;
  sys.add(floorRing);

  return {
    type: 'solo_system',
    group: sys,
    innerGroup,
    outerGroup,
    panelsGroup,
    panels,
    floorRing,
  };
}
