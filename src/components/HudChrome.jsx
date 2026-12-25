import React, { useState, useEffect } from 'react';
import {
  Home,
  FileCheck2,
  Layers,
  Shield,
  Wallet,
  Volume2,
  VolumeX,
  BookOpen,
  Flame,
  Sparkles,
} from 'lucide-react';
import { sfx } from '../utils/sfx';

const DOCK_TABS = [
  {
    id: 'home',
    label: 'หน้าหลัก',
    icon: Home,
    glow: 'from-emerald-400/25 to-cyan-400/25 border-emerald-400/50 text-emerald-300',
  },
  {
    id: 'exam',
    label: 'ฝึกสอบ',
    icon: FileCheck2,
    glow: 'from-amber-400/25 to-orange-400/25 border-amber-400/50 text-amber-300',
  },
  {
    id: 'stack',
    label: 'บทเรียน',
    icon: Layers,
    glow: 'from-sky-400/25 to-indigo-400/25 border-sky-400/50 text-sky-300',
  },
  {
    id: 'finance',
    label: 'การเงิน',
    icon: Wallet,
    glow: 'from-teal-400/25 to-emerald-400/25 border-teal-400/50 text-teal-300',
  },
  {
    id: 'vault',
    label: 'โปรไฟล์',
    icon: Shield,
    glow: 'from-violet-400/25 to-fuchsia-400/25 border-violet-400/50 text-violet-300',
  },
];

function DockItem({ tab, active, badgeCount, onSelect }) {
  const Icon = tab.icon;

  return (
    <button
      type="button"
      onMouseEnter={() => sfx.hover()}
      onClick={() => {
        sfx.lock();
        onSelect(tab.id);
      }}
      className={`group relative flex flex-col items-center justify-center px-3 sm:px-4 py-1.5 rounded-2xl transition-all duration-150 ${
        active
          ? 'bg-white/[0.1] -translate-y-0.5'
          : 'hover:bg-white/[0.06] hover:-translate-y-0.5'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl border flex items-center justify-center bg-gradient-to-br transition-all duration-150 ${
          active
            ? `${tab.glow} shadow-lg`
            : 'from-white/[0.06] to-white/[0.02] border-white/10 text-slate-300 group-hover:text-white group-hover:border-white/25'
        }`}
      >
        <Icon className="w-5 h-5" strokeWidth={1.7} />
      </div>
      <span
        className={`mt-1 text-[11px] font-medium whitespace-nowrap ${
          active ? 'text-white font-semibold' : 'text-slate-400 group-hover:text-slate-200'
        }`}
      >
        {tab.label}
      </span>
      {active && (
        <span className="absolute -bottom-0.5 w-5 h-1 rounded-full hud-bg" />
      )}
      {badgeCount > 0 && (
        <span className="absolute top-0.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#fb4d6a] text-white font-mono text-[10px] font-bold flex items-center justify-center shadow">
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

  const thaiDate = clock.toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const timeStr = clock.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <div
      data-hud-mode={activeTab === 'exam' ? 'exam' : 'default'}
      className="cockpit-backdrop min-h-screen flex flex-col relative"
    >
      {/* Floating Top Glass Desktop Pill Bar (inspired by KDE Glass OS bar) */}
      <div className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-1">
        <header className="max-w-7xl mx-auto glass-topbar px-3 sm:px-4 h-12 flex items-center justify-between gap-2">
          {/* Left: Brand Pill + Desktop Quick Links */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onTabChange('home');
              }}
              className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>FRAME OS</span>
            </button>

            <nav className="hidden md:flex items-center gap-1 text-xs">
              {DOCK_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onTabChange(t.id);
                  }}
                  className={`px-3 py-1 rounded-full transition-colors duration-150 ${
                    activeTab === t.id
                      ? 'bg-white/12 text-white font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right: Status Pills (Streak + Sound + สูตรบัญชี + Thai Clock) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-300 text-[11px] font-semibold">
              <Flame className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>{streak} วัน</span>
            </div>

            <button
              type="button"
              onClick={onToggleSfx}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 hover:border-white/25 text-[11px] text-slate-300 hover:text-white transition-colors"
              title="เปิด/ปิดเสียงปุ่มกด"
            >
              {sfxEnabled ? (
                <Volume2 className="w-3.5 h-3.5 hud-text" strokeWidth={1.8} />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.8} />
              )}
              <span className="hidden sm:inline">{sfxEnabled ? 'เสียงเปิด' : 'ปิดเสียง'}</span>
            </button>

            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onOpenCheatSheet();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400/20 to-yellow-300/15 border border-amber-300/40 text-amber-200 hover:text-white text-[11px] font-semibold transition-all"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>สูตรบัญชี</span>
            </button>

            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[11px] text-slate-200 tabular-nums">
              <span className="font-sans text-slate-300">{thaiDate}</span>
              <span className="text-slate-500">•</span>
              <span className="font-bold text-white">{timeStr}</span>
            </div>
          </div>
        </header>
      </div>

      {/* Main Desktop Viewport */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-28">
        {children}
      </main>

      {/* Floating Bottom Glass Dock */}
      <div className="fixed bottom-3 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
        <nav
          aria-label="แถบเมนูหลัก"
          className="pointer-events-auto glass-dock px-2 sm:px-3 py-1.5 flex items-center gap-1 sm:gap-2"
        >
          {DOCK_TABS.map((tab) => (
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
