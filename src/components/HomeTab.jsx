import React, { useState, useMemo, useId } from 'react';
import {
  Check,
  ArrowRight,
  AlertTriangle,
  Wallet,
  Database,
  Layers,
  FileCheck2,
  Compass,
  BookOpen,
  Shield,
  Play,
  Image,
  Flame,
  Sparkles,
  Rotate3d,
} from 'lucide-react';
import { HoloCore3D } from './HoloCore3D';
import { calcMemoryHealth, toISODate } from '../utils/accounting';
import { sfx } from '../utils/sfx';

const BC_WALLPAPERS = [
  { src: './images/bc-asta-union.jpg', label: 'Asta Devil Union', pos: 'object-[center_18%]' },
  { src: './images/bc-grimoire-altar.jpg', label: 'Five-Leaf Grimoire', pos: 'object-center' },
  { src: './images/bc-squad-crests.jpg', label: '9 Magic Knight Squads', pos: 'object-center' },
  { src: './images/bc-music-night.jpg', label: 'Black Bulls Hideout', pos: 'object-center' },
];

const CORE_FORMS = [
  { id: 'asta', label: 'แอสต้า 3D', short: 'แอสต้า' },
  { id: 'sword', label: 'ดาบแอนตี้เมจิก', short: 'ดาบ' },
  { id: 'magic', label: 'พลังเวทกรีมัวร์', short: 'พลังเวท' },
  { id: 'twinblade', label: 'ดาบคู่เดวิล', short: 'ดาบคู่' },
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
 * Pure Floating Luminous Aura Percentage Ring (zero filled box, transparent center)
 */
function GrimoireRingGauge({
  percent,
  size = 94,
  stroke = 6,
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
  const glowColor = isCrimson ? 'rgba(255, 46, 76, 0.88)' : 'rgba(232, 190, 90, 0.88)';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 rounded-full blur-lg ${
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
          fill="none"
          stroke="rgba(255,255,255,0.12)"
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
            filter: `drop-shadow(0 0 8px ${glowColor})`,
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
  onGoAccounting,
  onGoStack,
  onGoFinance,
  onGoDataStack,
  onGoVault,
  onGoDiscoverMusic,
  onOpenCheatSheet,
}) {
  const today = toISODate();
  const dailySolved = profile.dailyQuizCountToday || 0;
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 0;

  const [coreForm, setCoreForm] = useState('asta');
  const [overdriveSignal, setOverdriveSignal] = useState(0);
  const [overdriveActive, setOverdriveActive] = useState(false);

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

  const triggerDevilUnion = () => {
    sfx.correct();
    setOverdriveSignal((n) => n + 1);
    setOverdriveActive(true);
    setTimeout(() => setOverdriveActive(false), 1100);
  };

  const activeWallpaper = BC_WALLPAPERS[bgIndex];
  const topDue = dueQueue[0] || null;
  const weakTopicTh = topWeakness ? TOPIC_THAI[topWeakness.id] || topWeakness.name : '';

  const sideMenuItems = [
    { id: 'datastack', label: 'คลังข้อมูล', sub: 'โน้ตวิจัย & คลิปวิดีโอ', icon: Database, action: onGoDataStack, badge: 0 },
    { id: 'finance', label: 'การเงิน', sub: 'สลิป LINE & กราฟรับ-จ่าย', icon: Wallet, action: onGoFinance, badge: 0 },
    {
      id: 'accounting',
      label: 'บัญชี',
      sub: 'บทเรียน · ฝึกสอบ · สูตรบัญชี',
      icon: Layers,
      action: onGoAccounting || onGoStack,
      badge: dueQueue.length + mistakeCount,
    },
    { id: 'discover', label: 'ค้นพบ', sub: 'หาเพลงตามเทส & สกิลแนะนำ', icon: Compass, action: onGoDiscoverMusic, badge: 0 },
    { id: 'vault', label: 'โปรไฟล์', sub: 'บันทึก & สำรองข้อมูล', icon: Shield, action: onGoVault, badge: 0 },
  ];

  return (
    <div className="relative hud-wipe">
      {/* ==================== LAYER 0: CLEAN FULL-SCREEN BLACK CLOVER BACK PLATE ==================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src={activeWallpaper.src}
          alt=""
          className={`w-full h-full object-cover ${activeWallpaper.pos} opacity-[0.30] transition-all duration-700`}
        />
        {/* Single smooth readability vignette: darkens outer edges softly so text left/right reads crisp without boxes */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 52% 56% at 50% 48%, rgba(6, 6, 10, 0.25) 0%, rgba(6, 6, 10, 0.78) 62%, rgba(6, 6, 10, 0.94) 100%)',
          }}
        />
      </div>

      {/* ==================== LAYER 1: TRUE FULL-SCREEN 3D ANTI-MAGIC STAGE (ZERO CLIPPING) ==================== */}
      <HoloCore3D
        coreForm={coreForm}
        overdriveSignal={overdriveSignal}
        masteryPercent={masteryPct}
        memoryPercent={avgMemoryHealth}
        dailySolved={dailySolved}
        weaknessRanking={weaknessRanking}
        mistakeCount={mistakeCount}
        onSlashTriggered={() => sfx.lock()}
      />

      {/* ==================== LAYER 2: PURE OPEN FLOATING UI OVERLAY (ZERO OVERLAPPING BOXES) ==================== */}
      <div className="relative z-20 pointer-events-none lg:min-h-[calc(100vh-92px)] flex flex-col lg:justify-between gap-4 lg:gap-0">
        {/* TOP WHISPER IDENTITY (Centered, borderless) */}
        <div className="pt-1 sm:pt-2 flex flex-wrap items-center justify-center gap-2.5 text-center">
          <h1 className="text-base sm:text-lg font-bold tracking-wide text-white drop-shadow">
            {profile.name}
          </h1>
          <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
            {profile.totalXP || 0} XP
          </span>
          <span className="text-white/25">·</span>
          <span className="inline-flex items-center gap-1 text-xs text-slate-300">
            <Rotate3d className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
            <span>แตะฟัน · ลากหมุน 360°</span>
          </span>
        </div>

        {/* MIDDLE SYMMETRICAL OPEN STAGE: EQUAL LEFT MENU (272px) — OPEN 3D CENTER — EQUAL RIGHT TELEMETRY (272px) */}
        <div className="my-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
          {/* LEFT RAIL (Desktop lg+): Pure Open Typographic Menu (ZERO icon boxes / ZERO frames) */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden lg:flex pointer-events-auto w-[272px] shrink-0 flex-col justify-center space-y-2.5"
          >
            <div className="pb-1 text-[11px] font-mono tracking-[0.2em] text-amber-200/80 uppercase">
              เมนูหลัก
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
                  className="group relative w-full py-2 pl-4 pr-1 flex items-center justify-between gap-3 text-left transition-transform duration-200 hover:translate-x-1.5"
                >
                  {/* Thin vertical light stroke on hover (zero box!) */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[2.5px] h-2 group-hover:h-7 rounded-full bg-white/15 group-hover:bg-gradient-to-b group-hover:from-[#e8be5a] group-hover:to-[#ff2e4c] transition-all duration-200"
                  />

                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className="w-4 h-4 text-slate-300 group-hover:text-[#f3cf7a] transition-colors shrink-0"
                      strokeWidth={1.8}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white/95 group-hover:text-white leading-tight">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-400 group-hover:text-slate-200 truncate mt-0.5">
                        {item.sub}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.badge > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#be123c] text-white font-mono text-[11px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                    <ArrowRight
                      className="w-4 h-4 text-amber-300 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all"
                      strokeWidth={1.8}
                    />
                  </div>
                </button>
              );
            })}
          </nav>

          {/* CENTER OPEN TRANSPARENT WINDOW (Mobile/iPad spacer framed cleanly below the hovering 3D Sword) */}
          <div className="h-[260px] sm:h-[340px] lg:h-[460px] lg:flex-1 pointer-events-none" />

          {/* RIGHT RAIL: Exact Equal Width (272px) & Equal Vertical Alignment as Left Menu (ZERO boxes / ZERO lines) */}
          <aside className="pointer-events-auto w-full lg:w-[272px] shrink-0 flex flex-col justify-center items-center lg:items-end text-center lg:text-right space-y-4 lg:space-y-6">
            <div className="hidden lg:block text-[11px] font-mono tracking-[0.2em] text-amber-200/80 uppercase">
              สถานะวันนี้
            </div>

            {/* 1. Floating Luminous Aura Percentage Rings (Zero Box / Zero Fill) */}
            <div className="flex flex-col items-center lg:items-end gap-2.5">
              <div className="flex items-center gap-6">
                <GrimoireRingGauge percent={masteryPct} variant="gold" subLabel="แม่นยำ" />
                <GrimoireRingGauge
                  percent={avgMemoryHealth}
                  variant={avgMemoryHealth < 55 ? 'crimson' : 'gold'}
                  subLabel="ความจำ"
                />
              </div>
              <div className="flex items-center gap-2.5 font-mono text-xs text-slate-300 tabular-nums">
                <span>ถูก {overallAccuracy.correct}/{overallAccuracy.attempted} ข้อ</span>
                <span className="text-white/25">·</span>
                <span className="text-amber-200">จบ {doneCount}/{learningTopics.length} บท</span>
              </div>
            </div>

            {/* 2. Top Weakness (Open Typography, Zero Box) */}
            <div className="w-full max-w-sm lg:max-w-none space-y-1">
              <div className="flex items-center justify-center lg:justify-end gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
                  <span>จุดอ่อนอันดับ 1</span>
                </span>
                {topWeakness && (
                  <span className="px-2 py-0.5 rounded-full bg-[#be123c] text-white font-mono text-[11px] font-bold">
                    ผิด {topWeakness.errorRate}%
                  </span>
                )}
              </div>

              <div className="text-base font-bold text-white">
                {topWeakness ? weakTopicTh : 'ยังไม่พบจุดอ่อน'}
              </div>

              <div className="flex items-center justify-center lg:justify-end gap-3 text-xs">
                <span className="text-slate-400 font-mono">
                  {mistakeCount > 0 ? `คลังข้อผิด ${mistakeCount} ข้อ` : 'เก็บสถิติจากควิซ'}
                </span>
                {topWeakness && onStartTopicQuiz && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.lock();
                      onStartTopicQuiz(topWeakness.id);
                    }}
                    className="font-bold text-rose-300 hover:text-white inline-flex items-center gap-1 transition-colors"
                  >
                    <span>ฝึกบทนี้</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>

            {/* 3. Due Today (Open Typography, Zero Box) */}
            <div className="w-full max-w-sm lg:max-w-none space-y-1">
              <div className="flex items-center justify-center lg:justify-end gap-2.5">
                <span className="text-xs font-semibold text-slate-300">
                  ต้องทบทวนวันนี้ <span className="font-mono text-amber-300">({dueQueue.length})</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onGoStack?.();
                  }}
                  className="text-xs text-amber-200 hover:text-white inline-flex items-center gap-1 font-medium"
                >
                  <span>แผนผัง</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              </div>

              {topDue?.topic ? (
                <>
                  <div className="text-sm font-semibold text-white line-clamp-2 leading-snug">
                    {topDue.topic.title}
                  </div>
                  <div className="flex items-center justify-center lg:justify-end gap-3 text-xs">
                    <span className="text-slate-400 font-mono">
                      ความจำ {topDue.memoryHealth ?? 0}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.correct();
                        onReviewTopic?.(topDue.topic.id);
                      }}
                      className="font-bold text-amber-300 hover:text-white inline-flex items-center gap-1 transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>ทบทวน +20 XP</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-300">ทบทวนครบทุกหัวข้อวันนี้แล้ว</div>
              )}
            </div>
          </aside>
        </div>

        {/* BOTTOM CENTER CONTROLS: Borderless Floating 3D Mode Tabs + Primary Daily Quiz CTA */}
        <div className="pointer-events-auto pt-2 pb-2 flex flex-col items-center gap-2.5 sm:gap-3">
          {/* Clean Borderless Text Mode Switcher (Glowing Underline Only — Zero Box!) */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            {CORE_FORMS.map((f) => {
              const active = coreForm === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    sfx.lock();
                    setCoreForm(f.id);
                  }}
                  className={`cursor-pointer relative pb-1.5 text-xs sm:text-sm font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="sm:hidden">{f.short}</span>
                  <span className="hidden sm:inline">{f.label}</span>
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#ff2e4c] to-[#e8be5a]" />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={triggerDevilUnion}
              className={`cursor-pointer pb-1.5 text-xs sm:text-sm font-bold inline-flex items-center gap-1 transition-colors ${
                overdriveActive ? 'text-amber-300' : 'text-rose-400 hover:text-rose-200'
              }`}
            >
              {overdriveActive ? (
                <Sparkles className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
              ) : (
                <Flame className="w-3.5 h-3.5" strokeWidth={2} />
              )}
              <span>DEVIL UNION</span>
            </button>
          </div>

          {/* Primary CTA + Subtle Back Plate Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-4">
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
              className="min-h-[38px] px-2 py-1 text-xs text-slate-300 hover:text-amber-200 inline-flex items-center gap-1.5 transition-colors"
              title={`สลับภาพพื้นหลัง: ${activeWallpaper.label}`}
            >
              <Image className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.7} />
              <span className="hidden sm:inline">{activeWallpaper.label}</span>
              <span className="font-mono text-[11px] text-slate-400">
                ({bgIndex + 1}/{BC_WALLPAPERS.length})
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
