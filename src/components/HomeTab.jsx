import React from 'react';
import {
  Play,
  Wrench,
  Check,
  ArrowRight,
  BookOpen,
  Wallet,
  Layers,
  Shield,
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
import { sfx } from '../utils/sfx';

const TOPIC_CRESTS = [
  {
    id: 'fundamentals',
    th: 'พื้นฐานบัญชี',
    en: 'Fundamentals',
    icon: Scale,
    ring: 'from-rose-500/35 to-pink-500/10 border-rose-400/55 text-rose-300 shadow-rose-500/20',
    dot: 'bg-rose-400',
  },
  {
    id: 'debit_credit',
    th: 'เดบิต-เครดิต',
    en: 'Debit & Credit',
    icon: ArrowLeftRight,
    ring: 'from-sky-400/35 to-cyan-500/10 border-sky-400/55 text-sky-300 shadow-sky-400/20',
    dot: 'bg-sky-400',
  },
  {
    id: 'general_journal',
    th: 'สมุดรายวัน',
    en: 'General Journal',
    icon: FileText,
    ring: 'from-amber-400/35 to-yellow-500/10 border-amber-400/55 text-amber-300 shadow-amber-400/20',
    dot: 'bg-amber-400',
  },
  {
    id: 'adjusting_entries',
    th: 'ปรับปรุงบัญชี',
    en: 'Adjusting',
    icon: SlidersHorizontal,
    ring: 'from-violet-400/35 to-purple-500/10 border-violet-400/55 text-violet-300 shadow-violet-400/20',
    dot: 'bg-violet-400',
  },
  {
    id: 'financial_statements',
    th: 'งบการเงิน',
    en: 'Statements',
    icon: BarChart3,
    ring: 'from-emerald-400/35 to-teal-500/10 border-emerald-400/55 text-emerald-300 shadow-emerald-400/20',
    dot: 'bg-emerald-400',
  },
  {
    id: 'closing_entries',
    th: 'ปิดบัญชี',
    en: 'Closing',
    icon: Lock,
    ring: 'from-indigo-400/35 to-blue-500/10 border-indigo-400/55 text-indigo-300 shadow-indigo-400/20',
    dot: 'bg-indigo-400',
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
  onOpenCheatSheet,
}) {
  const dailySolved = profile.dailyQuizCountToday || 0;
  const dailyPct = Math.min(100, Math.round((dailySolved / 10) * 100));
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 76;
  const visibleDue = dueQueue.slice(0, 3);
  const weakMap = Object.fromEntries(weaknessRanking.map((r) => [r.id, r]));

  const avgMem = dueQueue.length
    ? Math.round(dueQueue.reduce((sum, i) => sum + (i.memoryHealth ?? 60), 0) / dueQueue.length)
    : 93;

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== ROW 1: 6 ACCOUNTING CRESTS + EMERALD GAUGE ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* TOP-LEFT (7 cols): 6 Accounting Mastery Crests (Vongola Gallery Inspired) */}
        <section className="lg:col-span-7 glass-card-gold p-4 sm:p-5 flex flex-col justify-between overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#e8be5a] shadow-[0_0_8px_#e8be5a]" />
              <h2 className="text-xs sm:text-sm font-bold tracking-wide text-[#f3cf7a]">
                6 หมวดบัญชีขั้นต้น • ACCOUNTING CRESTS
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.lock();
                onStartDailyQuiz();
              }}
              className="px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-amber-300/30 text-[11px] text-amber-200 transition-colors"
            >
              กดที่หมวดเพื่อฝึกสอบ →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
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
                    className={`relative w-12 h-12 rounded-2xl border bg-gradient-to-br flex items-center justify-center shadow-lg transition-transform duration-150 group-hover:scale-105 ${crest.ring}`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                    <span
                      className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full font-mono text-[9px] font-bold border ${
                        isWeak
                          ? 'bg-[#fb4d6a] border-rose-300 text-white'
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

            {/* 6 Quick-Launch Square Tiles (matching photo-1.jpg Find N5 bottom row) */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'ควิซ 10 ข้อ', icon: Play, color: 'text-emerald-300', onClick: onStartDailyQuiz },
                { label: 'ซ่อมข้อผิด', icon: Wrench, color: 'text-rose-300', onClick: onRetryMistakes },
                { label: 'แฟลชการ์ด', icon: Brain, color: 'text-amber-300', onClick: onStartFlashcards },
                { label: 'คลังบทเรียน', icon: Layers, color: 'text-sky-300', onClick: onGoStack },
                { label: 'สลิปการเงิน', icon: Wallet, color: 'text-teal-300', onClick: onGoFinance },
                { label: 'โปรไฟล์', icon: Shield, color: 'text-violet-300', onClick: onGoVault },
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
                    className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.10] border border-white/[0.08] hover:border-amber-300/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
                  >
                    <Icon className={`w-4 h-4 ${tile.color}`} strokeWidth={1.8} />
                    <span className="text-[11px] font-medium text-slate-200">{tile.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4-Tile Colorful Action Dock (POWER DOCK Inspired) */}
          <section className="hud-panel p-3.5">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="text-[11px] font-bold tracking-wide text-slate-300">ทางลัดด่วน • ACTION DOCK</span>
              <span className="font-mono text-[10px] text-slate-400">1-TAP</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => { sfx.lock(); onRetryMistakes(); }}
                className="py-3.5 px-1 rounded-2xl bg-gradient-to-b from-rose-500/35 to-rose-900/35 hover:from-rose-500/50 hover:to-rose-800/45 border border-rose-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Wrench className="w-5 h-5 text-rose-200" strokeWidth={1.8} />
                <span className="text-[10px] font-semibold text-white">ซ่อมข้อผิด</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onStartFlashcards?.(); }}
                className="py-3.5 px-1 rounded-2xl bg-gradient-to-b from-amber-500/35 to-amber-900/35 hover:from-amber-500/50 hover:to-amber-800/45 border border-amber-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Brain className="w-5 h-5 text-amber-200" strokeWidth={1.8} />
                <span className="text-[10px] font-semibold text-white">แฟลชการ์ด</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onGoFinance?.(); }}
                className="py-3.5 px-1 rounded-2xl bg-gradient-to-b from-teal-500/35 to-emerald-900/35 hover:from-teal-500/50 hover:to-emerald-800/45 border border-teal-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <Wallet className="w-5 h-5 text-teal-200" strokeWidth={1.8} />
                <span className="text-[10px] font-semibold text-white">การเงิน</span>
              </button>

              <button
                type="button"
                onClick={() => { sfx.lock(); onOpenCheatSheet?.(); }}
                className="py-3.5 px-1 rounded-2xl bg-gradient-to-b from-indigo-500/35 to-slate-900/45 hover:from-indigo-500/50 hover:to-indigo-900/45 border border-indigo-400/35 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.96]"
              >
                <BookOpen className="w-5 h-5 text-indigo-200" strokeWidth={1.8} />
                <span className="text-[10px] font-semibold text-white">สูตรบัญชี</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
