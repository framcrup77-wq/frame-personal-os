import React, { useState } from 'react';
import {
  Play,
  Wrench,
  Check,
  ArrowRight,
  BookOpen,
  Wallet,
  Layers,
  Music2,
  Compass,
  Sparkles,
  Brain,
  AlertTriangle,
  Scale,
  ArrowLeftRight,
  FileText,
  SlidersHorizontal,
  BarChart3,
  Lock,
} from 'lucide-react';
import { SegmentedMeter } from './HudPrimitives';
import { HoloCore3D } from './HoloCore3D';
import { sfx } from '../utils/sfx';

const TOPIC_CRESTS = [
  {
    id: 'fundamentals',
    th: 'พื้นฐานบัญชี',
    en: 'Fundamentals',
    icon: Scale,
    ring: 'bg-rose-500/15 border-rose-400/45 text-rose-300',
    dot: 'bg-rose-400',
  },
  {
    id: 'debit_credit',
    th: 'เดบิต-เครดิต',
    en: 'Debit & Credit',
    icon: ArrowLeftRight,
    ring: 'bg-sky-400/15 border-sky-400/45 text-sky-300',
    dot: 'bg-sky-400',
  },
  {
    id: 'general_journal',
    th: 'สมุดรายวัน',
    en: 'Journal',
    icon: FileText,
    ring: 'bg-amber-400/15 border-amber-400/45 text-amber-300',
    dot: 'bg-amber-400',
  },
  {
    id: 'adjusting_entries',
    th: 'ปรับปรุงบัญชี',
    en: 'Adjusting',
    icon: SlidersHorizontal,
    ring: 'bg-orange-400/15 border-orange-400/45 text-orange-300',
    dot: 'bg-orange-400',
  },
  {
    id: 'financial_statements',
    th: 'งบการเงิน',
    en: 'Statements',
    icon: BarChart3,
    ring: 'bg-emerald-400/15 border-emerald-400/45 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  {
    id: 'closing_entries',
    th: 'ปิดบัญชี',
    en: 'Closing',
    icon: Lock,
    ring: 'bg-teal-400/15 border-teal-400/45 text-teal-300',
    dot: 'bg-teal-400',
  },
];

