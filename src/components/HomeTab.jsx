import React from 'react';
import { Play, Wrench, Check, ArrowRight } from 'lucide-react';
import { HudButton, HudPanel, SegmentedMeter, ScrambleText } from './HudPrimitives';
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
}) {
  const dailySolved = profile.dailyQuizCountToday || 0;
  const masteryPct = overallAccuracy.attempted > 0 ? overallAccuracy.percent : 78;
  const visibleDue = dueQueue.slice(0, 3);

  return (
    <div className="space-y-4 hud-wipe">
      {/* Slim Action Header */}
      <div className="hud-panel hud-brackets px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono">
          <span className="text-[10px] tracking-widest hud-text">SYS_01 // HOME</span>
          <span className="text-zinc-600">|</span>
          <h1 className="text-sm sm:text-base font-bold tracking-wider text-white uppercase">
            UNIT: FRAME // ACC_Y1
          </h1>
          <span className="hidden md:inline text-[11px] text-zinc-400">
            XP:{profile.totalXP}
          </span>
        </div>

        <HudButton
          variant="solid"
          onClick={onStartDailyQuiz}
          className="px-5 py-2.5"
        >
          <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
          <ScrambleText text={`START DAILY QUIZ ${dailySolved}/10`} />
        </HudButton>
      </div>

      {/* Glass Cockpit 3-Column Layout: Left Telemetry | Center HUD Core Ring | Right Due Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT GLASS PANEL: 3 Compact KPI Cards */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* KPI 1: ACCURACY */}
          <HudPanel tag="KPI_01 // ACCURACY" rightTag={`SOLVED: ${overallAccuracy.attempted}`}>
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-mono text-3xl font-bold text-white tabular-nums">
                {overallAccuracy.percent}%
              </span>
              <span className="font-mono text-[11px] hud-text">
                {overallAccuracy.correct}/{overallAccuracy.attempted} OK
              </span>
            </div>
            <SegmentedMeter percent={overallAccuracy.percent} segments={20} tone="accent" />
          </HudPanel>

          {/* KPI 2: TOP WEAKNESS */}
          <HudPanel
            tag="KPI_02 // TOP WEAKNESS"
            rightTag={topWeakness ? `ERR: ${topWeakness.errorRate}%` : 'NOMINAL'}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="min-w-0">
                <div className="font-mono text-sm font-bold text-white uppercase truncate">
                  {topWeakness ? topWeakness.name : 'NONE'}
                </div>
                <div className="font-mono text-[10px] text-[#ff3b5c] mt-0.5">
                  {topWeakness
                    ? `ERR_RATE: ${topWeakness.errorRate}% [${topWeakness.wrong}/${topWeakness.attempted}]`
                    : '0 ERRORS LOGGED'}
                </div>
              </div>
              <HudButton
                variant="crimson"
                disabled={mistakeCount === 0}
                onClick={onRetryMistakes}
                className="px-2.5 py-1.5 shrink-0"
              >
                <Wrench className="w-3 h-3" strokeWidth={1.5} />
                <span>FIX</span>
              </HudButton>
            </div>
            <SegmentedMeter
              percent={topWeakness ? topWeakness.errorRate : 0}
              segments={20}
              tone="crimson"
            />
          </HudPanel>

          {/* KPI 3: DUE TODAY */}
          <HudPanel tag="KPI_03 // DUE TODAY" rightTag="SPACED_REP">
            <div className="flex items-baseline justify-between mb-2">
              <span
                className={`font-mono text-3xl font-bold tabular-nums ${
                  dueQueue.length > 0 ? 'text-[#f5a623]' : 'hud-text'
                }`}
              >
                {String(dueQueue.length).padStart(2, '0')}
              </span>
              <span className="font-mono text-[10px] tracking-widest text-zinc-400 uppercase">
                {dueQueue.length > 0 ? 'REVIEW_REQ' : 'ALL_SYNCED'}
              </span>
            </div>
            <SegmentedMeter
              percent={Math.min(100, dueQueue.length * 25)}
              segments={20}
              tone={dueQueue.length > 0 ? 'gold' : 'accent'}
            />
          </HudPanel>
        </div>

        {/* CENTER: Signature ITACHI Circular HUD Core Ring with Corner Target Brackets */}
        <div className="lg:col-span-4 flex items-center justify-center py-2">
          <div className="relative w-[270px] h-[270px] sm:w-[300px] sm:h-[300px] flex items-center justify-center">
            {/* 4 Corner Target Reticle Brackets */}
            <span className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2" style={{ borderColor: 'var(--hud-accent)' }} />
            <span className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2" style={{ borderColor: 'var(--hud-accent)' }} />
            <span className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2" style={{ borderColor: 'var(--hud-accent)' }} />
            <span className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2" style={{ borderColor: 'var(--hud-accent)' }} />

            {/* Concentric Animated HUD SVG Rings */}
            <svg className="absolute inset-0 w-full h-full hud-text" viewBox="0 0 300 300" fill="none" aria-hidden="true">
              {/* Outer tick ring */}
              <circle cx="150" cy="150" r="130" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" opacity="0.55" className="core-spin-cw" />
              {/* Main orbital arc ring */}
              <circle cx="150" cy="150" r="112" stroke="currentColor" strokeWidth="2" strokeDasharray="68 24 22 24" opacity="0.85" className="core-spin-ccw" />
              {/* Inner fine scale */}
              <circle cx="150" cy="150" r="92" stroke="currentColor" strokeWidth="1" strokeDasharray="2 6" opacity="0.45" />
              {/* Mastery Progress Arc */}
              <circle
                cx="150"
                cy="150"
                r="78"
                stroke="currentColor"
                strokeWidth="4"
                strokeDasharray={`${Math.round((masteryPct / 100) * 490)} 490`}
                transform="rotate(-90 150 150)"
                opacity="0.95"
              />
              {/* Axis Crosshairs */}
              <line x1="150" y1="6" x2="150" y2="24" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <line x1="150" y1="276" x2="150" y2="294" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <line x1="6" y1="150" x2="24" y2="150" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              <line x1="276" y1="150" x2="294" y2="150" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
            </svg>

            {/* Center Telemetry Trigger */}
            <button
              type="button"
              onMouseEnter={() => sfx.hover()}
              onClick={() => {
                sfx.lock();
                onStartDailyQuiz();
              }}
              className="relative z-10 flex flex-col items-center justify-center text-center px-4 py-3 bg-[#040812]/80 border border-transparent hover:border-white/20 transition-colors duration-150"
            >
              <span className="font-mono text-[9px] tracking-[0.22em] hud-text uppercase">ACC_MASTERY</span>
              <span className="font-mono text-4xl font-bold text-white tabular-nums mt-0.5 leading-none">
                {masteryPct}%
              </span>
              <span className="mt-2 px-2 py-0.5 border font-mono text-[9px] tracking-widest uppercase hud-soft">
                LAUNCH EXAM →
              </span>
            </button>
          </div>
        </div>

        {/* RIGHT GLASS PANEL: Review Queue (Max 3 Slim Rows) */}
        <div className="lg:col-span-4 flex flex-col">
          <HudPanel
            tag="QUEUE // DUE TODAY"
            rightTag={`SHOW ${visibleDue.length}/${dueQueue.length}`}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="space-y-2.5">
              {visibleDue.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-zinc-400 border border-white/[0.06] bg-white/[0.02]">
                  [0 PENDING // MEMORY OPTIMAL]
                </div>
              ) : (
                visibleDue.map(item => {
                  const mem = item.memoryHealth ?? 50;
                  return (
                    <div
                      key={item.topic.id}
                      className={`p-2.5 border bg-black/35 ${
                        item.dueWeakness ? 'border-[#ff3b5c]/45' : 'border-white/[0.08]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-100 truncate">
                          {item.topic.title}
                        </span>
                        <button
                          type="button"
                          onMouseEnter={() => sfx.hover()}
                          onClick={() => {
                            sfx.correct();
                            onReviewTopic(item.topic.id);
                          }}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-1 hud-btn font-mono text-[10px] uppercase"
                        >
                          <Check className="w-3 h-3" strokeWidth={1.5} />
                          <span>CHECK</span>
                        </button>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <SegmentedMeter
                          percent={mem}
                          segments={14}
                          tone={item.dueWeakness || mem < 45 ? 'crimson' : 'accent'}
                        />
                        <span className="font-mono text-[10px] text-zinc-400 shrink-0 tabular-nums">
                          {mem}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between font-mono text-[10px]">
              <span className="text-zinc-500">SCOPE: 6 INTRO_ACC TOPICS</span>
              <button
                type="button"
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.click();
                  onGoStack();
                }}
                className="inline-flex items-center gap-1 hud-text hover:text-white tracking-widest uppercase"
              >
                <span>VIEW ALL</span>
                <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
              </button>
            </div>
          </HudPanel>
        </div>
      </div>
    </div>
  );
}
