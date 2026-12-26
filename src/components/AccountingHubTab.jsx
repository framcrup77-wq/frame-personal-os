import React from 'react';
import {
  Layers,
  FileCheck2,
  AlertTriangle,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { StackTab } from './StackTab';
import { ExamTab } from './ExamTab';
import { sfx } from '../utils/sfx';

export function AccountingHubTab({
  section = 'lessons',
  onSectionChange,
  autoStartMode,
  onClearAutoStart,
  onOpenCheatSheet,
  // StackTab props
  skills,
  activityLog,
  learningTopics,
  weaknessRanking,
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
  const sections = [
    { id: 'lessons', label: 'บทเรียน & แผนผัง', icon: Layers, badge: dueCount },
    { id: 'daily', label: 'ฝึกสอบ 10 ข้อ', icon: FileCheck2, badge: 0 },
    { id: 'weakness', label: 'จุดอ่อน & ข้อผิด', icon: AlertTriangle, badge: mistakeBank.length },
    { id: 'flashcards', label: 'แฟลชการ์ด', icon: Sparkles, badge: 0 },
  ];

  const isExamSection = section === 'daily' || section === 'weakness' || section === 'flashcards';

  return (
    <div className="space-y-4 hud-wipe">
      {/* Unified Accounting Top Switcher (Single Hub for Lessons + Exam + Weakness + Flashcards + Cheat Sheet) */}
      <div className="glass-card-gold px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="หมวดย่อยในหน้าบัญชี"
          className="flex flex-wrap items-center gap-1.5"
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
                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#be123c] to-[#d97706] border-amber-300/60 text-white font-bold'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={active ? 2 : 1.7} />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full font-mono text-[10px] font-bold flex items-center justify-center ${
                      active ? 'bg-black/35 text-amber-200' : 'bg-[#be123c] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onMouseEnter={() => sfx.hover()}
          onClick={() => {
            sfx.lock();
            onOpenCheatSheet?.();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/40 text-amber-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>สูตรบัญชี</span>
        </button>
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
