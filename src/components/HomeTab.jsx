import React, { useState, useMemo, useId } from 'react';
import {
  Check,
  ArrowRight,
  AlertTriangle,
  Target,
  Wallet,
  Layers,
  FileCheck2,
  Compass,
  BookOpen,
  Shield,
  Play,
  Image,
  Rotate3d,
} from 'lucide-react';
import { HoloCore3D } from './HoloCore3D';
import { calcMemoryHealth, toISODate } from '../utils/accounting';
import { sfx } from '../utils/sfx';

const BC_WALLPAPERS = [
  { src: './images/bc-asta-union.jpg', label: 'Asta Devil Union', pos: 'object-[center_20%]' },
  { src: './images/bc-grimoire-altar.jpg', label: 'Five-Leaf Grimoire', pos: 'object-center' },
  { src: './images/bc-squad-crests.jpg', label: '9 Magic Knight Squads', pos: 'object-center' },
  { src: './images/bc-music-night.jpg', label: 'Black Bulls Hideout', pos: 'object-center' },
];

const TOPIC_THAI = {
  fundamentals: 'พื้นฐานบัญชี',
  debit_credit: 'เดบิต-เครดิต',
  general_journal: 'สมุดรายวัน',
  adjusting_entries: 'ปรับปรุงบัญชี',
  financial_statements: 'งบการเงิน',
  closing_entries: 'ปิดบัญชี',
};

/**
 * Floating Luminous Aura Percentage Ring (borderless, breathing halo + orbiting rune circle)
 */
