import React, { useEffect, useRef } from 'react';

export function CyberFXLayer({ enabled = true, examMode = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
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

    // Rising Anti-Magic Crimson embers & Antique Gold Grimoire sparks
    const count = Math.min(62, Math.max(30, Math.floor((width * height) / 24000)));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: -(0.18 + Math.random() * 0.42),
      r: 1.2 + Math.random() * 2.1,
      hue: i % 3 === 0 ? 'crimson' : i % 3 === 1 ? 'gold' : 'ember',
      alpha: 0.28 + Math.random() * 0.55,
    }));

    // Occasional Anti-Magic crimson-gold slash / meteor streaks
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

        const color = examMode
          ? n.hue === 'gold'
            ? `rgba(245, 185, 66, ${n.alpha})`
            : `rgba(255, 77, 77, ${n.alpha * 0.85})`
          : n.hue === 'crimson'
            ? `rgba(255, 46, 76, ${n.alpha})`
            : n.hue === 'gold'
              ? `rgba(232, 190, 90, ${n.alpha})`
              : `rgba(251, 113, 133, ${n.alpha * 0.85})`;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Connect nearby embers toward pointer with subtle Anti-Magic mana threads
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 145) {
          const lineAlpha = (1 - dist / 145) * 0.30;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = examMode
            ? `rgba(245, 185, 66, ${lineAlpha})`
            : `rgba(255, 46, 76, ${lineAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }

      // Crimson-Gold Anti-Magic Streak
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
        grad.addColorStop(0, `rgba(255, 224, 150, ${slash.life * 0.9})`);
        grad.addColorStop(0.35, `rgba(255, 46, 76, ${slash.life * 0.65})`);
        grad.addColorStop(1, 'rgba(255, 46, 76, 0)');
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
  }, [enabled, examMode]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}
