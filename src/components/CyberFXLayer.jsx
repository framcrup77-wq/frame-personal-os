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

    // Floating stardust & constellation particles
    const count = Math.min(58, Math.max(28, Math.floor((width * height) / 26000)));
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.34 - 0.08,
      r: 1.1 + Math.random() * 1.9,
      hue: i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'emerald' : 'sky',
      alpha: 0.25 + Math.random() * 0.5,
    }));

    // Occasional twilight shooting stars (matching the anime sky observatory)
    let meteor = null;
    let nextMeteorAt = performance.now() + 2200;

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

      // Update & draw stardust nodes + soft cursor energy threads
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -10) n.x = width + 10;
        if (n.x > width + 10) n.x = -10;
        if (n.y < -10) n.y = height + 10;
        if (n.y > height + 10) n.y = -10;

        const color = examMode
          ? n.hue === 'gold'
            ? `rgba(245, 185, 66, ${n.alpha})`
            : `rgba(251, 146, 60, ${n.alpha * 0.85})`
          : n.hue === 'gold'
            ? `rgba(232, 190, 90, ${n.alpha})`
            : n.hue === 'emerald'
              ? `rgba(46, 229, 157, ${n.alpha})`
              : `rgba(56, 189, 248, ${n.alpha * 0.85})`;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        // Connect near pointer for futuristic interactive energy web
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const lineAlpha = (1 - dist / 140) * 0.28;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = examMode
            ? `rgba(245, 185, 66, ${lineAlpha})`
            : `rgba(46, 229, 157, ${lineAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Shooting star trail
      if (!meteor && now >= nextMeteorAt) {
        meteor = {
          x: Math.random() * width * 0.75 + width * 0.15,
          y: Math.random() * height * 0.25,
          vx: 8 + Math.random() * 5,
          vy: 3.5 + Math.random() * 2.5,
          life: 1,
        };
      }
      if (meteor) {
        const tailX = meteor.x - meteor.vx * 11;
        const tailY = meteor.y - meteor.vy * 11;
        const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 245, 200, ${meteor.life * 0.85})`);
        grad.addColorStop(0.4, `rgba(46, 229, 157, ${meteor.life * 0.4})`);
        grad.addColorStop(1, 'rgba(46, 229, 157, 0)');
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        meteor.life -= 0.022;
        if (meteor.life <= 0 || meteor.x > width + 80 || meteor.y > height + 80) {
          meteor = null;
          nextMeteorAt = now + 4500 + Math.random() * 5000;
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
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}
