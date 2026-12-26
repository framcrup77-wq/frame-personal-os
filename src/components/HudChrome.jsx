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

const NAV_TABS = [
  { id: 'home', label: 'หน้าหลัก', sub: 'ศูนย์กลาง 3D', icon: Home },
  { id: 'finance', label: 'การเงิน', sub: 'สลิป & กราฟ', icon: Wallet },
  { id: 'stack', label: 'บทเรียน', sub: 'แผนผัง 6 ขั้น', icon: Layers },
  { id: 'exam', label: 'ฝึกสอบ', sub: 'บัญชีอังกฤษ', icon: FileCheck2 },
  { id: 'discover', label: 'ค้นพบ', sub: 'เพลง & สกิล', icon: Compass },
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
      {/* Subtle Black Clover Anti-Magic Ember & Constellation Layer */}
      <CyberFXLayer enabled={fxEnabled} examMode={activeTab === 'exam'} />

      {/* Mobile & iPad Portrait Slim Top Bar (hidden on lg+ where Left Sidebar handles navigation) */}
      <div className="lg:hidden sticky top-0 z-30 px-3 sm:px-5 pt-3 pb-1">
        <header className="max-w-5xl mx-auto glass-topbar px-3 sm:px-4 min-h-[50px] py-1.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onTabChange('home');
            }}
            className="min-h-[36px] flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/45 text-rose-100 text-xs font-bold shrink-0 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
            <span>FRAME // CLOVER</span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-200 text-xs font-semibold whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
              <span>{streak} วัน</span>
            </div>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? 'ปิดเสียงปุ่มกด' : 'เปิดเสียงปุ่มกด'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center px-2 py-1 rounded-full bg-white/[0.06] border border-white/10 text-slate-200"
            >
              {sfxEnabled ? (
                <Volume2 className="w-4 h-4 hud-text" strokeWidth={1.8} />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.lock();
                onOpenCheatSheet();
              }}
              className="min-h-[36px] flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/18 border border-amber-300/40 text-amber-200 text-xs font-semibold whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>สูตรบัญชี</span>
            </button>

            <button
              type="button"
              aria-label="โปรไฟล์"
              aria-current={activeTab === 'vault' ? 'page' : undefined}
              onClick={() => {
                sfx.click();
                onTabChange('vault');
              }}
              className={`min-h-[36px] flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${
                activeTab === 'vault'
                  ? 'bg-rose-500/22 border-rose-400/50 text-white'
                  : 'bg-white/[0.06] border-white/12 text-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">โปรไฟล์</span>
            </button>
          </div>
        </header>
      </div>

      {/* Desktop Frameless Whisper Top Bar (ONLY on Home so the 3D stage stays 100% open & symmetrical) */}
      {activeTab === 'home' && (
        <header className="hidden lg:flex relative z-20 w-full max-w-[1440px] mx-auto px-8 pt-5 pb-1 items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 text-sm font-bold tracking-widest text-rose-100">
              <Sparkles className="w-4 h-4 text-[#f3cf7a]" strokeWidth={1.8} />
              <span>FRAME // CLOVER</span>
            </span>
            <span className="text-white/20">·</span>
            <span className="font-mono text-xs text-slate-400">UTCC · บัญชี ปี 1</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
              <Flame className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
              <span>{streak} วัน</span>
            </span>

            <button
              type="button"
              onClick={toggleFx}
              aria-pressed={fxEnabled}
              title="เปิด/ปิดเอฟเฟกต์ออร่า"
              className={`px-2 py-1 rounded-lg transition-colors font-mono text-xs ${
                fxEnabled ? 'text-rose-200 hover:text-white' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              FX {fxEnabled ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-pressed={sfxEnabled}
              aria-label={sfxEnabled ? 'ปิดเสียงปุ่มกด' : 'เปิดเสียงปุ่มกด'}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white transition-colors"
              title="เปิด/ปิดเสียงปุ่มกด"
            >
              {sfxEnabled ? (
                <Volume2 className="w-4 h-4 hud-text" strokeWidth={1.8} />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
              )}
            </button>

            <div className="font-mono text-xs text-slate-300 tabular-nums">
              <span className="font-sans text-slate-400">{thaiDate}</span>
              <span className="mx-1.5 text-slate-600">•</span>
              <span className="font-bold text-white">{timeStr}</span>
            </div>
          </div>
        </header>
      )}

      {/* Desktop App Shell: Frameless full-width on Home, Sleek Left Sidebar on inner tabs */}
      <div
        className={`relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 ${
          activeTab === 'home' ? 'lg:px-8 py-2 lg:py-3 flex flex-col justify-center' : 'lg:px-6 py-3 lg:py-5 flex gap-5 items-start'
        }`}
      >
        {/* LEFT SIDEBAR NAVIGATION (Desktop lg+ on inner tabs only) */}
        {activeTab !== 'home' && (
          <aside
            aria-label="แถบเมนูด้านข้าง"
            className="hidden lg:flex flex-col justify-between w-[224px] shrink-0 sticky top-5 h-[calc(100vh-40px)] max-h-[820px] glass-card-gold p-3.5"
          >
            <div className="space-y-4">
              {/* Brand Header */}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onTabChange('home');
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl bg-rose-500/14 border border-rose-400/35 hover:border-amber-300/50 transition-colors"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-rose-100">
                  <Sparkles className="w-4 h-4 text-[#f3cf7a] shrink-0" strokeWidth={1.8} />
                  <span className="tracking-wide">FRAME // CLOVER</span>
                </div>
                <div className="text-[11px] text-amber-200/80 mt-0.5 font-mono">
                  UTCC · บัญชี ปี 1
                </div>
              </button>

              {/* Primary Navigation Links */}
              <nav aria-label="เมนูหลัก" className="space-y-1.5">
                {NAV_TABS.map((t) => {
                  const Icon = t.icon;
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
                      className={`w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 border transition-all text-left ${
                        active
                          ? 'bg-rose-500/20 border-amber-300/55 text-white'
                          : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.05] hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${active ? 'text-[#f3cf7a]' : 'text-slate-400'}`}
                          strokeWidth={active ? 2 : 1.7}
                        />
                        <div className="min-w-0">
                          <div className={`text-xs leading-tight ${active ? 'font-bold text-white' : 'font-medium'}`}>
                            {t.label}
                          </div>
                          <div className="text-[11px] text-slate-400 leading-tight truncate">{t.sub}</div>
                        </div>
                      </div>
                      {badge > 0 && (
                        <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[#be123c] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Profile / Vault link */}
                <button
                  type="button"
                  aria-current={activeTab === 'vault' ? 'page' : undefined}
                  onClick={() => {
                    sfx.click();
                    onTabChange('vault');
                  }}
                  className={`w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center gap-2.5 border transition-all text-left ${
                    activeTab === 'vault'
                      ? 'bg-rose-500/20 border-amber-300/55 text-white'
                      : 'border-transparent text-slate-300 hover:text-white hover:bg-white/[0.05] hover:border-white/10'
                  }`}
                >
                  <Shield
                    className={`w-4 h-4 shrink-0 ${activeTab === 'vault' ? 'text-[#f3cf7a]' : 'text-slate-400'}`}
                    strokeWidth={activeTab === 'vault' ? 2 : 1.7}
                  />
                  <div className="min-w-0">
                    <div className={`text-xs leading-tight ${activeTab === 'vault' ? 'font-bold text-white' : 'font-medium'}`}>
                      โปรไฟล์
                    </div>
                    <div className="text-[11px] text-slate-400 leading-tight">บันทึก & สำรองข้อมูล</div>
                  </div>
                </button>
              </nav>
            </div>

            {/* Sidebar Utility Footer */}
            <div className="space-y-2.5 pt-3 border-t border-white/10">
              <button
                type="button"
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.lock();
                  onOpenCheatSheet();
                }}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/22 border border-amber-300/40 text-amber-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <BookOpen className="w-4 h-4" strokeWidth={1.8} />
                <span>เปิดสูตรบัญชี</span>
              </button>

              <div className="flex items-center justify-between gap-1.5">
                <div className="flex-1 min-h-[36px] flex items-center justify-center gap-1 px-2 py-1 rounded-xl bg-amber-400/10 border border-amber-400/25 text-amber-200 text-xs font-semibold">
                  <Flame className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
                  <span>{streak} วัน</span>
                </div>

                <button
                  type="button"
                  onClick={toggleFx}
                  aria-pressed={fxEnabled}
                  title="เปิด/ปิดเอฟเฟกต์ออร่า"
                  className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-semibold transition-colors ${
                    fxEnabled
                      ? 'bg-rose-500/20 border-rose-400/45 text-rose-100'
                      : 'bg-white/[0.04] border-white/10 text-slate-400'
                  }`}
                >
                  FX
                </button>

                <button
                  type="button"
                  onClick={onToggleSfx}
                  aria-pressed={sfxEnabled}
                  aria-label={sfxEnabled ? 'ปิดเสียงปุ่มกด' : 'เปิดเสียงปุ่มกด'}
                  title="เปิด/ปิดเสียงปุ่มกด"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-white/[0.05] border border-white/10 hover:border-white/25 text-slate-200"
                >
                  {sfxEnabled ? (
                    <Volume2 className="w-4 h-4 hud-text" strokeWidth={1.8} />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
                  )}
                </button>
              </div>

              <div className="text-center font-mono text-[11px] text-slate-300 tabular-nums pt-0.5">
                <span className="font-sans text-slate-400">{thaiDate}</span>
                <span className="mx-1.5 text-slate-600">•</span>
                <span className="font-bold text-white">{timeStr}</span>
              </div>
            </div>
          </aside>
        )}

        {/* MAIN CONTENT WORKSPACE */}
        <main className="flex-1 min-w-0 w-full pb-24 lg:pb-4">
          {children}
        </main>
      </div>

      {/* Mobile & iPad Portrait Bottom Dock (hidden on lg+ where Left Sidebar navigates) */}
      <nav
        aria-label="แถบเมนูหลัก"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0a080f]/95 backdrop-blur-xl border-t border-amber-300/20 px-2 py-1.5 flex items-center gap-1"
      >
        {NAV_TABS.map((tab) => (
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
