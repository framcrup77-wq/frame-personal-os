import React, { useEffect, useRef } from 'react';

export function CyberFXLayer({ enabled = true, examMode = false, animeTheme = 'clover' }) {
  const bgCanvasRef = useRef(null);
  const clickCanvasRef = useRef(null);
  const isSolo = animeTheme === 'solo';

  // 1. Ambient Background Embers & Shadow/Anti-Magic Streaks (z-0)
  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = bgCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const count = Math.min(62, Math.max(30, Math.floor((width * height) / 24000)));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: -(0.18 + Math.random() * 0.42),
      r: 1.2 + Math.random() * 2.1,
      hue: i % 3 === 0 ? 'primary' : i % 3 === 1 ? 'secondary' : 'ember',
      alpha: 0.28 + Math.random() * 0.55,
    }));

    let slash = null;
    let nextSlashAt = performance.now() + 2000;

    const pointer = { x: -999, y: -999 };
    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let animId = 0;

    const draw = (now) => {
      animId = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx + Math.sin(now * 0.001 + i) * 0.12;
        n.y += n.vy;
        if (n.x < -12) n.x = width + 12;
        if (n.x > width + 12) n.x = -12;
        if (n.y < -12) {
          n.y = height + 12;
          n.x = Math.random() * width;
        }

        const color = isSolo
          ? n.hue === 'primary'
            ? `rgba(56, 189, 248, ${n.alpha})`
            : n.hue === 'secondary'
              ? `rgba(186, 230, 253, ${n.alpha})`
              : `rgba(14, 165, 233, ${n.alpha * 0.85})`
          : examMode
            ? n.hue === 'secondary'
              ? `rgba(245, 185, 66, ${n.alpha})`
              : `rgba(255, 77, 77, ${n.alpha * 0.85})`
            : n.hue === 'primary'
              ? `rgba(255, 46, 76, ${n.alpha})`
              : n.hue === 'secondary'
                ? `rgba(232, 190, 90, ${n.alpha})`
                : `rgba(251, 113, 133, ${n.alpha * 0.85})`;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const lineAlpha = (1 - dist / 145) * 0.28;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = isSolo
            ? `rgba(56, 189, 248, ${lineAlpha})`
            : examMode
              ? `rgba(245, 185, 66, ${lineAlpha})`
              : `rgba(255, 46, 76, ${lineAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      if (!slash && now >= nextSlashAt) {
        slash = {
          x: Math.random() * width * 0.72 + width * 0.14,
          y: Math.random() * height * 0.28,
          vx: 9 + Math.random() * 5,
          vy: 3.4 + Math.random() * 2.5,
          life: 1,
        };
      }
      if (slash) {
        const tailX = slash.x - slash.vx * 12;
        const tailY = slash.y - slash.vy * 12;
        const grad = ctx.createLinearGradient(slash.x, slash.y, tailX, tailY);
        if (isSolo) {
          grad.addColorStop(0, `rgba(224, 242, 254, ${slash.life * 0.92})`);
          grad.addColorStop(0.35, `rgba(56, 189, 248, ${slash.life * 0.72})`);
          grad.addColorStop(1, 'rgba(2, 132, 199, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 224, 150, ${slash.life * 0.9})`);
          grad.addColorStop(0.35, `rgba(255, 46, 76, ${slash.life * 0.65})`);
          grad.addColorStop(1, 'rgba(255, 46, 76, 0)');
        }
        ctx.beginPath();
        ctx.moveTo(slash.x, slash.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.9;
        ctx.stroke();

        slash.x += slash.vx;
        slash.y += slash.vy;
        slash.life -= 0.024;
        if (slash.life <= 0 || slash.x > width + 80 || slash.y > height + 80) {
          slash = null;
          nextSlashAt = now + 4200 + Math.random() * 4800;
        }
      }
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [enabled, examMode, isSolo]);

  // 2. Global Foreground Click Aura, Energy Slash & Magic Sparks (z-[120], on-demand loop)
  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = clickCanvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const bursts = [];
    let rafId = 0;

    const renderBursts = (now) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const age = (now - b.start) / b.duration;
        if (age >= 1) {
          bursts.splice(i, 1);
          continue;
        }

        const ease = 1 - Math.pow(1 - age, 3);
        const fade = 1 - age;

        const flashR = 10 + ease * (b.strong ? 36 : 26);
        const flashGrad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, flashR);
        if (isSolo) {
          flashGrad.addColorStop(0, `rgba(224, 242, 254, ${fade * 0.58})`);
          flashGrad.addColorStop(0.45, `rgba(56, 189, 248, ${fade * 0.36})`);
          flashGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');
        } else {
          flashGrad.addColorStop(0, `rgba(255, 232, 163, ${fade * 0.55})`);
          flashGrad.addColorStop(0.45, `rgba(255, 46, 76, ${fade * 0.32})`);
          flashGrad.addColorStop(1, 'rgba(255, 46, 76, 0)');
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, flashR, 0, Math.PI * 2);
        ctx.fillStyle = flashGrad;
        ctx.fill();

        const ringR = 6 + ease * (b.strong ? 52 : 38);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(age * 1.4);

        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = isSolo
          ? b.strong
            ? `rgba(186, 230, 253, ${fade * 0.94})`
            : `rgba(56, 189, 248, ${fade * 0.88})`
          : b.strong
            ? `rgba(232, 190, 90, ${fade * 0.92})`
            : `rgba(255, 46, 76, ${fade * 0.85})`;
        ctx.lineWidth = Math.max(0.8, 2.4 * fade);
        ctx.stroke();

        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.arc(0, 0, ringR * 0.68, 0, Math.PI * 2);
        ctx.strokeStyle = isSolo
          ? `rgba(56, 189, 248, ${fade * 0.78})`
          : `rgba(255, 46, 76, ${fade * 0.72})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);

        const slashLen = (b.strong ? 38 : 26) * (0.4 + ease * 0.8);
        ctx.rotate(b.slashAngle);
        const slashGrad = ctx.createLinearGradient(-slashLen, 0, slashLen, 0);
        if (isSolo) {
          slashGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
          slashGrad.addColorStop(0.5, `rgba(224, 242, 254, ${fade * 0.96})`);
          slashGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          slashGrad.addColorStop(0, 'rgba(255, 46, 76, 0)');
          slashGrad.addColorStop(0.5, `rgba(255, 240, 190, ${fade * 0.95})`);
          slashGrad.addColorStop(1, 'rgba(255, 46, 76, 0)');
        }
        ctx.beginPath();
        ctx.moveTo(-slashLen, 0);
        ctx.lineTo(slashLen, 0);
        ctx.strokeStyle = slashGrad;
        ctx.lineWidth = Math.max(1, 2.6 * fade);
        ctx.stroke();
        ctx.restore();

        for (let s = 0; s < b.sparks.length; s++) {
          const sp = b.sparks[s];
          const dist = sp.speed * ease;
          const px = b.x + Math.cos(sp.angle) * dist;
          const py = b.y + Math.sin(sp.angle) * dist + age * age * 8;
          const tailDist = Math.max(0, dist - sp.tail * (1 - age * 0.5));
          const tx = b.x + Math.cos(sp.angle) * tailDist;
          const ty = b.y + Math.sin(sp.angle) * tailDist + age * age * 8;

          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.strokeStyle = isSolo
            ? sp.gold
              ? `rgba(224, 242, 254, ${fade * 0.96})`
              : `rgba(56, 189, 248, ${fade * 0.96})`
            : sp.gold
              ? `rgba(243, 207, 122, ${fade * 0.95})`
              : `rgba(255, 46, 76, ${fade * 0.95})`;
          ctx.lineWidth = sp.size * fade;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      if (bursts.length > 0) {
        rafId = requestAnimationFrame(renderBursts);
      } else {
        rafId = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const target = e.target;
      const isInteractive = !!(target && target.closest && target.closest('button, a, [role="button"]'));
      const sparkCount = isInteractive ? 16 : 11;

      const sparks = Array.from({ length: sparkCount }, (_, idx) => ({
        angle: (idx / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
        speed: (isInteractive ? 38 : 26) + Math.random() * (isInteractive ? 38 : 24),
        tail: 7 + Math.random() * 9,
        size: 1.6 + Math.random() * 1.8,
        gold: idx % 2 === 0,
      }));

      bursts.push({
        x: e.clientX,
        y: e.clientY,
        start: performance.now(),
        duration: isInteractive ? 440 : 360,
        strong: isInteractive,
        slashAngle: (Math.random() > 0.5 ? -0.58 : 0.58) + (Math.random() - 0.5) * 0.25,
        sparks,
      });

      if (bursts.length > 10) bursts.shift();
      if (!rafId) {
        rafId = requestAnimationFrame(renderBursts);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [enabled, isSolo]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-90"
      />
      <canvas
        ref={clickCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[120]"
      />
    </>
  );
}
