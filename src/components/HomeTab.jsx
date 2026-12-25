import React from 'react';
import {
  Play,
  Wrench,
  Check,
  ArrowRight,
  BookOpen,
  Wallet,
  Flame,
  Target,
  Clock,
  Sparkles,
} from 'lucide-react';
import { HudButton, HudPanel, SegmentedMeter } from './HudPrimitives';
import { sfx } from '../utils/sfx';

export function HomeTab({
  profile,
  overallAccuracy,
  topWeakness,
  dueQueue,
  mistakeCount,
  onStartDailyQuiz,
  onRetryMistakes,
  onReviewTopic,
  onGoStack,
  onGoFinance,
  onOpenCheatSheet,
}) {
  const dailySolved = profile.dailyQuizCountToday || 0;
  const dailyPct = Math.min(100, Math.round((dailySolved / 10) * 100));
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 78;
  const visibleDue = dueQueue.slice(0, 3);

  return (
    <div className="space-y-5 hud-wipe">
      {/* ================= HERO WELCOME BANNER ================= */}
      <div className="hud-panel hud-brackets p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 border border-[#00d8ff]/35 bg-[#00d8ff]/10 font-mono text-[10px] tracking-widest hud-text">
              <Sparkles className="w-3 h-3" strokeWidth={1.5} />
              <span>FRAME // PERSONAL OS • บัญชี ปี 1 UTCC</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              สวัสดี {profile.name || 'เฟรม'} — พร้อมลุยวันนี้หรือยัง?
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              ทำควิซบัญชีภาษาอังกฤษวันละ 10 ข้อ + ทบทวนจุดอ่อนให้แม่นก่อนสอบ
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <HudButton
              variant="solid"
              onClick={onStartDailyQuiz}
              className="px-5 py-3 text-xs sm:text-sm"
            >
              <Play className="w-4 h-4 fill-current" strokeWidth={1.5} />
              <span>เริ่มทำควิซวันนี้ ({dailySolved}/10 ข้อ)</span>
            </HudButton>

            {mistakeCount > 0 && (
              <HudButton
                variant="crimson"
                onClick={onRetryMistakes}
                className="px-4 py-3 text-xs sm:text-sm"
              >
                <Wrench className="w-4 h-4" strokeWidth={1.5} />
                <span>ซ่อมข้อที่เคยผิด ({mistakeCount})</span>
              </HudButton>
            )}
          </div>
        </div>

        {/* Daily Goal Progress Bar */}
        <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3 text-xs">
            <span className="text-zinc-400">เป้าหมายควิซรายวัน</span>
            <span className="font-mono font-bold hud-text">{dailySolved} / 10 ข้อ</span>
          </div>
          <div className="flex-1 max-w-md">
            <SegmentedMeter percent={dailyPct} segments={20} tone="accent" />
          </div>
        </div>
      </div>

      {/* ================= 4 CLEAN STAT CARDS ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Stat 1: Accuracy */}
        <HudPanel tag="ความแม่นยำรวม" rightTag={`${overallAccuracy.correct}/${overallAccuracy.attempted}`}>
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {masteryPct}%
            </span>
            <Target className="w-5 h-5 hud-text opacity-80" strokeWidth={1.5} />
          </div>
          <SegmentedMeter percent={masteryPct} segments={12} tone="accent" />
        </HudPanel>

        {/* Stat 2: Top Weakness */}
        <HudPanel
          tag="จุดอ่อนอันดับ 1"
          rightTag={topWeakness ? `ผิด ${topWeakness.errorRate}%` : 'เยี่ยมมาก'}
        >
          <div className="mb-2.5 min-w-0">
            <div className="text-sm sm:text-base font-bold text-white truncate">
              {topWeakness ? topWeakness.name : 'ยังไม่มีจุดอ่อน'}
            </div>
            <div className="text-[11px] text-[#ff3b5c] mt-0.5">
              {topWeakness ? `ตอบผิด ${topWeakness.wrong} จาก ${topWeakness.attempted} ข้อ` : 'ทำได้ดีทุกหมวด'}
            </div>
          </div>
          <SegmentedMeter
            percent={topWeakness ? topWeakness.errorRate : 0}
            segments={12}
            tone="crimson"
          />
        </HudPanel>

        {/* Stat 3: Due Today */}
        <HudPanel tag="ต้องทบทวนวันนี้" rightTag="Spaced Rep">
          <div className="flex items-center justify-between mb-2.5">
            <span
              className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${
                dueQueue.length > 0 ? 'text-[#f5a623]' : 'text-emerald-300'
              }`}
            >
              {dueQueue.length} <span className="text-xs font-sans font-normal text-zinc-400">เรื่อง</span>
            </span>
            <Clock className="w-5 h-5 text-[#f5a623] opacity-80" strokeWidth={1.5} />
          </div>
          <SegmentedMeter
            percent={Math.min(100, dueQueue.length * 25)}
            segments={12}
            tone={dueQueue.length > 0 ? 'gold' : 'accent'}
          />
        </HudPanel>

        {/* Stat 4: Streak & XP */}
        <HudPanel tag="สตรีคต่อเนื่อง" rightTag={`${profile.totalXP} XP`}>
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
              {profile.streak} <span className="text-xs font-sans font-normal text-zinc-400">วัน</span>
            </span>
            <Flame className="w-5 h-5 text-[#f5a623]" strokeWidth={1.5} />
          </div>
          <SegmentedMeter percent={Math.min(100, profile.streak * 15)} segments={12} tone="gold" />
        </HudPanel>
      </div>

      {/* ================= BOTTOM 2-COLUMN: DUE TODAY + QUICK ACTIONS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Due Today Queue */}
        <HudPanel
          tag="เรื่องที่ต้องทบทวนวันนี้"
          rightTag={`แสดง ${visibleDue.length} / ${dueQueue.length}`}
          className="lg:col-span-7 flex flex-col justify-between"
        >
          <div className="space-y-2.5">
            {visibleDue.length === 0 ? (
              <div className="py-10 text-center text-sm text-zinc-400 border border-white/[0.06] bg-black/25">
                🎉 ทบทวนครบทุกเรื่องแล้ววันนี้ ความจำยังสดอยู่!
              </div>
            ) : (
              visibleDue.map((item) => {
                const mem = item.memoryHealth ?? 50;
                return (
                  <div
                    key={item.topic.id}
                    className={`p-3.5 border bg-black/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      item.dueWeakness ? 'border-[#ff3b5c]/45' : 'border-white/[0.08]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-100 truncate">
                          {item.topic.title}
                        </span>
                        {item.dueWeakness && (
                          <span className="shrink-0 px-1.5 py-0.5 text-[10px] bg-[#ff3b5c]/15 border border-[#ff3b5c]/50 text-[#ff3b5c]">
                            ผิดบ่อย
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-2.5">
                        <span className="text-[11px] text-zinc-400 shrink-0">ความจำ</span>
                        <div className="flex-1 max-w-[200px]">
                          <SegmentedMeter
                            percent={mem}
                            segments={12}
                            tone={item.dueWeakness || mem < 45 ? 'crimson' : 'accent'}
                          />
                        </div>
                        <span className="font-mono text-xs text-zinc-300 tabular-nums">{mem}%</span>
                      </div>
                    </div>

                    <HudButton
                      variant="subtle"
                      onClick={() => {
                        sfx.correct();
                        onReviewTopic(item.topic.id);
                      }}
                      className="px-3.5 py-2 shrink-0 text-xs"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>ทบทวนแล้ว (+20 XP)</span>
                    </HudButton>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
            <span className="text-zinc-500">ขอบเขต: บัญชีขั้นต้น 6 หมวดหลัก</span>
            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.click();
                onGoStack();
              }}
              className="inline-flex items-center gap-1 hud-text hover:text-white font-medium"
            >
              <span>ดูคลังบทเรียนทั้งหมด</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </HudPanel>

        {/* Right: Friendly 1-Tap Quick Actions */}
        <HudPanel tag="ทางลัดใช้งานด่วน" rightTag="QUICK ACCESS" className="lg:col-span-5">
          <div className="space-y-3">
            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onOpenCheatSheet();
              }}
              className="w-full p-3.5 border border-white/10 hover:border-[#00d8ff]/60 bg-black/35 hover:bg-white/[0.04] text-left flex items-center justify-between gap-3 transition-colors duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 border border-[#00d8ff]/35 bg-[#00d8ff]/10 hud-text shrink-0">
                  <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">ตารางสรุปสูตรบัญชี (Cheat Sheet)</div>
                  <div className="text-xs text-zinc-400 truncate">หมวดบัญชี 5 หมวด • รายการปรับปรุง • ปิดบัญชี</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onGoStack();
              }}
              className="w-full p-3.5 border border-white/10 hover:border-[#00d8ff]/60 bg-black/35 hover:bg-white/[0.04] text-left flex items-center justify-between gap-3 transition-colors duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 border border-[#f5a623]/35 bg-[#f5a623]/10 text-[#f5a623] shrink-0">
                  <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">คลังบทเรียน & คลิป YouTube</div>
                  <div className="text-xs text-zinc-400 truncate">จดโน้ต ดูคลิปทบทวน และดูกราฟสกิล</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onGoFinance();
              }}
              className="w-full p-3.5 border border-white/10 hover:border-[#00d8ff]/60 bg-black/35 hover:bg-white/[0.04] text-left flex items-center justify-between gap-3 transition-colors duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 border border-emerald-400/35 bg-emerald-400/10 text-emerald-300 shrink-0">
                  <Wallet className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">สรุปรายรับ-รายจ่าย (LINE สลิป)</div>
                  <div className="text-xs text-zinc-400 truncate">แยกกระเป๋าส่วนตัว vs ร้านขายเสื้อผ้า</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0" strokeWidth={1.5} />
            </button>
          </div>
        </HudPanel>
      </div>
    </div>
  );
}
