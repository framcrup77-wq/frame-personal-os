import React from 'react';
import { useTextScramble } from '../hooks/useTextScramble';
import { sfx } from '../utils/sfx';

export function ScrambleText({ text, className = '' }) {
  const { display, trigger } = useTextScramble(text, 140);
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
  const { display, trigger } = useTextScramble(scrambleLabel || '', 140);

  const variantClasses = {
    solid: 'hud-btn-solid',
    ghost: 'hud-btn',
    crimson:
      'rounded-xl border border-[#fb4d6a]/45 bg-[#fb4d6a]/15 text-[#ff7088] hover:bg-[#fb4d6a]/28 hover:text-white transition-all duration-150 active:scale-[0.97]',
    subtle:
      'rounded-xl border border-white/12 bg-white/[0.05] text-slate-200 hover:border-white/25 hover:bg-white/[0.1] hover:text-white transition-all duration-150 active:scale-[0.97]',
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
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide disabled:opacity-40 disabled:cursor-not-allowed ${variantClasses[variant] || variantClasses.ghost} ${className}`}
    >
      {scrambleLabel ? display : children}
    </button>
  );
}

export function SegmentedMeter({ percent = 0, tone = 'accent', className = '' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const barStyle =
    tone === 'crimson'
      ? 'from-[#e11d48] to-[#fb7185]'
      : tone === 'cyan'
      ? 'from-[#38bdf8] to-[#22d3ee]'
      : tone === 'gold'
      ? 'from-[#d97706] to-[#fde047]'
      : tone === 'emerald'
      ? 'from-[#10b981] to-[#34d399]'
      : 'from-[#ff2e4c] to-[#e8be5a]';

  return (
    <div
      className={`w-full h-2 rounded-full bg-white/[0.08] overflow-hidden ${className}`}
      aria-label={`${clamped}%`}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r ${barStyle} transition-all duration-300`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function HudPanel({ tag, rightTag, children, className = '', gold = false }) {
  return (
    <section className={`${gold ? 'glass-card-gold' : 'hud-panel'} p-4 sm:p-5 ${className}`}>
      {(tag || rightTag) && (
        <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-white/[0.08] text-xs">
          <span className={`font-bold tracking-wide ${gold ? 'text-[#f3cf7a]' : 'text-slate-100'}`}>
            {tag}
          </span>
          {rightTag && (
            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[10px] text-slate-300">
              {rightTag}
            </span>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
