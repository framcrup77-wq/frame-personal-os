import React, { useState, useEffect } from 'react';
import { Home, FileCheck2, Layers, Shield, Wallet, Volume2, VolumeX, BookOpen, Flame } from 'lucide-react';
import { useTextScramble } from '../hooks/useTextScramble';
import { sfx } from '../utils/sfx';

const DOCK_TABS = [
  { id: 'home',    code: '01', label: 'HOME',    icon: Home },
  { id: 'exam',    code: '02', label: 'EXAM',    icon: FileCheck2 },
  { id: 'stack',   code: '03', label: 'STACK',   icon: Layers },
  { id: 'vault',   code: '04', label: 'VAULT',   icon: Shield },
  { id: 'finance', code: '05', label: 'FINANCE', icon: Wallet },
];

function DockItem({ tab, active, badgeCount, onSelect }) {
  const Icon = tab.icon;
  const { display, trigger } = useTextScramble(`${tab.code} ${tab.label}`, 160);

  return (
    <button
      type="button"
      onMouseEnter={() => {
        sfx.hover();
        trigger();
      }}
      onClick={() => {
        sfx.lock();
        onSelect(tab.id);
      }}
      className={`relative flex flex-col items-center justify-center px-3 sm:px-5 py-2 transition-colors duration-150 ${
        active ? 'hud-text bg-white/[0.06]' : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.03]'
      }`}
    >
      {/* Circular SVG icon emblem (keeps CSS border-radius strictly 0px!) */}
      <div className="relative w-8 h-8 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="15.5"
            stroke="currentColor"
            strokeWidth={active ? '1.5' : '1'}
            strokeDasharray={active ? 'none' : '4 3'}
            opacity={active ? '1' : '0.45'}
          />
        </svg>
        <Icon className="w-4 h-4 relative z-10" strokeWidth={1.5} />
      </div>
      <span className="mt-1 font-mono text-[10px] tracking-widest uppercase whitespace-nowrap">{display}</span>
      {active && <span className="absolute bottom-0 inset-x-2 h-[2px] hud-bg" />}
      {badgeCount > 0 && (
        <span className="absolute top-1.5 right-2 px-1 bg-[#ff3b5c] text-[#040812] font-mono text-[9px] font-bold leading-tight">
          {badgeCount}
        </span>
      )}
    </button>
  );
}

export function HudChrome({
  activeTab,
  onTabChange,
  streak,
  sfxEnabled,
  onToggleSfx,
  onOpenCheatSheet,
  dueCount,
  mistakeCount,
  children,
}) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = clock.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = clock.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' }).toUpperCase();

  return (
    <div
      data-hud-mode={activeTab === 'exam' ? 'exam' : 'default'}
      className="cockpit-backdrop min-h-screen flex flex-col relative"
    >
      {/* Thin Glowing Outer Cockpit Frame Border */}
      <div
        className="pointer-events-none fixed inset-1.5 sm:inset-2.5 z-40 border"
        style={{
          borderColor: 'var(--hud-border)',
          boxShadow: 'inset 0 0 24px -14px var(--hud-glow)',
        }}
      >
        <span className="absolute -top-[1px] -left-[1px] w-4 h-4 border-t-2 border-l-2" style={{ borderColor: 'var(--hud-accent)' }} />
        <span className="absolute -top-[1px] -right-[1px] w-4 h-4 border-t-2 border-r-2" style={{ borderColor: 'var(--hud-accent)' }} />
        <span className="absolute -bottom-[1px] -left-[1px] w-4 h-4 border-b-2 border-l-2" style={{ borderColor: 'var(--hud-accent)' }} />
        <span className="absolute -bottom-[1px] -right-[1px] w-4 h-4 border-b-2 border-r-2" style={{ borderColor: 'var(--hud-accent)' }} />
      </div>

      {/* Global Slim Top Bar (52px) + Top Center Clock/Status Notch */}
      <header className="sticky top-0 z-30 h-[52px] px-4 sm:px-7 flex items-center justify-between bg-[#040812]/85 backdrop-blur-md border-b border-white/[0.08]">
        {/* Left: Brand + Online Telemetry */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 hud-bg shrink-0" />
          <span className="font-mono text-xs sm:text-sm font-bold tracking-widest text-white uppercase truncate">
            FRAME // OS
          </span>
          <span className="hidden lg:inline font-mono text-[10px] tracking-widest hud-text opacity-80">
            {activeTab === 'exam' ? 'MODE: DEEP_FOCUS' : 'STATUS: ONLINE'}
          </span>
        </div>

        {/* Center: Signature ITACHI Top Clock/Date Notch */}
        <div
          className="hidden md:flex flex-col items-center justify-center px-8 h-[48px] hud-notch border-x border-b bg-[#040812]/95"
          style={{ borderColor: 'var(--hud-border)' }}
        >
          <span className="font-mono text-sm font-bold tracking-widest text-white leading-none tabular-nums">
            {timeStr}
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] hud-text mt-1 leading-none">
            {dateStr}
          </span>
        </div>

        {/* Right: Streak + [SFX] + [CHEAT_SHEET] */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1 px-2 py-1 border border-white/10 bg-white/[0.03] font-mono text-[10px] tracking-widest text-zinc-200">
            <Flame className="w-3 h-3 text-[#f5a623]" strokeWidth={1.5} />
            <span className="hidden sm:inline">STREAK:</span>
            <span className="font-bold text-white">{String(streak).padStart(2, '0')}D</span>
          </div>

          <button
            type="button"
            onClick={onToggleSfx}
            className="flex items-center gap-1 px-2 py-1 border border-white/10 bg-white/[0.03] hover:border-white/30 font-mono text-[10px] tracking-widest uppercase text-zinc-300 hover:text-white transition-colors duration-150"
            title="Toggle Mechanical Web Audio SFX"
          >
            {sfxEnabled ? <Volume2 className="w-3 h-3 hud-text" strokeWidth={1.5} /> : <VolumeX className="w-3 h-3 text-zinc-500" strokeWidth={1.5} />}
            <span className="hidden sm:inline">SFX:{sfxEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onMouseEnter={() => sfx.hover()}
            onClick={() => {
              sfx.lock();
              onOpenCheatSheet();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 hud-btn font-mono text-[10px] tracking-widest uppercase font-bold"
          >
            <BookOpen className="w-3 h-3" strokeWidth={1.5} />
            <span>CHEAT_SHEET</span>
          </button>
        </div>
      </header>

      {/* Main Viewport Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-7 pt-5 pb-28">
        {children}
      </main>

      {/* Bottom Center Glass Cockpit Dock (4 Tabs Only) */}
      <div className="fixed bottom-2.5 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
        <nav
          aria-label="Cockpit Navigation Dock"
          className="pointer-events-auto hud-dock hud-panel border flex items-center divide-x divide-white/[0.06] px-2 sm:px-3"
          style={{ borderColor: 'var(--hud-border)' }}
        >
          {DOCK_TABS.map(tab => (
            <DockItem
              key={tab.id}
              tab={tab}
              active={activeTab === tab.id}
              badgeCount={tab.id === 'exam' ? mistakeCount : tab.id === 'stack' ? dueCount : 0}
              onSelect={onTabChange}
            />
          ))}
        </nav>
      </div>
    </div>
  );
}