function CircleGauge({ percent, size = 104, stroke = 8, color = '#2ee59d', subLabel, valueLabel }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const dash = (clamped / 100) * circ;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ filter: `drop-shadow(0 0 8px ${color}88)`, transition: 'stroke-dasharray 320ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-xl font-bold text-white leading-none tabular-nums">
          {valueLabel ?? `${clamped}%`}
        </span>
        {subLabel && (
          <span className="mt-1 text-[10px] text-slate-300 font-medium leading-none">{subLabel}</span>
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
  dueQueue,
  mistakeCount,
  onStartDailyQuiz,
  onRetryMistakes,
  onStartFlashcards,
  onReviewTopic,
  onGoStack,
  onGoFinance,
  onGoVault,
  onGoDiscoverMusic,
  onGoDiscoverSkills,
  onOpenCheatSheet,
}) {
  const dailySolved = profile.dailyQuizCountToday || 0;
  const dailyPct = Math.min(100, Math.round((dailySolved / 10) * 100));
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 76;
  const visibleDue = dueQueue.slice(0, 3);
  const weakMap = Object.fromEntries(weaknessRanking.map((r) => [r.id, r]));
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });

  const BC_WALLPAPERS = [
    { src: './images/bc-asta-union.jpg', label: 'Asta Devil Union', pos: 'object-[center_20%]' },
    { src: './images/bc-grimoire-altar.jpg', label: 'Five-Leaf Grimoire', pos: 'object-center' },
    { src: './images/bc-squad-crests.jpg', label: '9 Magic Knight Squads', pos: 'object-center' },
    { src: './images/bc-music-night.jpg', label: 'Black Bulls Hideout', pos: 'object-center' },
  ];

  const [bgIndex, setBgIndex] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('frame_personal_os_bc_bg'));
      return Number.isFinite(saved) && saved >= 0 && saved < 4 ? saved : 0;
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

  const avgMem = dueQueue.length
    ? Math.round(dueQueue.reduce((sum, i) => sum + (i.memoryHealth ?? 60), 0) / dueQueue.length)
    : 93;

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 7, ry: x * 9 });
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== ROW 0: BLACK CLOVER HERO (3D TILT + 4 WALLPAPERS) + 3D ANTI-MAGIC CORE ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT (7 cols): Interactive 3D-Tilt Black Clover Key Visual Banner */}
        <section
          onPointerMove={handleHeroMove}
          onPointerLeave={() => setHeroTilt({ rx: 0, ry: 0 })}
          style={{
            transform: `perspective(1100px) rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
          }}
          className="lg:col-span-7 relative min-h-[300px] sm:min-h-[340px] glass-card-gold holo-card flex flex-col justify-between p-5 sm:p-6"
        >
          <img
            src={activeWallpaper.src}
            alt={activeWallpaper.label}
            className={`absolute inset-0 w-full h-full object-cover ${activeWallpaper.pos} scale-[1.03] transition-all duration-300`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06060a] via-[#06060a]/60 to-[#06060a]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06060a]/85 via-[#06060a]/30 to-transparent" />
          <div className="holo-scanline" />

          {/* Top Status Row + 1-Tap Wallpaper Switcher */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-rose-400/45 text-xs font-bold text-rose-100">
              <Sparkles className="w-3.5 h-3.5 text-[#f3cf7a]" strokeWidth={1.8} />
              <span>BLACK CLOVER • GRIMOIRE OS</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleWallpaper}
                className="min-h-[34px] px-3 py-1 rounded-full bg-black/65 hover:bg-rose-600/40 backdrop-blur-md border border-amber-300/45 text-[11px] font-semibold text-amber-200 hover:text-white transition-colors"
                title="กดสลับภาพ Black Clover"
              >
                สลับภาพ ({bgIndex + 1}/{BC_WALLPAPERS.length}) • {activeWallpaper.label}
              </button>
            </div>
          </div>

          {/* Bottom Content & Primary Actions */}
          <div className="relative z-10 space-y-3 mt-16">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight drop-shadow">
                ยินดีต้อนรับกลับ, {profile.name || 'เฟรม'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl">
                กริมัวร์ส่วนตัว • เช็กยอดร้านเสื้อผ้า หาเพลงใหม่ อัปสกิล และติวบัญชี UTCC ปี 1 ({profile.totalXP} XP)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx.lock();
                  onGoFinance?.();
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl hud-btn-solid text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <Wallet className="w-4 h-4" strokeWidth={1.8} />
                <span>ดูสลิปการเงิน</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.lock();
                  onGoDiscoverMusic?.();
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-black/65 hover:bg-rose-600/35 backdrop-blur-md border border-rose-400/45 text-rose-100 hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
              >
                <Music2 className="w-4 h-4" strokeWidth={1.8} />
                <span>หาเพลงใหม่ตามเทส</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx.lock();
                  onStartDailyQuiz?.();
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-black/65 hover:bg-amber-500/30 backdrop-blur-md border border-amber-300/45 text-amber-200 hover:text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all"
              >
                <Play className="w-4 h-4 fill-current" strokeWidth={1.8} />
                <span>ควิซวันนี้ ({dailySolved}/10)</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT (5 cols): Interactive Three.js 3D Anti-Magic Core + Devil Union Shockwave */}
        <div className="lg:col-span-5">
          <HoloCore3D masteryPercent={masteryPct} />
        </div>
      </div>

      {/* ==================== ROW 1: 6 GRIMOIRE CRESTS (SQUAD CRESTS BACKDROP) + ACCURACY GAUGE ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* TOP-LEFT (7 cols): 6 Accounting Mastery Crests with 9 Squad Crests atmospheric backdrop */}
        <section className="lg:col-span-7 relative glass-card-gold p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
          <img
            src="./images/bc-squad-crests.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-20"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0b090f]/80 via-[#0b090f]/75 to-[#06060a]/92" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#e8be5a] shadow-[0_0_8px_#e8be5a]" />
              <h2 className="text-xs sm:text-sm font-bold tracking-wide text-[#f3cf7a]">
                6 หมวดบัญชีขั้นต้น • GRIMOIRE CRESTS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.lock();
                onStartDailyQuiz();
              }}
              className="px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-amber-300/35 text-[11px] text-amber-200 transition-colors"
            >
              กดที่หมวดเพื่อฝึกสอบ →
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {TOPIC_CRESTS.map((crest) => {
              const Icon = crest.icon;
              const stat = weakMap[crest.id];
              const acc = stat && stat.attempted > 0 ? stat.accuracy : 100;
              const isWeak = stat && stat.errorRate >= 30;

              return (
                <button
                  key={crest.id}
                  type="button"
                  onMouseEnter={() => sfx.hover()}
                  onClick={() => {
                    sfx.lock();
                    onStartDailyQuiz();
                  }}
                  className="group flex flex-col items-center text-center p-2.5 rounded-2xl bg-black/30 hover:bg-white/[0.07] border border-white/[0.08] hover:border-amber-300/40 transition-all duration-150 hover:-translate-y-0.5"
                >
                  {/* Jewel Crest Emblem */}
                  <div
                    className={`relative w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform duration-150 group-hover:scale-105 ${crest.ring}`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                    <span
                      className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                        isWeak
                          ? 'bg-[#be123c] border-rose-300 text-white'
                          : 'bg-[#0b1526] border-white/20 text-slate-100'
                      }`}
                    >
                      {acc}%
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${crest.dot}`} />
                    <span className="text-[11px] font-semibold text-white leading-tight">
                      {crest.th}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 mt-0.5 truncate max-w-full">
                    {crest.en}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* TOP-RIGHT (5 cols): Accuracy & Daily Quiz Gauge (RAM MAGIC Inspired) */}
        <section className="lg:col-span-5 hud-panel p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#2ee59d] shadow-[0_0_8px_#2ee59d]" />
              <span className="text-xs sm:text-sm font-bold text-white">ความแม่นยำ & ควิซวันนี้</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/35 font-mono text-[10px] text-emerald-300 font-bold">
              {profile.totalXP} XP
            </span>
          </div>

          <div className="flex items-center gap-4">
            <CircleGauge
              percent={masteryPct}
              size={104}
              stroke={8}
              color="#2ee59d"
              subLabel="แม่นยำรวม"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-white">
                  {dailySolved} <span className="text-xs font-normal text-slate-400">/ 10 ข้อวันนี้</span>
                </span>
                <span className="font-mono text-[11px] text-emerald-300">{dailyPct}%</span>
              </div>
              <SegmentedMeter percent={dailyPct} tone="accent" />
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                <span>ตอบถูก <b className="text-slate-200 font-mono">{overallAccuracy.correct}/{overallAccuracy.attempted}</b></span>
                <span>สตรีค <b className="text-amber-300 font-mono">{profile.streak} วัน</b></span>
              </div>
            </div>
          </div>

          {/* 2 Tactile Boost Buttons */}
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onStartDailyQuiz();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500/25 to-teal-500/25 hover:from-emerald-500/40 hover:to-teal-500/40 border border-emerald-400/45 text-emerald-200 hover:text-white text-xs font-bold transition-all active:scale-[0.98]"
            >
              <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.8} />
              <span>เริ่มทำควิซ 10 ข้อ</span>
            </button>
            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onOpenCheatSheet();
              }}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/25 hover:from-sky-500/35 hover:to-indigo-500/40 border border-sky-400/40 text-sky-200 hover:text-white text-xs font-bold transition-all active:scale-[0.98]"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>เปิดสูตรบัญชี</span>
            </button>
          </div>
        </section>
      </div>

      {/* ==================== ROW 2: DUE + WEAKNESS RADAR (LEFT) | COMMAND HUB + POWER DOCK (RIGHT) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Due Today Review Queue */}
          <section className="hud-panel p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8]" />
                <h3 className="text-sm font-bold text-white">ต้องทบทวนวันนี้</h3>
                <span className="px-2 py-0.5 rounded-full bg-white/[0.08] font-mono text-[10px] text-slate-300">
                  {dueQueue.length} เรื่อง
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  onGoStack();
                }}
                className="inline-flex items-center gap-1 text-xs text-sky-300 hover:text-white transition-colors"
              >
                <span>ดูบทเรียนทั้งหมด</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>

            <div className="space-y-2.5">
              {visibleDue.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400 rounded-xl bg-black/25 border border-white/[0.06]">
                  🎉 ทบทวนครบทุกเรื่องแล้ววันนี้!
                </div>
              ) : (
                visibleDue.map((item) => {
                  const mem = item.memoryHealth ?? 50;
                  return (
                    <div
                      key={item.topic.id}
                      className={`p-3 rounded-xl bg-black/30 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        item.dueWeakness ? 'border-[#fb4d6a]/45' : 'border-white/[0.08]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
                            {item.topic.title}
                          </span>
                          {item.dueWeakness && (
                            <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] bg-[#fb4d6a]/20 border border-[#fb4d6a]/45 text-rose-300 font-semibold">
                              ผิดบ่อย
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-2.5">
                          <span className="text-[11px] text-slate-400 shrink-0">ความจำ</span>
                          <div className="flex-1 max-w-[200px]">
                            <SegmentedMeter
                              percent={mem}
                              tone={item.dueWeakness || mem < 45 ? 'crimson' : 'accent'}
                            />
                          </div>
                          <span className="font-mono text-[11px] text-slate-300 tabular-nums">{mem}%</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onMouseEnter={() => sfx.hover()}
                        onClick={() => {
                          sfx.correct();
                          onReviewTopic(item.topic.id);
                        }}
                        className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/40 text-emerald-300 hover:text-white text-xs font-semibold transition-all active:scale-[0.97]"
                      >
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        <span>ทบทวนแล้ว +20 XP</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* AEGIS-Inspired Weakness Alert Radar Widget */}
          <section className="hud-panel p-4 sm:p-5 border-[#fb4d6a]/25">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Glowing Crimson Alert Circle */}
              <div className="flex flex-col items-center shrink-0">
                <CircleGauge
                  percent={topWeakness ? topWeakness.errorRate : 0}
                  size={112}
                  stroke={8}
                  color="#fb4d6a"
                  valueLabel={topWeakness ? `${topWeakness.errorRate}%` : '0%'}
                  subLabel="อัตราผิด"
                />
                <span className="mt-2 px-2.5 py-0.5 rounded-full bg-[#fb4d6a]/15 border border-[#fb4d6a]/40 text-[10px] font-semibold text-rose-300">
                  จุดอ่อนอันดับ 1
                </span>
              </div>

              {/* Details & Action */}
              <div className="flex-1 min-w-0 w-full space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-rose-300 text-xs font-bold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span>WEAKNESS MONITOR • วิเคราะห์จุดอ่อน</span>
                    </div>
                    <h3 className="text-base font-bold text-white mt-0.5 truncate">
                      {topWeakness ? topWeakness.name : 'ทำได้ดีทุกหมวด ยังไม่มีจุดอ่อน'}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-black/35 border border-white/[0.08]">
                    <div className="text-[10px] text-slate-400">คลังข้อผิด</div>
                    <div className="font-mono text-sm font-bold text-rose-300 mt-0.5">{mistakeCount} ข้อ</div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/35 border border-white/[0.08]">
                    <div className="text-[10px] text-slate-400">ตอบผิดหมวดนี้</div>
                    <div className="font-mono text-sm font-bold text-amber-300 mt-0.5">
                      {topWeakness ? `${topWeakness.wrong}/${topWeakness.attempted}` : '0/0'}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/35 border border-white/[0.08]">
                    <div className="text-[10px] text-slate-400">ระบบสุ่มข้อสอบ</div>
                    <div className="text-xs font-bold text-emerald-300 mt-1">เน้นจุดอ่อน</div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={mistakeCount === 0}
                  onMouseEnter={() => sfx.hover()}
                  onClick={() => {
                    sfx.lock();
                    onRetryMistakes();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#fb4d6a]/30 via-rose-500/25 to-amber-500/25 hover:from-[#fb4d6a]/45 hover:to-amber-500/40 border border-[#fb4d6a]/50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40 active:scale-[0.98]"
                >
                  <Wrench className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>ซ่อมข้อที่เคยผิดตอนนี้ ({mistakeCount} ข้อ)</span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols): Find N5 Gold Command Hub + 4-Tile Power Dock */}
        <div className="lg:col-span-5 space-y-4">
          {/* Gold-Rimmed Command Hub (Find N5 Inspired) */}
          <section className="glass-card-gold p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#f3cf7a] shrink-0" strokeWidth={1.8} />
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    {profile.name || 'FRAME (เฟรม)'}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                  {profile.roleThai || 'นักศึกษาบัญชี ปี 1 • ม.หอการค้าไทย (UTCC)'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-[10px] font-semibold text-emerald-300 shrink-0">
                พร้อมใช้งาน
              </span>
            </div>

            {/* Inner Ring + 3 Mini Status Cards */}
            <div className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.08] flex items-center gap-3.5">
              <CircleGauge
                percent={avgMem}
                size={84}
                stroke={7}
                color="#2ee59d"
                subLabel="ความจำ"
              />
              <div className="flex-1 grid grid-cols-1 gap-1.5 text-xs">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.04]">
                  <span className="text-slate-400">คลังข้อสอบอังกฤษ</span>
                  <span className="font-mono font-bold text-white">30 ข้อ</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.04]">
                  <span className="text-slate-400">คำศัพท์แฟลชการ์ด</span>
                  <span className="font-mono font-bold text-amber-300">24 คำ</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.04]">
                  <span className="text-slate-400">สถานะระบบ</span>
                  <span className="font-semibold text-emerald-300">บัญชีขั้นต้น 6 หมวด</span>
                </div>
              </div>
            </div>

            {/* 6 Quick-Launch Square Tiles */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'สลิปการเงิน', icon: Wallet, color: 'text-teal-300', onClick: onGoFinance },
                { label: 'หาเพลงใหม่', icon: Music2, color: 'text-emerald-300', onClick: onGoDiscoverMusic },
                { label: 'สกิลแนะนำ', icon: Compass, color: 'text-amber-300', onClick: onGoDiscoverSkills },
                { label: 'คลังบทเรียน', icon: Layers, color: 'text-sky-300', onClick: onGoStack },
                { label: 'แฟลชการ์ด', icon: Brain, color: 'text-amber-200', onClick: onStartFlashcards },
                { label: 'ควิซ 10 ข้อ', icon: Play, color: 'text-emerald-200', onClick: onStartDailyQuiz },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <button
                    key={tile.label}
                    type="button"
                    onMouseEnter={() => sfx.hover()}
                    onClick={() => {
                      sfx.lock();
                      tile.onClick?.();
                    }}
                    className="min-h-[64px] p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.10] border border-white/[0.08] hover:border-amber-300/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
                  >
                    <Icon className={`w-4 h-4 ${tile.color}`} strokeWidth={1.8} />
                    <span className="text-xs font-medium text-slate-200">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4-Tile Action Dock */}
          <section className="hud-panel p-3.5">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-xs font-bold tracking-wide text-slate-200">ทางลัดด่วน</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => { sfx.lock(); onGoDiscoverMusic?.(); }}
                className="min-h-[68px] py-3 px-1 rounded-2xl bg-gradient-to-b from-emerald-500/30 to-teal-900/35 hover:from-emerald-500/45 hover:to-teal-800/45 border border-emerald-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Music2 className="w-5 h-5 text-emerald-200" strokeWidth={1.8} />
                <span className="text-[11px] font-semibold text-white">หาเพลง</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onGoDiscoverSkills?.(); }}
                className="min-h-[68px] py-3 px-1 rounded-2xl bg-gradient-to-b from-amber-500/30 to-amber-900/35 hover:from-amber-500/45 hover:to-amber-800/45 border border-amber-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Compass className="w-5 h-5 text-amber-200" strokeWidth={1.8} />
                <span className="text-[11px] font-semibold text-white">สกิลแนะนำ</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onGoFinance?.(); }}
                className="min-h-[68px] py-3 px-1 rounded-2xl bg-gradient-to-b from-teal-500/30 to-slate-900/45 hover:from-teal-500/45 hover:to-teal-900/45 border border-teal-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Wallet className="w-5 h-5 text-teal-200" strokeWidth={1.8} />
                <span className="text-[11px] font-semibold text-white">การเงิน</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onOpenCheatSheet?.(); }}
                className="min-h-[68px] py-3 px-1 rounded-2xl bg-gradient-to-b from-sky-500/30 to-slate-900/45 hover:from-sky-500/45 hover:to-sky-900/45 border border-sky-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <BookOpen className="w-5 h-5 text-sky-200" strokeWidth={1.8} />
                <span className="text-[11px] font-semibold text-white">สูตรบัญชี</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
