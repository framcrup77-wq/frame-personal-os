import React, { useMemo } from 'react';
import {
  Layers,
  FileCheck2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  Cpu,
  Target,
} from 'lucide-react';
import { StackTab } from './StackTab';
import { ExamTab } from './ExamTab';
import { sfx } from '../utils/sfx';

const TOPIC_THAI = {
  fundamentals: 'พื้นฐานบัญชี',
  debit_credit: 'เดบิต-เครดิต',
  general_journal: 'สมุดรายวัน',
  adjusting_entries: 'ปรับปรุงบัญชี',
  financial_statements: 'งบการเงิน',
  closing_entries: 'ปิดบัญชี',
};

function handleSpotlightMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export function AccountingHubTab({
  animeTheme = 'solo',
  section = 'lessons',
  onSectionChange,
  autoStartMode,
  onClearAutoStart,
  onOpenCheatSheet,
  // StackTab props
  skills,
  activityLog,
  learningTopics,
  weaknessRanking = [],
  dueCount = 0,
  onReviewTopic,
  onUpdateTopic,
  onMarkVideoWatched,
  onAddTopic,
  onDeleteTopic,
  onOpenRecommendedSkills,
  onStartTopicQuiz,
  // ExamTab props
  quizBank,
  mistakeBank,
  flashcards,
  flashcardProgress,
  onRecordAnswer,
  onFinishSession,
  onAddCustomQuestion,
  onImportQuestionsJSON,
  onMarkFlashcard,
}) {
  const isSolo = animeTheme === 'solo';
  const sections = [
    { id: 'lessons', label: 'บทเรียน & แผนผัง', icon: Layers, badge: dueCount },
    { id: 'daily', label: 'ฝึกสอบ 10 ข้อ', icon: FileCheck2, badge: 0 },
    { id: 'weakness', label: 'จุดอ่อน & ข้อผิด', icon: AlertTriangle, badge: mistakeBank.length },
    { id: 'flashcards', label: 'แฟลชการ์ด', icon: Sparkles, badge: 0 },
  ];

  const isExamSection = section === 'daily' || section === 'weakness' || section === 'flashcards';

  const telemetry = useMemo(() => {
    const totalAttempted = weaknessRanking.reduce((s, r) => s + (r.attempted || 0), 0);
    const totalCorrect = weaknessRanking.reduce((s, r) => s + (r.correct || 0), 0);
    const acc = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
    const weakest = weaknessRanking.find((r) => r.attempted > 0 && r.errorRate >= 25) || null;
    return {
      acc,
      totalAttempted,
      weakestName: weakest ? TOPIC_THAI[weakest.id] || weakest.name : null,
      weakestRate: weakest?.errorRate || 0,
    };
  }, [weaknessRanking]);

  return (
    <div className="space-y-4 hud-wipe">
      {/* Futuristic Arcane-HUD Command Deck (Single Unified Accounting Hub) */}
      <div
        onMouseMove={handleSpotlightMove}
        className="glass-card-gold arcane-corners arcane-grid-surface cyber-spotlight px-4 py-3.5 space-y-3"
      >
        {/* Top Live Telemetry Strip */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase ${
                isSolo ? 'text-sky-200' : 'text-amber-200'
              }`}
            >
              <span
                className={`relative w-2 h-2 rounded-full arcane-beacon ${
                  isSolo ? 'bg-[#38bdf8] text-[#38bdf8]' : 'bg-[#ff2e4c] text-[#ff2e4c]'
                }`}
              />
              <Cpu
                className={`w-3.5 h-3.5 ${isSolo ? 'text-sky-300' : 'text-[#e8be5a]'}`}
                strokeWidth={1.8}
              />
              <span>{isSolo ? '[SYSTEM] // ACCOUNTING OS' : 'GRIMOIRE // ACCOUNTING OS'}</span>
            </span>
            <span className="hidden sm:inline text-white/20">·</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
              <Target className="w-3.5 h-3.5 text-emerald-400" strokeWidth={1.8} />
              <span>แม่นยำรวม <strong className="text-white">{telemetry.acc}%</strong></span>
            </span>
            {telemetry.weakestName && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-400/35 font-mono text-[11px] text-rose-200">
                <span>โฟกัส: {telemetry.weakestName} (ผิด {telemetry.weakestRate}%)</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onMouseEnter={() => sfx.hover()}
            onClick={() => {
              sfx.lock();
              onOpenCheatSheet?.();
            }}
            className={`cursor-pointer min-h-[36px] px-3 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 shrink-0 ${
              isSolo
                ? 'bg-sky-400/15 hover:bg-sky-400/25 border-sky-300/45 text-sky-100 hover:text-white'
                : 'bg-amber-400/15 hover:bg-amber-400/25 border-amber-300/45 text-amber-100 hover:text-white'
            }`}
          >
            <BookOpen
              className={`w-3.5 h-3.5 ${isSolo ? 'text-sky-300' : 'text-[#e8be5a]'}`}
              strokeWidth={1.8}
            />
            <span>สูตรบัญชี</span>
          </button>
        </div>

        {/* Bottom Interactive Sub-Mode Deck */}
        <div
          role="tablist"
          aria-label="หมวดย่อยในหน้าบัญชี"
          className="relative z-10 flex flex-wrap items-center gap-2"
        >
          {sections.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.lock();
                  onSectionChange(item.id);
                }}
                className={`cursor-pointer min-h-[42px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 ${
                  active
                    ? isSolo
                      ? 'hud-btn-solid border-sky-300/70 text-white font-bold'
                      : 'bg-gradient-to-r from-[#be123c] via-[#d94626] to-[#d97706] border-amber-300/70 text-white font-bold'
                    : isSolo
                      ? 'bg-black/35 border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08] hover:border-sky-300/35'
                      : 'bg-black/35 border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08] hover:border-amber-300/35'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? (isSolo ? 'text-sky-100' : 'text-amber-100') : 'text-slate-400'
                  }`}
                  strokeWidth={active ? 2 : 1.7}
                />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`min-w-[19px] h-[19px] px-1.5 rounded-full font-mono text-[10px] font-bold flex items-center justify-center ${
                      active
                        ? isSolo
                          ? 'bg-black/40 text-sky-200 border border-sky-200/35'
                          : 'bg-black/40 text-amber-200 border border-amber-200/30'
                        : 'bg-[#be123c] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Content */}
      {section === 'lessons' && (
        <StackTab
          skills={skills}
          activityLog={activityLog}
          learningTopics={learningTopics}
          weaknessRanking={weaknessRanking}
          onReviewTopic={onReviewTopic}
          onUpdateTopic={onUpdateTopic}
          onMarkVideoWatched={onMarkVideoWatched}
          onAddTopic={onAddTopic}
          onDeleteTopic={onDeleteTopic}
          onOpenRecommendedSkills={onOpenRecommendedSkills}
          onStartTopicQuiz={onStartTopicQuiz}
        />
      )}

      {isExamSection && (
        <ExamTab
          controlledSubMode={section}
          onSubModeChange={onSectionChange}
          hideSubModeTabs
          autoStartMode={autoStartMode}
          onClearAutoStart={onClearAutoStart}
          quizBank={quizBank}
          weaknessRanking={weaknessRanking}
          mistakeBank={mistakeBank}
          flashcards={flashcards}
          flashcardProgress={flashcardProgress}
          onRecordAnswer={onRecordAnswer}
          onFinishSession={onFinishSession}
          onAddCustomQuestion={onAddCustomQuestion}
          onImportQuestionsJSON={onImportQuestionsJSON}
          onMarkFlashcard={onMarkFlashcard}
        />
      )}
    </div>
  );
}
