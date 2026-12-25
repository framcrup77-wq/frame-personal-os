import React from 'react';
import { useTextScramble } from '../hooks/useTextScramble';
import { sfx } from '../utils/sfx';

export function ScrambleText({ text, className = '' }) {
  const { display, trigger } = useTextScramble(text, 160);
  return (
    <span onMouseEnter={trigger} className={className}>
      {display}
    </span>
  );
}

export function HudButton({
  children,
  onClick,
  variant = 'ghost',
  disabled = false,
  className = '',
  scrambleLabel = null,
  type = 'button',
  title,
}) {
  const { display, trigger } = useTextScramble(scrambleLabel || '', 155);

  const variantClasses = {
    solid: 'hud-btn-solid hud-chamfer-sm',
    ghost: 'hud-btn hud-brackets',
    crimson: 'border border-[#ff3b5c]/60 bg-[#ff3b5c]/15 text-[#ff3b5c] hover:bg-[#ff3b5c]/30 hover:text-white transition-colors duration-150',
    subtle: 'border border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/30 hover:text-white transition-colors duration-150',
  };

  return (
    <button
      type={type}
      title={title}
      disabled={disabled}
      onMouseEnter={() => {
        if (!disabled) {
          sfx.hover();
          if (scrambleLabel) trigger();
        }
      }}
      onClick={(e) => {
        if (!disabled) {
          sfx.click();
          onClick?.(e);
        }
      }}
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed ${variantClasses[variant] || variantClasses.ghost} ${className}`}
    >
      {scrambleLabel ? display : children}
    </button>
  );
}

export function SegmentedMeter({ percent = 0, segments = 18, tone = 'accent', className = '' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const filled = Math.round((clamped / 100) * segments);
  const fillClass =
    tone === 'crimson'
      ? 'bg-[#ff3b5c]'
      : tone === 'cyan'
      ? 'bg-[#00f0ff]'
      : tone === 'gold'
      ? 'bg-[#f5a623]'
      : 'hud-bg';

  return (
    <div className={`flex items-center gap-[2px] w-full ${className}`} aria-label={`${clamped}%`}>
      {Array.from({ length: segments }, (_, i) => (
        <span
          key={i}
          className={`h-[6px] flex-1 transition-colors duration-150 ${i < filled ? fillClass : 'bg-white/[0.08]'}`}
        />
      ))}
    </div>
  );
}

export function HudPanel({ tag, rightTag, children, className = '' }) {
  return (
    <section className={`hud-panel hud-brackets p-4 ${className}`}>
      {(tag || rightTag) && (
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/[0.08] font-mono text-[10px] tracking-widest uppercase">
          <span className="hud-text font-semibold">{tag}</span>
          {rightTag && <span className="text-zinc-400">{rightTag}</span>}
        </div>
      )}
      {children}
    </section>
  );
}
