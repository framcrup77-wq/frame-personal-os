import React, { useState, useMemo, useId } from 'react';
import { Check, ArrowRight, AlertTriangle, Target } from 'lucide-react';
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
 * Compact Black Clover Grimoire Magic Circle Percentage Gauge
 */
function GrimoireRingGauge({
  percent,
  size = 86,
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
      {/* Breathing Mana Aura Halo behind ring */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-2.5 rounded-full blur-md ${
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
          fill="rgba(6,6,10,0.65)"
          stroke="rgba(255,255,255,0.09)"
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
            filter: `drop-shadow(0 0 6px ${glowColor})`,
            transition: 'stroke-dasharray 320ms ease',
          }}
        />
      </svg>
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-base font-bold text-white leading-none tabular-nums">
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
}) {
  const today = toISODate();
  const dailySolved = profile.dailyQuizCountToday || 0;
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 0;

  // Real average memory health across completed lessons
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

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== CENTERPIECE: HUGE 3D GRIMOIRE CORE ==================== */}
      <HoloCore3D
        masteryPercent={masteryPct}
        memoryPercent={avgMemoryHealth}
        dailySolved={dailySolved}
        weaknessRanking={weaknessRanking}
        mistakeCount={mistakeCount}
        profileName={profile.name}
        totalXP={profile.totalXP || 0}
        backdropImage={activeWallpaper.src}
        backdropPos={activeWallpaper.pos}
        backdropLabel={activeWallpaper.label}
        backdropIndex={bgIndex}
        backdropTotal={BC_WALLPAPERS.length}
        onCycleBackdrop={cycleWallpaper}
        onStartDailyQuiz={onStartDailyQuiz}
      />

      {/* ==================== CLEAN 3-CARD TELEMETRY STRIP (MINIMAL, ZERO CLUTTER) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Dual Real Data Rings (Accuracy + Memory) */}
        <section className="hud-panel p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <GrimoireRingGauge percent={masteryPct} variant="gold" subLabel="แม่นยำ" />
            <GrimoireRingGauge
              percent={avgMemoryHealth}
              variant={avgMemoryHealth < 55 ? 'crimson' : 'gold'}
              subLabel="ความจำ"
            />
          </div>
          <div className="text-right space-y-1 min-w-0">
            <div className="text-xs font-bold text-white whitespace-nowrap">ภาพรวมบัญชี</div>
            <div className="font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
              ถูก {overallAccuracy.correct}/{overallAccuracy.attempted}
            </div>
            <div className="font-mono text-xs text-amber-300 tabular-nums whitespace-nowrap">
              จบ {doneCount}/{learningTopics.length} บท
            </div>
          </div>
        </section>

        {/* Card 2: Top Weakness (1-Tap Targeted Drill) */}
        <section className="hud-panel p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <AlertTriangle className="w-4 h-4 text-rose-400" strokeWidth={1.8} />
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
              <div className="text-xs text-slate-400 font-mono whitespace-nowrap">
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
                className="shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-xl hud-btn text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Target className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>ฝึกบทนี้</span>
              </button>
            )}
          </div>
        </section>

        {/* Card 3: Due Today (Ultra-Clean Top 1 Queue) */}
        <section className="hud-panel p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200 whitespace-nowrap">ต้องทบทวนวันนี้</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/35 text-amber-200 font-mono text-[11px] font-bold">
                {dueQueue.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onGoStack();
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
                <div className="text-xs sm:text-sm font-semibold text-white truncate">{topDue.topic.title}</div>
                <div className="text-xs text-slate-400 font-mono whitespace-nowrap">
                  ความจำ {topDue.memoryHealth ?? 0}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  sfx.correct();
                  onReviewTopic(topDue.topic.id);
                }}
                className="shrink-0 min-h-[38px] px-3 py-1.5 rounded-xl hud-btn text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>+20 XP</span>
              </button>
            </div>
          ) : (
            <div className="text-xs text-slate-300">ทบทวนครบทุกหัวข้อวันนี้แล้ว</div>
          )}
        </section>
      </div>
    </div>
  );
}
