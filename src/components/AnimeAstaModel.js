import * as THREE from 'three';

/**
 * Procedural Cel-Shaded 3D Anime Character (Post-Timeskip Asta & Floating Grimoire)
 * Built purely in Three.js code following the `anime-character-in-code` methodology:
 * - Measured cross-section loft tables for head, torso, limbs, cape, and tapered hair spikes
 * - Two-tone GLSL anime toon shading with colored shades (rosy skin, indigo dark cloth, cool silver hair)
 * - Inverted-hull ink outlines tinted per material
 * - GLSL shader-drawn anime eyes (layered emerald iris, sliding glistening highlights, real blinking)
 *   + brows + nose shade + energetic grin in millimeter coordinates
 * - Floating open weathered Grimoire with painted arcane script + live breathing/blink/sway animation
 */

const KEY_LIGHT_DIR = new THREE.Vector3(0.45, 0.72, 0.55).normalize();

// ==================== 1. ANIME TOON SHADER & INK OUTLINE ====================
function createAnimeToonMaterial({
  color = 0xffffff,
  kind = 1, // 0=skin, 1=cloth, 2=gear/metal, 3=hair
  open = 0.52,
  map = null,
  side = THREE.FrontSide,
  rimStrength = 1.0,
}) {
  const baseColor = new THREE.Color(color);

  return new THREE.ShaderMaterial({
    side,
    uniforms: {
      uBaseColor: { value: baseColor },
      uKind: { value: kind },
      uOpen: { value: open },
      uKeyDir: { value: KEY_LIGHT_DIR.clone() },
      uRimStrength: { value: rimStrength },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uMap: { value: map },
      uBoost: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      void main() {
        vUv = uv;
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBaseColor;
      uniform float uKind;
      uniform float uOpen;
      uniform vec3 uKeyDir;
      uniform float uRimStrength;
      uniform float uHasMap;
      uniform sampler2D uMap;
      uniform float uBoost;

      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      void main() {
        vec3 base = uBaseColor;
        if (uHasMap > 0.5) {
          vec4 tex = texture2D(uMap, vUv);
          base = mix(base, tex.rgb, tex.a);
        }

        vec3 n = normalize(vWorldNormal);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(cameraPosition - vWorldPos);
        vec3 k = normalize(uKeyDir);

        float isSkin  = 1.0 - step(0.5, abs(uKind - 0.0));
        float isCloth = 1.0 - step(0.5, abs(uKind - 1.0));
        float isGear  = 1.0 - step(0.5, abs(uKind - 2.0));
        float isHair  = 1.0 - step(0.5, abs(uKind - 3.0));

        // Crisp two-tone anime light step (softer band on skin & hair)
        float turned = dot(n, k) * 0.5 + 0.5 + (uOpen - 0.5) * 0.48;
        float edgeLo = mix(0.49, 0.46, isSkin + isHair);
        float edgeHi = mix(0.53, 0.56, isSkin + isHair);
        float lit = smoothstep(edgeLo, edgeHi, turned);

        // Colored shade (never dirty gray!)
        float darkCloth = smoothstep(0.28, 0.08, dot(base, vec3(0.2126, 0.7152, 0.0722)));
        vec3 shadeMul =
          isSkin  * vec3(0.88, 0.71, 0.67) +
          isCloth * mix(vec3(0.66, 0.64, 0.80), vec3(0.52, 0.54, 0.68), darkCloth) +
          isGear  * vec3(0.56, 0.54, 0.66) +
          isHair  * vec3(0.66, 0.68, 0.80);

        // Keep large dark cloth readable by lightening viewer-facing plane subtly
        float faceCam = max(0.0, dot(n, v));
        vec3 litTint = mix(vec3(1.0), vec3(1.03, 1.01, 0.99), isSkin);
        vec3 col = base * mix(shadeMul, litTint, lit);
        col += isCloth * darkCloth * base * (faceCam * 0.28);

        // Anime hair highlight band (slides gently with viewer height)
        if (isHair > 0.5) {
          float bandCenter = 0.22 + v.y * 0.14;
          float band = smoothstep(0.14, 0.02, abs(n.y - bandCenter)) * (0.45 + 0.55 * lit);
          float streak = 0.65 + 0.35 * sin(vLocalPos.x * 26.0 + vLocalPos.z * 18.0);
          col += vec3(0.22, 0.23, 0.27) * band * smoothstep(0.45, 0.85, streak);
        }

        // Crisp gear/metal specular band
        if (isGear > 0.5) {
          vec3 h = normalize(v + k);
          float spec = smoothstep(0.88, 0.94, dot(n, h)) * (0.35 + 0.65 * lit);
          col += (base * 0.65 + vec3(0.12)) * spec;
        }

        // Rim light keeps black clothes clear against our dark Black Clover backdrop
        float rimEdge = smoothstep(0.56, 0.82, 1.0 - faceCam);
        vec3 rimTint = mix(vec3(0.16, 0.14, 0.22), vec3(0.38, 0.10, 0.16), uBoost);
        col += (base * (0.14 + 0.25 * lit) + rimTint) * rimEdge * uRimStrength * (1.0 - isSkin * 0.8);

        // Subtle crimson-gold anti-magic surge on Devil Union overdrive
        col += vec3(0.32, 0.07, 0.10) * rimEdge * uBoost;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

function createOutlineMaterial(baseHex, isSkin = false, thickness = 0.0115) {
  const c = new THREE.Color(baseHex);
  const ink = isSkin
    ? new THREE.Color(c.r * 0.24 + 0.12, c.g * 0.11 + 0.04, c.b * 0.10 + 0.04)
    : new THREE.Color(c.r * 0.08 + 0.018, c.g * 0.08 + 0.018, c.b * 0.12 + 0.028);

  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      uInkColor: { value: ink },
      uThickness: { value: thickness },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 displaced = position + normalize(normal) * uThickness;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uInkColor;
      void main() {
        gl_FragColor = vec4(uInkColor, 1.0);
      }
    `,
  });
}

function createOutlinedMesh(geometry, material, outlineHex, isSkin = false, thickness = 0.0115) {
  const group = new THREE.Group();
  const mainMesh = new THREE.Mesh(geometry, material);
  group.add(mainMesh);
  if (thickness > 0) {
    const outMesh = new THREE.Mesh(geometry, createOutlineMaterial(outlineHex, isSkin, thickness));
    group.add(outMesh);
  }
  return group;
}

// ==================== 2. GLSL ANIME FACE & GLISTENING EYES SHADER ====================
/**
 * Draws Asta's bright emerald-green glistening eyes, thick dark brows, nose shadow,
 * and energetic open grin directly in millimeter face coordinates (sharp at any zoom!).
 */
function createAnimeFaceMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uKeyDir: { value: KEY_LIGHT_DIR.clone() },
      uClosed: { value: 0.0 },
      uSlant: { value: new THREE.Vector2(0, 0) },
      uBoost: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uKeyDir;
      uniform float uClosed;
      uniform vec2 uSlant;
      uniform float uBoost;

      varying vec3 vLocalPos;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float fill(float mm) {
        return clamp(0.5 - mm / max(fwidth(mm), 0.12), 0.0, 1.0);
      }

      float oval(vec2 p, vec2 size) {
        float k = length(p / size);
        return k < 0.01 ? -min(size.x, size.y) : k * (k - 1.0) / length(p / (size * size));
      }

      // Draw one Asta emerald-green anime eye in millimeter space (origin = center of iris)
      vec3 drawAstaEye(vec3 skin, vec2 p, float side, vec2 slant, float closed) {
        // Energetic shonen eye curve (wide, bold upper lid, clean lower lid)
        float t = (p.x + 15.0) / 33.0;
        float k = clamp(t, 0.0, 1.0);
        float corner = mix(-1.8, 3.0, k);
        float seam = -5.5 + 0.015 * p.x * p.x;

        float upper = mix(corner + 18.5 * sqrt(k) * pow(max(0.0001, 1.0 - k), 0.72), seam, closed);
        float lower = mix(corner - 14.5 * sqrt(k * (1.0 - k)), seam, closed);
        float opening = max(max(p.y - upper, lower - p.y), max(-15.0 - p.x, p.x - 18.0));

        // Sclera (clean white with crisp upper lid shadow band)
        float brim = 3.2 - 0.011 * p.x * p.x - 11.0 * closed;
        vec3 ball = mix(vec3(0.985, 0.992, 1.0), vec3(0.76, 0.77, 0.84), smoothstep(-0.6, 0.6, p.y - brim));

        // Glistening layered emerald-green iris (drifts slightly toward viewer)
        vec2 deep = vec2(p.x * side, p.y) - slant * vec2(1.2, 0.9);
        vec2 front = deep - slant * vec2(2.8, 2.2);
        float rim = oval(deep - vec2(0.0, 1.6), vec2(9.6, 11.8));

        // Layered anime emerald bands (deep forest top -> bright emerald mid -> vivid lime bottom crescent)
        vec3 iris = mix(vec3(0.14, 0.70, 0.28), vec3(0.07, 0.34, 0.14), smoothstep(0.5, 7.5, deep.y));
        iris = mix(iris, vec3(0.32, 0.88, 0.38), smoothstep(-0.5, 0.5, -1.0 - 0.015 * deep.x * deep.x - deep.y));
        iris = mix(iris, vec3(0.68, 0.98, 0.45), smoothstep(-0.5, 0.5, -4.8 - 0.012 * deep.x * deep.x - deep.y));
        // Dark emerald-black outer rim & crisp pupil
        iris = mix(iris, vec3(0.05, 0.12, 0.07), smoothstep(-1.8, -0.7, rim));
        iris = mix(iris, vec3(0.04, 0.06, 0.05), fill(oval(deep - vec2(0.0, 1.0), vec2(3.1, 4.0))));

        // Slight crimson flare in eyes during Devil Union boost
        iris = mix(iris, vec3(0.98, 0.22, 0.32), uBoost * 0.45);

        ball = mix(ball, iris, fill(rim));
        // Upper lid shadow casting into the eye
        ball *= mix(vec3(1.0), vec3(0.72, 0.72, 0.78), smoothstep(3.2, 0.0, upper - p.y));

        // Glistening catchlights (large upper-left + small lower-right sparkle)
        float flare = 0.5 + 0.5 * sin(slant.x * 5.0 + slant.y * 3.0 + 0.6);
        float mainLight = fill(oval(front - vec2(-4.8, 4.4), vec2(2.6, 2.1)));
        float subLight = fill(length(deep - vec2(4.6, -4.0)) - 1.35) * fill(rim) * (0.45 + 0.55 * flare);
        ball = mix(ball, vec3(1.0), max(mainLight, subLight));

        vec3 c = mix(skin, ball, fill(opening) * smoothstep(1.0, 0.85, closed));

        // Lower lid fine ink line
        float under = fill(abs(p.y - lower) - 0.65) * step(-14.5, p.x) * step(p.x, 17.5) * 0.75;
        c = mix(c, vec3(0.16, 0.11, 0.11), under * (1.0 - closed));

        // Bold shonen upper lash line
        float thick = 4.6 * clamp((p.x + 16.5) / 22.0, 0.0, 1.0) * clamp((21.0 - p.x) / 7.5, 0.0, 1.0) * mix(1.0, 0.65, closed);
        float lash = max(p.y - upper - thick, upper - 0.5 - p.y);
        c = mix(c, vec3(0.08, 0.07, 0.09), fill(max(lash, max(-16.5 - p.x, p.x - 21.0))));

        // Upper eyelid crease
        float creaseY = upper + 5.2 - 0.008 * p.x * p.x;
        float crease = fill(abs(p.y - creaseY) - 0.55) * step(-11.0, p.x) * step(p.x, 13.0) * (1.0 - closed) * 0.55;
        c = mix(c, vec3(0.45, 0.28, 0.25), crease);

        return c;
      }

      void main() {
        // Warm anime skin base, kept brightly lit from front (open ~ 0.92 per face.md)
        vec3 baseSkin = vec3(0.965, 0.825, 0.735);
        vec3 shadeSkin = baseSkin * vec3(0.89, 0.72, 0.68);

        vec3 n = normalize(vWorldNormal);
        float turned = dot(n, normalize(uKeyDir)) * 0.5 + 0.5 + 0.24;
        float lit = smoothstep(0.44, 0.56, turned);
        vec3 col = mix(shadeSkin, baseSkin, lit);

        // Only draw facial features on front hemisphere of head (z > 0.08)
        if (vLocalPos.z > 0.06) {
          // Head spans roughly y in [-0.36, +0.42], x in [-0.34, +0.34]
          // Convert local head coords to millimeter-like face coords (~140mm face width)
          vec2 fm = vec2(vLocalPos.x * 235.0, vLocalPos.y * 235.0);

          // Subtle rosy blush near cheekbones
          float cheekL = smoothstep(20.0, 4.0, length(fm - vec2(-32.0, -18.0)));
          float cheekR = smoothstep(20.0, 4.0, length(fm - vec2(32.0, -18.0)));
          col = mix(col, vec3(0.96, 0.68, 0.62), (cheekL + cheekR) * 0.14);

          // Left & Right Asta Emerald Eyes (centered at x = ±24.5mm, y = -2.5mm)
          vec2 pRight = vec2(fm.x - 24.5, fm.y + 2.5);
          vec2 pLeft  = vec2(-fm.x - 24.5, fm.y + 2.5);

          if (fm.x > 0.0) {
            col = drawAstaEye(col, pRight, 1.0, uSlant, uClosed);
          } else {
            col = drawAstaEye(col, pLeft, -1.0, uSlant, uClosed);
          }

          // Thick expressive dark shonen eyebrows (slightly angled inward for determined energy)
          float bx = abs(fm.x) - 24.5;
          float browCurve = 18.5 + 0.16 * bx - 0.011 * bx * bx - uClosed * 2.2;
          float browThick = 3.2 * clamp((bx + 17.0) / 14.0, 0.0, 1.0) * clamp((19.0 - bx) / 8.0, 0.0, 1.0);
          float browD = max(abs(fm.y - browCurve) - browThick * 0.5, max(-17.0 - bx, bx - 19.0));
          col = mix(col, vec3(0.14, 0.12, 0.15), fill(browD));

          // Anime nose shadow leaf + tiny crisp nostril/tip stroke
          float noseLeaf = oval(fm - vec2(2.6, -21.0), vec2(3.6, 5.4));
          col = mix(col, shadeSkin * 0.94, fill(noseLeaf) * 0.65);
          float noseTick = max(abs(fm.y + 25.0) - 0.8, abs(fm.x - 0.8) - 2.6);
          col = mix(col, vec3(0.28, 0.17, 0.15), fill(noseTick));

          // Energetic wide open-mouthed anime grin (centered at y = -41.5mm)
          vec2 mp = vec2(fm.x, fm.y + 42.0);
          float mHalfW = 16.5;
          float mTop = 2.8 - 0.008 * mp.x * mp.x;
          float mBot = -10.5 + 0.044 * mp.x * mp.x;
          float mouthD = max(max(mp.y - mTop, mBot - mp.y), abs(mp.x) - mHalfW);

          // Mouth interior (warm coral-crimson) + bright upper teeth bar + subtle tongue highlight
          vec3 mouthCol = vec3(0.62, 0.22, 0.26);
          mouthCol = mix(mouthCol, vec3(0.86, 0.44, 0.46), smoothstep(-3.0, -9.5, mp.y));
          float teethBand = step(-1.8, mp.y);
          mouthCol = mix(mouthCol, vec3(0.98, 0.98, 0.99), teethBand);
          col = mix(col, mouthCol, fill(mouthD));

          // Crisp mouth outline
          float mouthBorder = abs(mouthD) - 0.85;
          col = mix(col, vec3(0.18, 0.10, 0.11), fill(mouthBorder));

          // Tiny chin shadow line
          float chinShadow = oval(fm - vec2(0.0, -58.5), vec2(7.0, 1.8));
          col = mix(col, shadeSkin * 0.92, fill(chinShadow) * 0.55);
        }

        // Subtle fringe shadow near hairline
        float topShade = smoothstep(0.14, 0.30, vLocalPos.y) * smoothstep(-0.05, 0.2, vLocalPos.z);
        col = mix(col, shadeSkin, topShade * 0.38);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

// ==================== 3. MEASURED LOFT GEOMETRY BUILDER ====================
/**
 * Builds a clean, closed, smoothly-shaded loft mesh from a table of cross-section slices.
 * Each slice: { y, rx, rzF, rzB, sq = 0.22, zOff = 0, xOff = 0 }
 */
function buildLoftGeometry(slices, radialSegs = 28, capBottom = true, capTop = true) {
  const positions = [];
  const uvs = [];
  const indices = [];

  const ringCount = slices.length;
  const cols = radialSegs + 1;

  for (let r = 0; r < ringCount; r++) {
    const s = slices[r];
    const v = r / Math.max(1, ringCount - 1);
    const sq = s.sq ?? 0.18;
    const zOff = s.zOff ?? 0;
    const xOff = s.xOff ?? 0;

    for (let c = 0; c <= radialSegs; c++) {
      const u = c / radialSegs;
      const a = u * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Superellipse power for subtle flat-front / square-shoulder anime silhouette
      const exp = 1.0 - sq * 0.38;
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), exp);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), exp);
      const rz = sa >= 0 ? s.rzF : s.rzB;

      positions.push(xOff + sx * s.rx, s.y, zOff + sz * rz);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < ringCount - 1; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = (r + 1) * cols + c;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  if (capBottom && slices[0].rx > 0.001) {
    const centerIdx = positions.length / 3;
    positions.push(slices[0].xOff ?? 0, slices[0].y, slices[0].zOff ?? 0);
    uvs.push(0.5, 0);
    for (let c = 0; c < radialSegs; c++) {
      indices.push(centerIdx, c, c + 1);
    }
  }

  if (capTop && slices[ringCount - 1].rx > 0.001) {
    const topStart = (ringCount - 1) * cols;
    const centerIdx = positions.length / 3;
    const top = slices[ringCount - 1];
    positions.push(top.xOff ?? 0, top.y, top.zOff ?? 0);
    uvs.push(0.5, 1);
    for (let c = 0; c < radialSegs; c++) {
      indices.push(centerIdx, topStart + c + 1, topStart + c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single sculpted anime hair spike (lens-shaped cross-section along a curved spine)
 */
function buildHairSpikeGeometry({ length = 0.42, width = 0.13, depth = 0.075, bend = 0.09, twist = 0 }) {
  const segs = 7;
  const slices = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    // Bulge slightly near base (t=0.22), then taper cleanly to a sharp anime tip
    const profile = t < 0.25 ? 0.62 + (t / 0.25) * 0.38 : Math.pow(1 - (t - 0.25) / 0.75, 0.82);
    const rx = Math.max(0.003, width * 0.5 * profile);
    const rz = Math.max(0.003, depth * 0.5 * profile);
    const curveZ = Math.sin(t * Math.PI * 0.75) * bend;
    const curveX = t * t * twist;
    slices.push({ y: t * length, rx, rzF: rz, rzB: rz * 0.85, sq: 0.35, zOff: curveZ, xOff: curveX });
  }
  return buildLoftGeometry(slices, 10, true, false);
}

// ==================== 4. PAINTED ANIME CANVAS TEXTURES ====================
/**
 * Crisp painted texture for Asta's black headband: crimson 4-pointed star emblem + gold squad mark
 */
function createHeadbandTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep obsidian cloth base
  ctx.fillStyle = '#181822';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle top & bottom stitched border seams
  ctx.fillStyle = '#2b2b3a';
  ctx.fillRect(0, 14, 1024, 8);
  ctx.fillRect(0, 234, 1024, 8);

  // UV mapping: u=0.25 corresponds to +Z (front forehead center!)
  // Draw bold crimson four-pointed anime star + side slash bar at u=0.25 (x=256)
  const cx = 256;
  const cy = 128;
  ctx.fillStyle = '#dc1f3c';
  ctx.strokeStyle = '#09070c';
  ctx.lineWidth = 6;

  // Wide crimson horizontal wing streak
  ctx.beginPath();
  ctx.moveTo(cx - 120, cy + 8);
  ctx.lineTo(cx - 32, cy - 22);
  ctx.lineTo(cx, cy - 82);
  ctx.lineTo(cx + 32, cy - 22);
  ctx.lineTo(cx + 120, cy + 8);
  ctx.lineTo(cx + 32, cy + 28);
  ctx.lineTo(cx, cy + 82);
  ctx.lineTo(cx - 32, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner bright crimson highlight diamond
  ctx.fillStyle = '#ff3b5c';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 42);
  ctx.lineTo(cx + 18, cy);
  ctx.lineTo(cx, cy + 42);
  ctx.lineTo(cx - 18, cy);
  ctx.closePath();
  ctx.fill();

  // Gold Black Bulls emblem patch on left temple (u ~ 0.14 -> x ~ 142)
  const gx = 132;
  ctx.fillStyle = '#e8be5a';
  ctx.strokeStyle = '#110d14';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(gx, cy, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stylized bull horns silhouette inside gold badge
  ctx.fillStyle = '#18141f';
  ctx.beginPath();
  ctx.moveTo(gx - 22, cy - 16);
  ctx.quadraticCurveTo(gx - 12, cy + 4, gx, cy + 4);
  ctx.quadraticCurveTo(gx + 12, cy + 4, gx + 22, cy - 16);
  ctx.lineTo(gx + 14, cy + 16);
  ctx.lineTo(gx, cy + 24);
  ctx.lineTo(gx - 14, cy + 16);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Painted cel-shaded anime torso texture (broad soft muscular lines for pecs, 6-pack abs, collarbones)
 */
function createTorsoSkinTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm sunlit peach base
  ctx.fillStyle = '#f6d2ba';
  ctx.fillRect(0, 0, 512, 512);

  // Front of loft is at u = 0.25 -> x = 128
  const fx = 128;

  // Soft rosy-terracotta shade strokes (never sharp black boxes)
  ctx.fillStyle = '#dca28a';

  // Collarbone shades
  ctx.beginPath();
  ctx.ellipse(fx - 34, 92, 26, 6, -0.22, 0, Math.PI * 2);
  ctx.ellipse(fx + 34, 92, 26, 6, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Sculpted pectoral under-shadows
  ctx.beginPath();
  ctx.ellipse(fx - 30, 178, 28, 12, 0.08, 0, Math.PI * 2);
  ctx.ellipse(fx + 30, 178, 28, 12, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Center sternum & linea alba
  ctx.fillRect(fx - 3, 152, 6, 178);

  // 6-Pack abdominal block shadows (3 pairs)
  [226, 272, 318].forEach((ay, idx) => {
    const w = 22 - idx * 2;
    ctx.beginPath();
    ctx.roundRect(fx - w - 6, ay, w, 32, 8);
    ctx.roundRect(fx + 6, ay, w, 32, 8);
    ctx.fill();
  });

  // Delicate anime ink accents under pecs & abs
  ctx.strokeStyle = 'rgba(112, 56, 48, 0.65)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fx - 54, 184);
  ctx.quadraticCurveTo(fx - 28, 196, fx - 4, 184);
  ctx.moveTo(fx + 54, 184);
  ctx.quadraticCurveTo(fx + 28, 196, fx + 4, 184);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Painted open Grimoire parchment texture with arcane script & crimson anti-magic sigils
 */
function createGrimoirePageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Aged parchment gradient
  const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 340);
  grad.addColorStop(0, '#d8be8c');
  grad.addColorStop(0.75, '#b69462');
  grad.addColorStop(1, '#755838');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Tattered edge burn border
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 494, 494);

  // Arcane script lines (hand-drawn grid of ancient runes)
  ctx.strokeStyle = 'rgba(52, 32, 18, 0.72)';
  ctx.lineWidth = 4;
  for (let row = 0; row < 12; row++) {
    const y = 58 + row * 34;
    ctx.beginPath();
    ctx.moveTo(48, y);
    for (let x = 56; x < 464; x += 22) {
      const jig = ((row * 17 + x) % 7) - 3;
      ctx.lineTo(x, y + jig);
    }
    ctx.stroke();
  }

  // Glowing crimson anti-magic seal in center of page
  ctx.strokeStyle = 'rgba(220, 31, 60, 0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 256, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 62, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== 5. MAIN PROCEDURAL ANIME ASTA BUILDER ====================
export function buildAnimeAstaCharacter() {
  const root = new THREE.Group();
  const toonMats = [];

  // Shared anime materials
  const skinMat = createAnimeToonMaterial({ color: 0xf6d2ba, kind: 0, open: 0.62, rimStrength: 0.35 });
  const torsoSkinTex = createTorsoSkinTexture();
  const torsoSkinMat = createAnimeToonMaterial({
    color: 0xf6d2ba,
    kind: 0,
    open: 0.6,
    map: torsoSkinTex,
    rimStrength: 0.35,
  });
  const darkClothMat = createAnimeToonMaterial({ color: 0x1a1d2a, kind: 1, open: 0.54, rimStrength: 1.15 });
  const capeMat = createAnimeToonMaterial({
    color: 0x161822,
    kind: 1,
    open: 0.52,
    side: THREE.DoubleSide,
    rimStrength: 1.25,
  });
  const goldMat = createAnimeToonMaterial({ color: 0xe8be5a, kind: 2, open: 0.62, rimStrength: 0.9 });
  const crimsonCordMat = createAnimeToonMaterial({ color: 0xb91c34, kind: 1, open: 0.56, rimStrength: 0.9 });
  const leatherMat = createAnimeToonMaterial({ color: 0x7a4e2d, kind: 2, open: 0.54, rimStrength: 0.85 });
  const hairMat = createAnimeToonMaterial({ color: 0xd5d8e0, kind: 3, open: 0.58, rimStrength: 0.95 });
  const headbandTex = createHeadbandTexture();
  const headbandMat = createAnimeToonMaterial({
    color: 0x181822,
    kind: 1,
    open: 0.6,
    map: headbandTex,
    rimStrength: 1.0,
  });
  const faceMat = createAnimeFaceMaterial();

  toonMats.push(
    skinMat,
    torsoSkinMat,
    darkClothMat,
    capeMat,
    goldMat,
    crimsonCordMat,
    leatherMat,
    hairMat,
    headbandMat
  );

  // Pivot group for breathing & hero posture
  const upperBody = new THREE.Group();
  root.add(upperBody);

  // ---------- A. MUSCULAR ATHLETIC TORSO (Measured loft table: hips -> abs -> chest -> traps) ----------
  const torsoSlices = [
    { y: -1.12, rx: 0.44, rzF: 0.25, rzB: 0.25, sq: 0.25 }, // hips/belt bottom
    { y: -0.88, rx: 0.42, rzF: 0.24, rzB: 0.24, sq: 0.28 }, // waist
    { y: -0.56, rx: 0.41, rzF: 0.26, rzB: 0.24, sq: 0.34 }, // lower abs
    { y: -0.22, rx: 0.48, rzF: 0.30, rzB: 0.26, sq: 0.36 }, // upper abs / ribs
    { y: 0.12,  rx: 0.59, rzF: 0.35, rzB: 0.28, sq: 0.38 }, // broad athletic pecs
    { y: 0.36,  rx: 0.62, rzF: 0.31, rzB: 0.27, sq: 0.34 }, // shoulder shelf
    { y: 0.50,  rx: 0.29, rzF: 0.21, rzB: 0.21, sq: 0.20 }, // thick muscular traps
  ];
  const torsoGeo = buildLoftGeometry(torsoSlices, 30, true, true);
  upperBody.add(createOutlinedMesh(torsoGeo, torsoSkinMat, 0xf6d2ba, true, 0.012));

  // Compact muscular neck (short athletic anime proportion — no giraffe neck!)
  const neckSlices = [
    { y: 0.42, rx: 0.24, rzF: 0.20, rzB: 0.20, sq: 0.16 },
    { y: 0.55, rx: 0.19, rzF: 0.18, rzB: 0.18, sq: 0.14 },
    { y: 0.66, rx: 0.18, rzF: 0.17, rzB: 0.17, sq: 0.12 },
  ];
  upperBody.add(createOutlinedMesh(buildLoftGeometry(neckSlices, 20), skinMat, 0xf6d2ba, true, 0.01));

  // ---------- B. CROPPED DARK TOP + GOLD CHEST CROSS + WIDE LEATHER BELT ----------
  const jacketSlices = [
    { y: 0.02, rx: 0.605, rzF: 0.365, rzB: 0.305, sq: 0.38 },
    { y: 0.19, rx: 0.635, rzF: 0.372, rzB: 0.308, sq: 0.38 },
    { y: 0.38, rx: 0.642, rzF: 0.328, rzB: 0.295, sq: 0.34 },
    { y: 0.49, rx: 0.31,  rzF: 0.23,  rzB: 0.23,  sq: 0.20 },
  ];
  const cropTopGeo = buildLoftGeometry(jacketSlices, 28, false, false);
  const jPos = cropTopGeo.attributes.position;
  for (let i = 0; i < jPos.count; i++) {
    const x = jPos.getX(i);
    const y = jPos.getY(i);
    const z = jPos.getZ(i);
    if (z > 0.14 && Math.abs(x) < 0.22 && y < 0.28) {
      jPos.setZ(i, z - 0.08);
    }
  }
  cropTopGeo.computeVertexNormals();
  upperBody.add(createOutlinedMesh(cropTopGeo, darkClothMat, 0x1a1d2a, false, 0.012));

  // Gold cross emblem on right chest (viewer's left)
  const chestCross = new THREE.Group();
  chestCross.add(
    new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.052, 0.03), goldMat),
    new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.17, 0.03), goldMat)
  );
  chestCross.position.set(-0.34, 0.16, 0.355);
  chestCross.rotation.y = -0.32;
  chestCross.rotation.z = 0.08;
  upperBody.add(chestCross);

  // Dark inner waistband + wide tan leather belt + gold buckle + side pouches
  const waistBandSlices = [
    { y: -1.10, rx: 0.465, rzF: 0.275, rzB: 0.27, sq: 0.26 },
    { y: -0.84, rx: 0.445, rzF: 0.265, rzB: 0.26, sq: 0.28 },
  ];
  upperBody.add(createOutlinedMesh(buildLoftGeometry(waistBandSlices, 28), darkClothMat, 0x1a1d2a, false, 0.011));

  const beltSlices = [
    { y: -1.16, rx: 0.495, rzF: 0.295, rzB: 0.29, sq: 0.28 },
    { y: -0.94, rx: 0.485, rzF: 0.288, rzB: 0.285, sq: 0.28 },
  ];
  upperBody.add(createOutlinedMesh(buildLoftGeometry(beltSlices, 28), leatherMat, 0x7a4e2d, false, 0.012));

  const buckle = new THREE.Group();
  const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.06), goldMat);
  const buckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.075), leatherMat);
  buckle.add(buckleFrame, buckleInner);
  buckle.position.set(0, -1.05, 0.29);
  upperBody.add(buckle);

  [-0.48, 0.48].forEach((px) => {
    const pouch = createOutlinedMesh(new THREE.BoxGeometry(0.15, 0.22, 0.14), leatherMat, 0x7a4e2d, false, 0.01);
    pouch.position.set(px, -1.07, 0.14);
    pouch.rotation.y = px < 0 ? -0.4 : 0.4;
    upperBody.add(pouch);
  });

  // ---------- C. ASYMMETRIC BLACK BULLS HALF-CAPE + CRIMSON CORD + GOLD CLASP ----------
  const capePivot = new THREE.Group();
  capePivot.position.set(0.26, 0.42, 0.0);
  upperBody.add(capePivot);

  const capeSegU = 20;
  const capeSegV = 12;
  const capePositions = [];
  const capeUvs = [];
  const capeIndices = [];

  for (let iv = 0; iv <= capeSegV; iv++) {
    const v = iv / capeSegV;
    for (let iu = 0; iu <= capeSegU; iu++) {
      const u = iu / capeSegU;
      // Wraps generously from front-left chest around left shoulder and across upper back
      const ang = -0.35 + u * 3.15;
      const flare = 0.36 + v * 0.48 + Math.sin(u * Math.PI * 3.0) * 0.045 * v;
      const x = Math.sin(ang) * flare + 0.04;
      const z = Math.cos(ang) * flare * 0.74;
      const y = 0.08 - v * 0.88 - Math.sin(u * Math.PI) * 0.07;
      capePositions.push(x, y, z);
      capeUvs.push(u, v);
    }
  }
  for (let iv = 0; iv < capeSegV; iv++) {
    for (let iu = 0; iu < capeSegU; iu++) {
      const a = iv * (capeSegU + 1) + iu;
      const b = a + 1;
      const d = (iv + 1) * (capeSegU + 1) + iu;
      const e = d + 1;
      capeIndices.push(a, d, b, b, d, e);
    }
  }
  const capeGeo = new THREE.BufferGeometry();
  capeGeo.setAttribute('position', new THREE.Float32BufferAttribute(capePositions, 3));
  capeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(capeUvs, 2));
  capeGeo.setIndex(capeIndices);
  capeGeo.computeVertexNormals();
  capePivot.add(createOutlinedMesh(capeGeo, capeMat, 0x161822, false, 0.013));

  const hemPts = [];
  for (let iu = 0; iu <= capeSegU; iu++) {
    const u = iu / capeSegU;
    const ang = -0.35 + u * 3.15;
    const flare = 0.36 + 0.48 + Math.sin(u * Math.PI * 3.0) * 0.045;
    hemPts.push(new THREE.Vector3(Math.sin(ang) * flare + 0.04, 0.08 - 0.88 - Math.sin(u * Math.PI) * 0.07, Math.cos(ang) * flare * 0.74));
  }
  capePivot.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemPts), 36, 0.024, 8, false), goldMat));

  const frontTrimPts = [];
  for (let iv = 0; iv <= 8; iv++) {
    const v = iv / 8;
    const ang = -0.35;
    const flare = 0.36 + v * 0.48;
    frontTrimPts.push(new THREE.Vector3(Math.sin(ang) * flare + 0.04, 0.08 - v * 0.88, Math.cos(ang) * flare * 0.74));
  }
  capePivot.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(frontTrimPts), 16, 0.022, 8, false), goldMat));

  const capeCrest = new THREE.Group();
  const crestShield = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.028, 6), goldMat);
  crestShield.rotation.x = Math.PI / 2;
  const crestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), darkClothMat);
  crestCore.position.z = 0.015;
  capeCrest.add(crestShield, crestCore);
  capeCrest.position.set(0.24, -0.38, 0.44);
  capeCrest.rotation.y = 0.42;
  capePivot.add(capeCrest);

  const clasp = createOutlinedMesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 16), goldMat, 0xe8be5a, false, 0.009);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(-0.07, -0.02, 0.33);
  capePivot.add(clasp);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, 0.42, 0.16),
    new THREE.Vector3(-0.22, 0.32, 0.34),
    new THREE.Vector3(0.02, 0.30, 0.36),
    new THREE.Vector3(0.21, 0.39, 0.32),
  ]);
  upperBody.add(createOutlinedMesh(new THREE.TubeGeometry(cordCurve, 24, 0.036, 10, false), crimsonCordMat, 0xb91c34, false, 0.008));

  // ---------- D. MUSCULAR ARMS & BOLD FORWARD CLENCHED RIGHT FIST ----------
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.64, 0.26, 0.04);
  upperBody.add(rightArmPivot);

  const rDeltoid = createOutlinedMesh(new THREE.SphereGeometry(0.23, 16, 14), darkClothMat, 0x1a1d2a, false, 0.012);
  rDeltoid.scale.set(1.06, 1.0, 0.96);
  rightArmPivot.add(rDeltoid);

  // Upper arm angles slightly outward & forward so elbow clears the ribcage cleanly
  const rUpperArmSlices = [
    { y: 0.0,   rx: 0.195, rzF: 0.185, rzB: 0.185, sq: 0.2 },
    { y: -0.32, rx: 0.18,  rzF: 0.175, rzB: 0.175, sq: 0.2 },
    { y: -0.58, rx: 0.155, rzF: 0.155, rzB: 0.155, sq: 0.2 },
  ];
  const rUpperArm = createOutlinedMesh(buildLoftGeometry(rUpperArmSlices, 16), darkClothMat, 0x1a1d2a, false, 0.011);
  rUpperArm.rotation.z = -0.42;
  rUpperArm.rotation.x = 0.26;
  rightArmPivot.add(rUpperArm);

  // Forearm & Clenched Fist projecting boldly forward & up toward viewer!
  const rForearmGroup = new THREE.Group();
  rForearmGroup.position.set(-0.24, -0.48, 0.16);
  rForearmGroup.rotation.set(0.82, 0.18, -0.35);
  rightArmPivot.add(rForearmGroup);

  const forearmSlices = [
    { y: 0.0,  rx: 0.155, rzF: 0.15, rzB: 0.15, sq: 0.2 },
    { y: 0.26, rx: 0.165, rzF: 0.16, rzB: 0.15, sq: 0.22 },
    { y: 0.54, rx: 0.13,  rzF: 0.12, rzB: 0.12, sq: 0.24 },
  ];
  rForearmGroup.add(createOutlinedMesh(buildLoftGeometry(forearmSlices, 16), skinMat, 0xf6d2ba, true, 0.011));

  // Bold sculpted clenched anime fist clearly visible in front of right shoulder
  const fist = new THREE.Group();
  fist.position.set(0, 0.62, 0.02);
  fist.add(createOutlinedMesh(new THREE.BoxGeometry(0.25, 0.22, 0.21), skinMat, 0xf6d2ba, true, 0.011));
  for (let f = 0; f < 4; f++) {
    const knuckle = createOutlinedMesh(new THREE.CylinderGeometry(0.038, 0.035, 0.14, 10), skinMat, 0xf6d2ba, true, 0.008);
    knuckle.rotation.x = Math.PI / 2;
    knuckle.position.set(-0.085 + f * 0.056, 0.08, 0.06);
    fist.add(knuckle);
  }
  const thumb = createOutlinedMesh(new THREE.CylinderGeometry(0.04, 0.044, 0.18, 10), skinMat, 0xf6d2ba, true, 0.008);
  thumb.rotation.z = Math.PI / 2.2;
  thumb.position.set(0.055, 0.03, 0.12);
  fist.add(thumb);
  rForearmGroup.add(fist);

  // Left Arm
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.62, 0.24, -0.02);
  leftArmPivot.rotation.set(0.18, 0, 0.22);
  upperBody.add(leftArmPivot);

  const lArmSlices = [
    { y: 0.0,   rx: 0.18, rzF: 0.18, rzB: 0.18, sq: 0.2 },
    { y: -0.45, rx: 0.155, rzF: 0.155, rzB: 0.155, sq: 0.2 },
    { y: -0.94, rx: 0.125, rzF: 0.12, rzB: 0.12, sq: 0.2 },
  ];
  leftArmPivot.add(createOutlinedMesh(buildLoftGeometry(lArmSlices, 16), skinMat, 0xf6d2ba, true, 0.011));
  const lHand = createOutlinedMesh(new THREE.SphereGeometry(0.12, 12, 12), skinMat, 0xf6d2ba, true, 0.01);
  lHand.position.set(0, -1.02, 0.03);
  leftArmPivot.add(lHand);

  // ---------- E. ANIME HEAD (Compact heroic neck seating + FULL hair crown + parted bangs!) ----------
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.88, 0.04);
  headPivot.scale.setScalar(1.07);
  upperBody.add(headPivot);

  const headSlices = [
    { y: -0.34, rx: 0.055, rzF: 0.085, rzB: 0.055, sq: 0.15, zOff: 0.045 },
    { y: -0.25, rx: 0.18,  rzF: 0.23,  rzB: 0.15,  sq: 0.22, zOff: 0.03 },
    { y: -0.14, rx: 0.265, rzF: 0.295, rzB: 0.22,  sq: 0.26, zOff: 0.015 },
    { y: 0.00,  rx: 0.295, rzF: 0.305, rzB: 0.27,  sq: 0.32, zOff: 0.005 },
    { y: 0.15,  rx: 0.305, rzF: 0.305, rzB: 0.30,  sq: 0.24, zOff: 0.0 },
    { y: 0.30,  rx: 0.265, rzF: 0.265, rzB: 0.28,  sq: 0.15, zOff: -0.01 },
    { y: 0.40,  rx: 0.14,  rzF: 0.14,  rzB: 0.16,  sq: 0.10, zOff: -0.015 },
  ];
  const headGeo = buildLoftGeometry(headSlices, 34, true, true);
  const hPos = headGeo.attributes.position;
  const hNorm = headGeo.attributes.normal;
  for (let i = 0; i < hPos.count; i++) {
    const x = hPos.getX(i);
    const y = hPos.getY(i);
    const z = hPos.getZ(i);
    if (z > 0.05) {
      const eggN = new THREE.Vector3(x * 1.1, (y - 0.02) * 0.85, z * 1.35).normalize();
      hNorm.setXYZ(i, eggN.x, eggN.y, eggN.z);
    }
  }
  hNorm.needsUpdate = true;
  headPivot.add(createOutlinedMesh(headGeo, faceMat, 0xf6d2ba, true, 0.011));

  // Small anime profile nose wedge
  const noseWedge = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.075, 4), skinMat);
  noseWedge.rotation.x = Math.PI / 2.2;
  noseWedge.rotation.y = Math.PI / 4;
  noseWedge.position.set(0, -0.095, 0.312);
  headPivot.add(noseWedge);

  // Anime Ears
  [-1, 1].forEach((side) => {
    const ear = createOutlinedMesh(new THREE.SphereGeometry(0.068, 12, 10), skinMat, 0xf6d2ba, true, 0.009);
    ear.scale.set(0.45, 1.35, 0.78);
    ear.position.set(side * 0.305, -0.04, -0.02);
    ear.rotation.z = side * -0.14;
    ear.rotation.y = side * 0.25;
    headPivot.add(ear);
  });

  // Wide Black Bulls Headband wrapping cleanly around forehead
  const hbSlices = [
    { y: 0.10,  rx: 0.330, rzF: 0.334, rzB: 0.330, sq: 0.22 },
    { y: 0.225, rx: 0.322, rzF: 0.324, rzB: 0.324, sq: 0.20 },
  ];
  const hbGeo = buildLoftGeometry(hbSlices, 36, false, false);
  const headbandMesh = createOutlinedMesh(hbGeo, headbandMat, 0x181822, false, 0.01);
  headbandMesh.rotation.x = -0.08;
  headPivot.add(headbandMesh);

  // Two dark headband ribbon tails extending cleanly outward behind hair
  [-0.08, 0.08].forEach((tx, idx) => {
    const tail = createOutlinedMesh(
      buildHairSpikeGeometry({ length: 0.36, width: 0.085, depth: 0.024, bend: -0.08, twist: tx * 0.5 }),
      darkClothMat,
      0x181822,
      false,
      0.008
    );
    tail.position.set(tx, 0.11, -0.34);
    tail.rotation.set(-1.95, idx === 0 ? -0.32 : 0.32, tx * 1.4);
    headPivot.add(tail);
  });

  // Spiky Ash-Silver Anime Hair (FULL crown skullcap + 30 sculpted spikes!)
  const hairGroup = new THREE.Group();
  headPivot.add(hairGroup);

  // FULL upper hair dome covering 100% of crown above headband (ZERO bare scalp anywhere!)
  const crownCapSlices = [
    { y: 0.14, rx: 0.318, rzF: 0.318, rzB: 0.322, sq: 0.20, zOff: -0.005 },
    { y: 0.26, rx: 0.316, rzF: 0.312, rzB: 0.322, sq: 0.18, zOff: -0.012 },
    { y: 0.37, rx: 0.255, rzF: 0.245, rzB: 0.265, sq: 0.14, zOff: -0.018 },
    { y: 0.44, rx: 0.12,  rzF: 0.11,  rzB: 0.13,  sq: 0.10, zOff: -0.02 },
  ];
  hairGroup.add(createOutlinedMesh(buildLoftGeometry(crownCapSlices, 28, true, true), hairMat, 0xd5d8e0, false, 0.011));

  // Back lower skull hair cover so nape is completely covered from behind
  const backCapGeo = new THREE.SphereGeometry(0.328, 22, 16, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.62);
  const backCap = createOutlinedMesh(backCapGeo, hairMat, 0xd5d8e0, false, 0.011);
  backCap.position.set(0, 0.05, -0.03);
  backCap.rotation.y = Math.PI;
  hairGroup.add(backCap);

  const addSpike = (opts, pos, rot) => {
    const sp = createOutlinedMesh(buildHairSpikeGeometry(opts), hairMat, 0xd5d8e0, false, 0.0105);
    sp.position.set(...pos);
    sp.rotation.set(...rot);
    hairGroup.add(sp);
    return sp;
  };

  // 1) Dramatic upward-sweeping spiky crown directly rising out of the headband
  const crownSpikes = [
    { o: { length: 0.48, width: 0.24, depth: 0.15, bend: -0.06 }, p: [0.0, 0.24, 0.16], r: [0.14, 0, -0.05] },
    { o: { length: 0.46, width: 0.22, depth: 0.14, bend: -0.05 }, p: [-0.14, 0.23, 0.14], r: [0.15, 0.18, 0.42] },
    { o: { length: 0.46, width: 0.22, depth: 0.14, bend: -0.05 }, p: [0.14, 0.23, 0.14], r: [0.15, -0.18, -0.42] },
    { o: { length: 0.42, width: 0.20, depth: 0.13, bend: -0.05 }, p: [-0.26, 0.20, 0.04], r: [0.08, 0.35, 0.86] },
    { o: { length: 0.42, width: 0.20, depth: 0.13, bend: -0.05 }, p: [0.26, 0.20, 0.04], r: [0.08, -0.35, -0.86] },
    { o: { length: 0.48, width: 0.24, depth: 0.16, bend: -0.08 }, p: [0.0, 0.30, -0.04], r: [-0.22, 0, 0.06] },
    { o: { length: 0.45, width: 0.22, depth: 0.14, bend: -0.07 }, p: [-0.18, 0.27, -0.08], r: [-0.24, 0.24, 0.54] },
    { o: { length: 0.45, width: 0.22, depth: 0.14, bend: -0.07 }, p: [0.18, 0.27, -0.08], r: [-0.24, -0.24, -0.54] },
  ];
  crownSpikes.forEach((s) => addSpike(s.o, s.p, s.r));

  // 2) Short parted forehead bangs (frames the brows & leaves Asta's bright emerald eyes 100% visible!)
  const bangSpikes = [
    { o: { length: 0.16, width: 0.08, depth: 0.042, bend: 0.04 }, p: [-0.015, 0.135, 0.325], r: [2.88, 0, 0.12] },
    { o: { length: 0.14, width: 0.075, depth: 0.04, bend: 0.04 }, p: [-0.12, 0.135, 0.305], r: [2.86, 0.22, -0.32] },
    { o: { length: 0.14, width: 0.075, depth: 0.04, bend: 0.04 }, p: [0.12, 0.135, 0.305], r: [2.86, -0.22, 0.32] },
    { o: { length: 0.25, width: 0.11, depth: 0.055, bend: 0.06 }, p: [-0.24, 0.12, 0.22], r: [2.82, 0.46, -0.22] },
    { o: { length: 0.25, width: 0.11, depth: 0.055, bend: 0.06 }, p: [0.24, 0.12, 0.22], r: [2.82, -0.46, 0.22] },
  ];
  bangSpikes.forEach((s) => addSpike(s.o, s.p, s.r));

  // 3) Side temple locks + rich layered back spikes
  const sideAndBackSpikes = [
    { o: { length: 0.30, width: 0.14, depth: 0.08, bend: 0.06 }, p: [-0.30, 0.05, 0.09], r: [2.25, 0.65, 0.72] },
    { o: { length: 0.30, width: 0.14, depth: 0.08, bend: 0.06 }, p: [0.30, 0.05, 0.09], r: [2.25, -0.65, -0.72] },
    { o: { length: 0.34, width: 0.16, depth: 0.10, bend: -0.05 }, p: [-0.31, 0.03, -0.08], r: [-0.35, 0.5, 1.38] },
    { o: { length: 0.34, width: 0.16, depth: 0.10, bend: -0.05 }, p: [0.31, 0.03, -0.08], r: [-0.35, -0.5, -1.38] },
    { o: { length: 0.36, width: 0.18, depth: 0.11, bend: -0.06 }, p: [-0.24, -0.08, -0.20], r: [-1.1, 0.4, 1.55] },
    { o: { length: 0.36, width: 0.18, depth: 0.11, bend: -0.06 }, p: [0.24, -0.08, -0.20], r: [-1.1, -0.4, -1.55] },
    { o: { length: 0.38, width: 0.21, depth: 0.13, bend: -0.07 }, p: [0.0, 0.12, -0.29], r: [-1.05, 0, 0] },
    { o: { length: 0.38, width: 0.20, depth: 0.13, bend: -0.06 }, p: [-0.15, 0.10, -0.27], r: [-1.08, 0.22, 0.42] },
    { o: { length: 0.38, width: 0.20, depth: 0.13, bend: -0.06 }, p: [0.15, 0.10, -0.27], r: [-1.08, -0.22, -0.42] },
    { o: { length: 0.35, width: 0.20, depth: 0.11, bend: -0.05 }, p: [0.0, -0.10, -0.28], r: [-2.18, 0, 0] },
    { o: { length: 0.33, width: 0.18, depth: 0.10, bend: -0.05 }, p: [-0.14, -0.12, -0.25], r: [-2.20, 0.18, 0.34] },
    { o: { length: 0.33, width: 0.18, depth: 0.10, bend: -0.05 }, p: [0.14, -0.12, -0.25], r: [-2.20, -0.18, -0.34] },
  ];
  sideAndBackSpikes.forEach((s) => addSpike(s.o, s.p, s.r));

  // ---------- F. FLOATING OPEN WEATHERED 5-LEAF GRIMOIRE ----------
  const grimoireGroup = new THREE.Group();
  grimoireGroup.position.set(1.18, -0.44, 0.42);
  grimoireGroup.rotation.set(0.28, -0.58, 0.18);
  root.add(grimoireGroup);

  const grimoireCoverMat = createAnimeToonMaterial({ color: 0x2d2018, kind: 2, open: 0.5, rimStrength: 1.1 });
  const grimoirePageTex = createGrimoirePageTexture();
  const grimoirePageMat = createAnimeToonMaterial({
    color: 0xcab082,
    kind: 1,
    open: 0.72,
    map: grimoirePageTex,
    side: THREE.DoubleSide,
    rimStrength: 0.6,
  });
  toonMats.push(grimoireCoverMat, grimoirePageMat);

  // Spine
  grimoireGroup.add(createOutlinedMesh(new THREE.BoxGeometry(0.11, 0.76, 0.09), grimoireCoverMat, 0x2d2018, false, 0.009));

  // Left & Right Open Wing Covers + Pages
  const leftPagePivot = new THREE.Group();
  leftPagePivot.position.set(-0.04, 0, 0);
  leftPagePivot.rotation.y = 0.42;
  grimoireGroup.add(leftPagePivot);

  const lCover = createOutlinedMesh(new THREE.BoxGeometry(0.52, 0.76, 0.036), grimoireCoverMat, 0x2d2018, false, 0.009);
  lCover.position.set(-0.26, 0, -0.02);
  const lPage = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.70, 0.03), grimoirePageMat);
  lPage.position.set(-0.24, 0, 0.018);
  leftPagePivot.add(lCover, lPage);

  const rightPagePivot = new THREE.Group();
  rightPagePivot.position.set(0.04, 0, 0);
  rightPagePivot.rotation.y = -0.42;
  grimoireGroup.add(rightPagePivot);

  const rCover = createOutlinedMesh(new THREE.BoxGeometry(0.52, 0.76, 0.036), grimoireCoverMat, 0x2d2018, false, 0.009);
  rCover.position.set(0.26, 0, -0.02);
  const rPage = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.70, 0.03), grimoirePageMat);
  rPage.position.set(0.24, 0, 0.018);
  rightPagePivot.add(rCover, rPage);

  // Subtle glowing crimson-gold rune halo floating right off the Grimoire pages
  const grimoireGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff2e4c,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const grimoireHalo = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.28, 32), grimoireGlowMat);
  grimoireHalo.position.set(0, 0.04, 0.24);
  grimoireGroup.add(grimoireHalo);

  // Position character cleanly centered vertically in HoloCore3D stage
  root.position.set(-0.08, -0.14, 0);
  root.scale.setScalar(1.06);

  // ---------- G. LIVING IDLE, BLINKING, EYE GLISTEN & CAPE SWAY ANIMATION ----------
  let nextBlinkAt = 2.1;
  let blinkElapsed = -1;
  const worldHeadPos = new THREE.Vector3();
  const headQuat = new THREE.Quaternion();
  const invHeadQuat = new THREE.Quaternion();
  const viewLocal = new THREE.Vector3();

  const update = (t, dt, boost) => {
    // 1) Natural breathing + energetic subtle fist motion
    const breath = Math.sin(t * 2.15);
    upperBody.position.y = breath * 0.032;
    headPivot.rotation.y = Math.sin(t * 0.85) * 0.075;
    headPivot.rotation.x = Math.sin(t * 1.1) * 0.03 - boost * 0.06;

    // Energetic fist pump on tap / overdrive
    rightArmPivot.rotation.x = Math.sin(t * 2.15) * 0.04 - boost * 0.24;
    rightArmPivot.rotation.z = Math.sin(t * 1.4) * 0.03 - boost * 0.14;

    // 2) Springy Black Bulls half-cape sway
    capePivot.rotation.z = Math.sin(t * 2.4) * 0.045 + boost * 0.18;
    capePivot.rotation.x = Math.cos(t * 1.9) * 0.035 + boost * 0.12;

    // 3) Hovering Grimoire bob, tilt & breathing pages
    grimoireGroup.position.y = -0.46 + Math.sin(t * 2.6 + 0.8) * 0.11 + boost * 0.18;
    grimoireGroup.rotation.y = -0.58 + Math.sin(t * 1.2) * 0.12;
    grimoireGroup.rotation.z = 0.18 + Math.cos(t * 1.8) * 0.05;
    leftPagePivot.rotation.y = 0.40 + Math.sin(t * 3.0) * 0.08 + boost * 0.16;
    rightPagePivot.rotation.y = -0.40 - Math.sin(t * 3.0) * 0.08 - boost * 0.16;
    grimoireHalo.rotation.z = t * (1.2 + boost * 4.5);
    grimoireGlowMat.opacity = 0.34 + Math.sin(t * 4.2) * 0.12 + boost * 0.45;

    // 4) Realistic anime blinking (0.075s down -> 0.09s shut -> 0.17s up every 2.4-4.2s)
    if (blinkElapsed < 0 && t >= nextBlinkAt) {
      blinkElapsed = 0;
    }
    let closed = 0;
    if (blinkElapsed >= 0) {
      blinkElapsed += dt;
      if (blinkElapsed < 0.075) {
        closed = blinkElapsed / 0.075;
      } else if (blinkElapsed < 0.165) {
        closed = 1;
      } else if (blinkElapsed < 0.335) {
        closed = 1 - (blinkElapsed - 0.165) / 0.17;
      } else {
        blinkElapsed = -1;
        nextBlinkAt = t + 2.4 + Math.random() * 1.9;
        closed = 0;
      }
    }
    faceMat.uniforms.uClosed.value = closed;

    // 5) Pass viewer angle into face shader for sliding eye glisten
    headPivot.getWorldPosition(worldHeadPos);
    headPivot.getWorldQuaternion(headQuat);
    invHeadQuat.copy(headQuat).invert();
    viewLocal.set(0, 0, 6.75).sub(worldHeadPos).applyQuaternion(invHeadQuat).normalize();
    faceMat.uniforms.uSlant.value.set(
      THREE.MathUtils.clamp(viewLocal.x * 1.2, -1, 1),
      THREE.MathUtils.clamp(viewLocal.y * 1.2, -1, 1)
    );

    // 6) Sync Devil Union boost across toon & face shaders
    faceMat.uniforms.uBoost.value = boost;
    for (let i = 0; i < toonMats.length; i++) {
      toonMats[i].uniforms.uBoost.value = boost;
    }
  };

  return { group: root, update };
}
