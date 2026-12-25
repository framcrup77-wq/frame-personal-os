import React, { useState, useEffect } from 'react';
import {
  Home,
  FileCheck2,
  Layers,
  Shield,
  Wallet,
  Compass,
  Volume2,
  VolumeX,
  BookOpen,
  Flame,
  Sparkles,
} from 'lucide-react';
import { sfx } from '../utils/sfx';
import { CyberFXLayer } from './CyberFXLayer';

const FX_STORAGE_KEY = 'frame_personal_os_fx_v1';

const DOCK_TABS = [
  {
    id: 'home',
    label: 'หน้าหลัก',
    icon: Home,
    glow: 'from-emerald-400/25 to-teal-400/20 border-emerald-400/50 text-emerald-300',
  },
  {
    id: 'finance',
    label: 'การเงิน',
    icon: Wallet,
    glow: 'from-teal-400/25 to-emerald-400/20 border-teal-400/50 text-teal-300',
  },
  {
    id: 'stack',
    label: 'บทเรียน',
    icon: Layers,
    glow: 'from-sky-400/25 to-teal-400/20 border-sky-400/50 text-sky-300',
  },
  {
    id: 'exam',
    label: 'ฝึกสอบ',
    icon: FileCheck2,
    glow: 'from-amber-400/25 to-orange-400/20 border-amber-400/50 text-amber-300',
  },
  {
    id: 'discover',
    label: 'ค้นพบ',
    icon: Compass,
    glow: 'from-amber-300/25 to-emerald-400/20 border-amber-300/55 text-amber-200',
  },
];

function MobileTabItem({ tab, active, badgeCount, onSelect }) {
  const Icon = tab.icon;

  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={() => {
        sfx.lock();
        onSelect(tab.id);
      }}
      className={`relative flex-1 min-h-[54px] flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
        active ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      <Icon
        className={`w-5 h-5 ${active ? 'hud-text' : ''}`}
        strokeWidth={active ? 2 : 1.7}
      />
      <span className={`mt-1 text-[11px] leading-none ${active ? 'font-bold text-white' : 'font-medium'}`}>
        {tab.label}
      </span>
      {badgeCount > 0 && (
        <span className="absolute top-1 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#be123c] text-white font-mono text-[10px] font-bold flex items-center justify-center">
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
  const [fxEnabled, setFxEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(FX_STORAGE_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });

  const toggleFx = () => {
    sfx.click();
    setFxEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(FX_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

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
      {/* Interactive Starfield, Constellation Threads & Twilight Meteors */}
      <CyberFXLayer enabled={fxEnabled} examMode={activeTab === 'exam'} />

      {/* Floating Top Glass Bar */}
      <div className="sticky top-0 z-30 px-3 sm:px-6 pt-3 pb-1">
        <header className="max-w-7xl mx-auto glass-topbar px-3 sm:px-4 min-h-[52px] py-1.5 flex items-center justify-between gap-2">
          {/* Left: Brand Pill + Desktop/iPad Nav */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onTabChange('home');
              }}
              className="min-h-[38px] flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/45 text-rose-100 text-xs font-bold shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
              <span>FRAME // CLOVER</span>
            </button>

            <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-1 text-xs">
              {DOCK_TABS.map((t) => {
                const active = activeTab === t.id;
                const badge = t.id === 'exam' ? mistakeCount : t.id === 'stack' ? dueCount : 0;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      sfx.click();
                      onTabChange(t.id);
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? 'bg-rose-500/22 border border-rose-400/50 text-white font-semibold'
                        : 'border border-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{t.label}</span>
                    {badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#be123c] text-white font-mono text-[10px] font-bold leading-none">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Streak + FX + Sound + สูตรบัญชี + โปรไฟล์ + Clock */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-200 text-xs font-semibold whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
              <span>{streak} วัน</span>
            </div>

            <button
              type="button"
              onClick={toggleFx}
              aria-pressed={fxEnabled}
              title="เปิด/ปิดเอฟเฟกต์ออร่าแอนตี้เมจิก"
              className={`min-h-[38px] hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
                fxEnabled
                  ? 'bg-rose-500/20 border-rose-400/45 text-rose-100'
                  : 'bg-white/[0.05] border-white/10 text-slate-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
              <span>FX</span>
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? 'ปิดเสียงปุ่มกด' : 'เปิดเสียงปุ่มกด'}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 hover:border-white/25 text-xs text-slate-200 hover:text-white transition-colors"
              title="เปิด/ปิดเสียงปุ่มกด"
            >
              {sfxEnabled ? (
                <Volume2 className="w-4 h-4 hud-text" strokeWidth={1.8} />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onOpenCheatSheet();
              }}
              className="min-h-[38px] flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/18 border border-amber-300/40 text-amber-200 hover:text-white text-xs font-semibold whitespace-nowrap transition-all"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>สูตรบัญชี</span>
            </button>

            <button
              type="button"
              aria-current={activeTab === 'vault' ? 'page' : undefined}
              onClick={() => {
                sfx.click();
                onTabChange('vault');
              }}
              className={`min-h-[38px] flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'vault'
                  ? 'bg-rose-500/22 border-rose-400/50 text-white'
                  : 'bg-white/[0.06] border-white/12 text-slate-200 hover:text-white hover:border-white/25'
              }`}
            >
              <Shield className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">โปรไฟล์</span>
            </button>

            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/10 font-mono text-[11px] text-slate-200 tabular-nums whitespace-nowrap">
              <span className="font-sans text-slate-300">{thaiDate}</span>
              <span className="text-slate-500">•</span>
              <span className="font-bold text-white">{timeStr}</span>
            </div>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 pb-24 lg:pb-10">
        {children}
      </main>

      {/* Mobile & iPad Portrait Bottom Dock (hidden on lg+ where top bar navigates) */}
      <nav
        aria-label="แถบเมนูหลัก"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0a080f]/95 backdrop-blur-xl border-t border-amber-300/20 px-2 py-1.5 flex items-center gap-1"
      >
        {DOCK_TABS.map((tab) => (
          <MobileTabItem
            key={tab.id}
            tab={tab}
            active={activeTab === tab.id}
            badgeCount={tab.id === 'exam' ? mistakeCount : tab.id === 'stack' ? dueCount : 0}
            onSelect={onTabChange}
          />
        ))}
      </nav>
    </div>
  );
}