function GrimoireRingGauge({
  percent,
  size = 94,
  stroke = 6.5,
  variant = 'gold',
  subLabel,
}) {
  const gradId = useId();
  const r = (size - stroke * 2 - 8) / 2;
  const outerR = size / 2 - 1.5;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const dash = (clamped / 100) * circ;

  const isCrimson = variant === 'crimson';
  const stops = isCrimson
    ? ['#be123c', '#ff2e4c', '#fb7185']
    : ['#d97706', '#e8be5a', '#fef08a'];
  const glowColor = isCrimson ? 'rgba(255, 46, 76, 0.85)' : 'rgba(232, 190, 90, 0.85)';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 rounded-full blur-md ${
          isCrimson ? 'aura-halo-crimson' : 'aura-halo-gold'
        }`}
      />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="55%" stopColor={stops[1]} />
            <stop offset="100%" stopColor={stops[2]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={outerR}
          fill="none"
          stroke={isCrimson ? 'rgba(255,46,76,0.52)' : 'rgba(232,190,90,0.48)'}
          strokeWidth="1.2"
          strokeDasharray="3 4"
          className="rune-orbit"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(6,6,10,0.45)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            filter: `drop-shadow(0 0 7px ${glowColor})`,
            transition: 'stroke-dasharray 320ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-lg font-bold text-white leading-none tabular-nums">
          {clamped}%
        </span>
        {subLabel && (
          <span className="mt-1 text-[11px] text-slate-200 leading-none">{subLabel}</span>
        )}
      </div>
    </div>
  );
}

export function HomeTab({
  profile,
  overallAccuracy,
  topWeakness,
  weaknessRanking = [],
  learningTopics = [],
  dueQueue = [],
  mistakeCount = 0,
  onStartDailyQuiz,
  onStartTopicQuiz,
  onReviewTopic,
  onGoStack,
  onGoFinance,
  onGoVault,
  onGoDiscoverMusic,
  onOpenCheatSheet,
}) {
  const today = toISODate();
  const dailySolved = profile.dailyQuizCountToday || 0;
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 0;

  const avgMemoryHealth = useMemo(() => {
    const doneTopics = learningTopics.filter((t) => t.status === 'DONE');
    if (doneTopics.length === 0) return 0;
    const total = doneTopics.reduce((sum, t) => sum + (calcMemoryHealth(t, today) ?? 0), 0);
    return Math.round(total / doneTopics.length);
  }, [learningTopics, today]);

  const doneCount = useMemo(
    () => learningTopics.filter((t) => t.status === 'DONE').length,
    [learningTopics]
  );

  const [bgIndex, setBgIndex] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('frame_personal_os_bc_bg'));
      return Number.isFinite(saved) && saved >= 0 && saved < BC_WALLPAPERS.length ? saved : 0;
    } catch {
      return 0;
    }
  });

  const cycleWallpaper = () => {
    sfx.lock();
    setBgIndex((prev) => {
      const next = (prev + 1) % BC_WALLPAPERS.length;
      try {
        localStorage.setItem('frame_personal_os_bc_bg', String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activeWallpaper = BC_WALLPAPERS[bgIndex];
  const topDue = dueQueue[0] || null;
  const weakTopicTh = topWeakness ? TOPIC_THAI[topWeakness.id] || topWeakness.name : '';

  const sideMenuItems = [
    { id: 'finance', label: 'การเงิน', sub: 'สลิป LINE & กราฟรับ-จ่าย', icon: Wallet, action: onGoFinance, badge: 0 },
    { id: 'stack', label: 'บทเรียน', sub: 'แผนผังบัญชี 6 ขั้น', icon: Layers, action: onGoStack, badge: dueQueue.length },
    { id: 'exam', label: 'ฝึกสอบบัญชี', sub: 'ควิซอังกฤษ + คลังข้อผิด', icon: FileCheck2, action: onStartDailyQuiz, badge: mistakeCount },
    { id: 'discover', label: 'ค้นพบ', sub: 'หาเพลงตามเทส & สกิลแนะนำ', icon: Compass, action: onGoDiscoverMusic, badge: 0 },
    { id: 'cheat', label: 'สูตรบัญชี', sub: 'สรุป Dr/Cr & ปรับปรุง', icon: BookOpen, action: onOpenCheatSheet, badge: 0 },
    { id: 'vault', label: 'โปรไฟล์', sub: 'บันทึก & สำรองข้อมูล', icon: Shield, action: onGoVault, badge: 0 },
  ];

  return (
    <div className="relative hud-wipe">
      {/* Subtle Full-Bleed Borderless Black Clover Mist Atmosphere (ZERO box border!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src={activeWallpaper.src}
          alt=""
          className={`w-full h-full object-cover ${activeWallpaper.pos} opacity-[0.14] scale-[1.03] transition-all duration-700`}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 64% at 50% 48%, rgba(6, 6, 10, 0.35) 0%, rgba(6, 6, 10, 0.86) 65%, #06060a 100%)',
          }}
        />
      </div>

      {/* ==================== BALANCED 3-COLUMN FRAMELESS OPEN STAGE (3 - 6 - 3) ==================== */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-8 min-h-[calc(100vh-120px)]">
        {/* LEFT COLUMN (3 cols): Open Borderless Navigation Menu (Desktop lg+) */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden lg:flex lg:col-span-3 flex-col justify-center space-y-2 pr-2"
        >
          <div className="px-3 pb-2 text-[11px] font-mono tracking-widest text-amber-200/75 uppercase">
            เมนูหลัก · NAVIGATION
          </div>

          {sideMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.lock();
                  item.action?.();
                }}
                className="group relative w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3 text-left transition-all duration-200 hover:bg-white/[0.045] hover:translate-x-1"
              >
                {/* Soft Luminous Left Accent Bar on Hover (No Box Border!) */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-0 group-hover:h-7 rounded-full bg-gradient-to-b from-[#e8be5a] to-[#ff2e4c] transition-all duration-200"
                />

                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.04] group-hover:bg-rose-500/18 flex items-center justify-center text-slate-300 group-hover:text-[#f3cf7a] transition-colors shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100 group-hover:text-white leading-tight">
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-400 group-hover:text-slate-300 truncate mt-0.5">
                      {item.sub}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.badge > 0 && (
                    <span className="min-w-[22px] h-5 px-1.5 rounded-full bg-[#be123c] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                  <ArrowRight
                    className="w-4 h-4 text-slate-500 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-amber-300 transition-all"
                    strokeWidth={1.8}
                  />
                </div>
              </button>
            );
          })}
        </nav>

        {/* CENTER COLUMN (6 cols): HUGE FRAMELESS FLOATING 3D MODEL */}
        <section className="lg:col-span-6 flex flex-col items-center justify-center text-center py-1">
          {/* Minimal Floating Title Whisper */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-1">
            <h1 className="text-base sm:text-lg font-bold tracking-wide text-white">
              {profile.name}
            </h1>
            <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
              {profile.totalXP || 0} XP
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-300">
              <Rotate3d className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
              <span>แตะฟัน · หมุน 360°</span>
            </span>
          </div>

          {/* HUGE BORDERLESS 3D ANTI-MAGIC SWORD / MAGIC POWER */}
          <HoloCore3D
            masteryPercent={masteryPct}
            memoryPercent={avgMemoryHealth}
            dailySolved={dailySolved}
            weaknessRanking={weaknessRanking}
            mistakeCount={mistakeCount}
          />

          {/* Clean Centered Primary CTA + Ambient Backdrop Switcher */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.lock();
                onStartDailyQuiz?.();
              }}
              className="min-h-[46px] px-7 py-2.5 rounded-full hud-btn-solid text-sm inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" strokeWidth={2} />
              <span>เริ่มควิซวันนี้ ({dailySolved}/10)</span>
            </button>

            <button
              type="button"
              onClick={cycleWallpaper}
              className="min-h-[42px] px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] text-xs text-slate-300 hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors"
              title={`สลับฉากหลัง: ${activeWallpaper.label}`}
            >
              <Image className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.7} />
              <span className="hidden sm:inline">{activeWallpaper.label}</span>
              <span className="font-mono text-[11px]">({bgIndex + 1}/{BC_WALLPAPERS.length})</span>
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN (3 cols): Balanced Open Floating Telemetry (ZERO box border!) */}
        <aside className="lg:col-span-3 flex flex-col justify-center space-y-6 pl-0 lg:pl-2">
          <div className="hidden lg:block px-1 text-[11px] font-mono tracking-widest text-amber-200/75 uppercase">
            สถานะวันนี้ · TELEMETRY
          </div>

          {/* 1. Floating Luminous Aura Percentage Rings (Zero Box Frame!) */}
          <div className="flex flex-col items-center lg:items-start gap-3">
            <div className="flex items-center justify-center lg:justify-start gap-5">
              <GrimoireRingGauge percent={masteryPct} variant="gold" subLabel="แม่นยำ" />
              <GrimoireRingGauge
                percent={avgMemoryHealth}
                variant={avgMemoryHealth < 55 ? 'crimson' : 'gold'}
                subLabel="ความจำ"
              />
            </div>
            <div className="flex items-center gap-3 font-mono text-xs text-slate-300 tabular-nums">
              <span>ถูก {overallAccuracy.correct}/{overallAccuracy.attempted} ข้อ</span>
              <span className="text-white/20">·</span>
              <span className="text-amber-200">จบ {doneCount}/{learningTopics.length} บท</span>
            </div>
          </div>

          {/* Soft Feathered Hairline Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent lg:from-white/15 lg:via-white/10 lg:to-transparent" />

          {/* 2. Top Weakness (Frameless Open Block) */}
          <div className="space-y-2.5 px-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
                <span>จุดอ่อนอันดับ 1</span>
              </span>
              {topWeakness && (
                <span className="px-2 py-0.5 rounded-full bg-[#be123c] text-white font-mono text-[11px] font-bold whitespace-nowrap">
                  ผิด {topWeakness.errorRate}%
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">
                  {topWeakness ? weakTopicTh : 'ยังไม่พบจุดอ่อน'}
                </div>
                <div className="text-xs text-slate-400 font-mono">
                  {mistakeCount > 0 ? `คลังข้อผิด ${mistakeCount} ข้อ` : 'ทำควิซเพื่อเก็บสถิติ'}
                </div>
              </div>

              {topWeakness && onStartTopicQuiz && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.lock();
                    onStartTopicQuiz(topWeakness.id);
                  }}
                  className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/35 text-rose-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Target className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>ฝึกบทนี้</span>
                </button>
              )}
            </div>
          </div>

          {/* Soft Feathered Hairline Divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent lg:from-white/15 lg:via-white/10 lg:to-transparent" />

          {/* 3. Due Today (Frameless Open Block) */}
          <div className="space-y-2.5 px-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-300">ต้องทบทวนวันนี้</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-200 font-mono text-[11px] font-bold">
                  {dueQueue.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onGoStack?.();
                }}
                className="text-xs text-amber-200 hover:text-white inline-flex items-center gap-1 font-medium whitespace-nowrap"
              >
                <span>แผนผัง</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>

            {topDue?.topic ? (
              <div className="flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-white truncate">
                    {topDue.topic.title}
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    ความจำ {topDue.memoryHealth ?? 0}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sfx.correct();
                    onReviewTopic?.(topDue.topic.id);
                  }}
                  className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full bg-amber-400/18 hover:bg-amber-400/30 text-amber-100 text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>+20 XP</span>
                </button>
              </div>
            ) : (
              <div className="text-xs text-slate-300">ทบทวนครบทุกหัวข้อวันนี้แล้ว</div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
