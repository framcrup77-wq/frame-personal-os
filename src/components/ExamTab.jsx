import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Play, Plus, RotateCw, Wrench, ArrowRight, X, Check, AlertTriangle } from 'lucide-react';
import { ACCOUNTING_TOPICS } from '../data/accountingQuiz';
import { sampleAdaptiveQuestions } from '../utils/accounting';
import { HudButton, HudPanel, SegmentedMeter } from './HudPrimitives';
import { sfx } from '../utils/sfx';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const SUB_MODES = [
  { id: 'daily',      label: 'ควิซรายวัน 10 ข้อ' },
  { id: 'weakness',   label: 'วิเคราะห์จุดอ่อน' },
  { id: 'flashcards', label: 'แฟลชการ์ดศัพท์' },
];

export function ExamTab({
  initialSubMode = 'daily',
  controlledSubMode = null,
  onSubModeChange,
  hideSubModeTabs = false,
  autoStartMode = null,
  onClearAutoStart,
  quizBank,
  weaknessRanking,
  mistakeBank,
  flashcards,
  flashcardProgress,
  onRecordAnswer,
  onFinishSession,
  onAddCustomQuestion,
  onImportQuestionsJSON,
  onMarkFlashcard,
}) {
  const [internalSubMode, setInternalSubMode] = useState(initialSubMode);
  const subMode = controlledSubMode || internalSubMode;
  const setSubMode = (next) => {
    setInternalSubMode(next);
    onSubModeChange?.(next);
  };
  const [session, setSession] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addTab, setAddTab] = useState('single');
  const [jsonInput, setJsonInput] = useState('');
  const [formMsg, setFormMsg] = useState('');
  const [qForm, setQForm] = useState({
    topic: 'adjusting_entries',
    question: '',
    opt0: '',
    opt1: '',
    opt2: '',
    opt3: '',
    correctIndex: 0,
    explanation: '',
  });

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [fcFilter, setFcFilter] = useState('ALL');

  const startDaily10 = () => {
    const picked = sampleAdaptiveQuestions(quizBank, weaknessRanking, mistakeBank, 10);
    setSubMode('daily');
    setSession({
      mode: 'daily',
      questions: picked,
      index: 0,
      selected: null,
      score: 0,
      finished: false,
    });
  };

  const startRetryMistakes = () => {
    const qs = mistakeBank
      .map(m => quizBank.find(q => q.id === m.questionId))
      .filter(Boolean);
    if (!qs.length) return;
    setSubMode('daily');
    setSession({
      mode: 'retry',
      questions: qs.slice(0, 10),
      index: 0,
      selected: null,
      score: 0,
      finished: false,
    });
  };

  const startTopicQuiz = (topicId) => {
    const topicQs = quizBank.filter(q => q.topic === topicId);
    if (!topicQs.length) {
      startDaily10();
      return;
    }
    const shuffled = [...topicQs].sort(() => Math.random() - 0.5);
    setSubMode('daily');
    setSession({
      mode: 'daily',
      questions: shuffled.slice(0, 10),
      index: 0,
      selected: null,
      score: 0,
      finished: false,
    });
  };

  React.useEffect(() => {
    if (autoStartMode === 'daily') {
      startDaily10();
      onClearAutoStart?.();
    } else if (autoStartMode === 'retry') {
      startRetryMistakes();
      onClearAutoStart?.();
    } else if (autoStartMode === 'flashcards') {
      setSubMode('flashcards');
      onClearAutoStart?.();
    } else if (typeof autoStartMode === 'string' && autoStartMode.startsWith('topic:')) {
      startTopicQuiz(autoStartMode.slice(6));
      onClearAutoStart?.();
    }
  }, [autoStartMode]);

  const handleSelectOption = (optIdx) => {
    if (!session || session.selected !== null || session.finished) return;
    const currentQ = session.questions[session.index];
    const isCorrect = optIdx === currentQ.correctIndex;

    if (isCorrect) sfx.correct();
    else sfx.error();

    onRecordAnswer(currentQ, isCorrect, session.mode);
    setSession(prev => ({
      ...prev,
      selected: optIdx,
      score: prev.score + (isCorrect ? 1 : 0),
    }));
  };

  const handleNext = () => {
    if (!session) return;
    sfx.click();
    if (session.index < session.questions.length - 1) {
      setSession(prev => ({ ...prev, index: prev.index + 1, selected: null }));
    } else {
      onFinishSession(session.score, session.questions.length);
      setSession(prev => ({ ...prev, finished: true }));
    }
  };

  const handleSubmitSingle = (e) => {
    e.preventDefault();
    const res = onAddCustomQuestion({
      topic: qForm.topic,
      question: qForm.question.trim(),
      options: [qForm.opt0.trim(), qForm.opt1.trim(), qForm.opt2.trim(), qForm.opt3.trim()],
      correctIndex: Number(qForm.correctIndex),
      explanation: qForm.explanation.trim(),
    });
    if (!res.ok) {
      sfx.error();
      setFormMsg('ERR: OUT_OF_SCOPE OR INVALID_TOPIC');
      return;
    }
    sfx.correct();
    setFormMsg('SAVED TO QUIZ_BANK');
    setQForm({ topic: 'adjusting_entries', question: '', opt0: '', opt1: '', opt2: '', opt3: '', correctIndex: 0, explanation: '' });
    setTimeout(() => { setShowAddModal(false); setFormMsg(''); }, 500);
  };

  const handleImportJson = () => {
    const res = onImportQuestionsJSON(jsonInput);
    if (!res.ok) {
      sfx.error();
      setFormMsg(`ERR: ${res.error}`);
      return;
    }
    sfx.correct();
    setFormMsg(`IMPORTED ${res.added} QUESTIONS`);
    setJsonInput('');
    setTimeout(() => { setShowAddModal(false); setFormMsg(''); }, 600);
  };

  // Weakness Chart.js Data (Sharp 0px bars, Crimson -> Cyan)
  const weaknessBarData = useMemo(() => ({
    labels: weaknessRanking.map(r => r.name.toUpperCase()),
    datasets: [
      {
        label: 'ERR_RATE %',
        data: weaknessRanking.map(r => r.errorRate),
        backgroundColor: weaknessRanking.map(r =>
          r.errorRate >= 30 ? 'rgba(255, 59, 92, 0.82)' : r.errorRate >= 15 ? 'rgba(245, 166, 35, 0.8)' : 'rgba(0, 216, 255, 0.78)'
        ),
        borderColor: weaknessRanking.map(r =>
          r.errorRate >= 30 ? '#ff3b5c' : r.errorRate >= 15 ? '#f5a623' : '#00d8ff'
        ),
        borderWidth: 1,
        borderRadius: 0,
      },
    ],
  }), [weaknessRanking]);

  const weaknessBarOptions = useMemo(() => ({
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 220 },
    plugins: {
      legend: { display: false },
      tooltip: {
        cornerRadius: 0,
        backgroundColor: '#081220',
        borderColor: '#f5a623',
        borderWidth: 1,
        titleFont: { family: 'JetBrains Mono', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 11 },
        callbacks: {
          label: ctx => ` ERR: ${ctx.raw}% (${weaknessRanking[ctx.dataIndex].wrong}/${weaknessRanking[ctx.dataIndex].attempted})`,
        },
      },
    },
    scales: {
      x: {
        min: 0,
        max: 100,
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: { color: '#a1a1aa', font: { family: 'JetBrains Mono', size: 10 }, callback: v => `${v}%` },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#e4e4e7', font: { family: 'JetBrains Mono', size: 10 } },
      },
    },
  }), [weaknessRanking]);

  // Flashcards filtered list
  const activeCards = useMemo(() => {
    if (fcFilter === 'REVIEW') {
      const set = new Set(flashcardProgress?.reviewIds || []);
      const filtered = flashcards.filter(c => set.has(c.id));
      return filtered.length ? filtered : flashcards;
    }
    return flashcards;
  }, [flashcards, flashcardProgress, fcFilter]);

  const currentCard = activeCards[cardIndex % Math.max(1, activeCards.length)];
  const knownCount = (flashcardProgress?.knownIds || []).length;

  return (
    <div className="space-y-4 hud-wipe">
      {/* Top Sub-Mode Mechanical Switcher (or slim Add/Import bar when hosted inside AccountingHubTab) */}
      {!hideSubModeTabs ? (
        <div className="hud-panel hud-brackets px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline font-mono text-[10px] tracking-widest hud-text mr-2">SYS_02 // EXAM</span>
            {SUB_MODES.map(m => (
              <button
                key={m.id}
                type="button"
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.lock();
                  setSubMode(m.id);
                }}
                className={`px-3 py-1.5 font-mono text-[11px] tracking-widest uppercase border transition-colors duration-150 ${
                  subMode === m.id ? 'hud-btn-solid' : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                }`}
              >
                [{m.label}]
              </button>
            ))}
          </div>

          <HudButton variant="ghost" onClick={() => setShowAddModal(true)} className="px-3 py-1.5">
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>ADD / IMPORT JSON</span>
          </HudButton>
        </div>
      ) : (
        subMode === 'daily' && !session && (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs text-slate-400">
              คลังข้อสอบบัญชีภาษาอังกฤษ <span className="font-mono text-amber-200 font-semibold">{quizBank.length} ข้อ</span> · สุ่มเน้นจุดอ่อนอัตโนมัติ
            </span>
            <HudButton variant="ghost" onClick={() => setShowAddModal(true)} className="px-3 py-1.5">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>เพิ่มข้อสอบ / JSON</span>
            </HudButton>
          </div>
        )
      )}

      {/* ================= SUB-MODE 1: DAILY 10 ================= */}
      {subMode === 'daily' && (
        <div className="hud-wipe">
          {!session ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <HudPanel tag="EXAM_ENGINE // ADAPTIVE_10" rightTag={`BANK: ${quizBank.length} Q`} className="lg:col-span-8 flex flex-col justify-between min-h-[260px]">
                <div className="space-y-3">
                  <div className="font-mono text-2xl font-bold text-white uppercase">
                    INTRODUCTORY ACCOUNTING // EN
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="p-2.5 border border-white/10 bg-black/35">
                      <div className="text-[10px] text-zinc-400">BATCH</div>
                      <div className="text-lg font-bold hud-text">10 Q</div>
                    </div>
                    <div className="p-2.5 border border-white/10 bg-black/35">
                      <div className="text-[10px] text-zinc-400">WEIGHTING</div>
                      <div className="text-lg font-bold text-white">ADAPTIVE</div>
                    </div>
                    <div className="p-2.5 border border-white/10 bg-black/35">
                      <div className="text-[10px] text-zinc-400">MISTAKES</div>
                      <div className="text-lg font-bold text-[#ff3b5c]">{mistakeBank.length} Q</div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <HudButton variant="solid" onClick={startDaily10} className="px-6 py-2.5">
                    <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.5} />
                    <span>START DAILY 10</span>
                  </HudButton>
                  <HudButton variant="crimson" disabled={mistakeBank.length === 0} onClick={startRetryMistakes} className="px-4 py-2.5">
                    <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>RETRY MISTAKES ({mistakeBank.length})</span>
                  </HudButton>
                </div>
              </HudPanel>

              <HudPanel tag="STRICT_SCOPE // 6 TOPICS" rightTag="VERIFIED" className="lg:col-span-4">
                <div className="divide-y divide-white/[0.06] font-mono text-xs">
                  {ACCOUNTING_TOPICS.map(t => (
                    <div key={t.id} className="py-2 flex items-center justify-between">
                      <span className="text-zinc-200">{t.code} // {t.name}</span>
                      <span className="hud-text">{quizBank.filter(q => q.topic === t.id).length}Q</span>
                    </div>
                  ))}
                </div>
              </HudPanel>
            </div>
          ) : session.finished ? (
            <HudPanel tag="SESSION_COMPLETE" rightTag={session.mode.toUpperCase()} className="max-w-xl mx-auto text-center py-8">
              <div className="font-mono text-4xl font-bold text-white tabular-nums">
                {session.score} / {session.questions.length}
              </div>
              <div className="mt-2 font-mono text-xs hud-text">
                ACCURACY: {Math.round((session.score / session.questions.length) * 100)}% // +50 XP BONUS
              </div>
              <div className="mt-6 flex justify-center gap-3">
                <HudButton variant="solid" onClick={startDaily10}>NEW BATCH 10</HudButton>
                <HudButton variant="ghost" onClick={() => { setSession(null); setSubMode('weakness'); }}>VIEW WEAKNESS →</HudButton>
              </div>
            </HudPanel>
          ) : (() => {
            const q = session.questions[session.index];
            const answered = session.selected !== null;
            const isCorrect = answered && session.selected === q.correctIndex;
            const topicMeta = ACCOUNTING_TOPICS.find(t => t.id === q.topic);
            const letters = ['A', 'B', 'C', 'D'];
            const pct = Math.round(((session.index + (answered ? 1 : 0)) / session.questions.length) * 100);

            return (
              <div className="max-w-3xl mx-auto hud-panel hud-brackets p-5 sm:p-6 bg-[#0a0d14]/95">
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10 font-mono text-xs">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 hud-soft border text-[10px] uppercase">
                      {topicMeta?.name || q.topic}
                    </span>
                    <span className="text-zinc-400 text-[10px]">
                      {session.mode === 'retry' ? 'RETRY_MISTAKES' : 'ADAPTIVE_10'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-white">Q {String(session.index + 1).padStart(2, '0')}/{String(session.questions.length).padStart(2, '0')}</span>
                    <span className="text-[#00f0ff]">OK:{session.score}</span>
                    <button type="button" onClick={() => setSession(null)} className="text-zinc-500 hover:text-white" aria-label="Exit Quiz">
                      <X className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <SegmentedMeter percent={pct} segments={session.questions.length} tone="accent" className="mb-5" />

                {/* English Question Stem */}
                <h2 className="text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {q.question}
                </h2>

                {/* 4 English Options (A-D) */}
                <div className="mt-5 space-y-2.5">
                  {q.options.map((opt, idx) => {
                    let style = 'border-white/15 bg-black/45 text-zinc-100 hover:border-white/40';
                    let statusTag = null;
                    if (answered) {
                      if (idx === q.correctIndex) {
                        style = `border-[#00f0ff] bg-[#00f0ff]/12 text-white ${isCorrect ? 'hud-verified-blink' : ''}`;
                        if (isCorrect) {
                          statusTag = <span className="font-mono text-[10px] text-[#00f0ff] font-bold shrink-0">[VERIFIED // +20 XP]</span>;
                        }
                      } else if (idx === session.selected) {
                        style = 'border-[#ff3b5c] bg-[#ff3b5c]/15 text-[#ff3b5c] hud-glitch';
                        statusTag = <span className="font-mono text-[10px] text-[#ff3b5c] font-bold shrink-0">[ERR_DETECTED // LOGGED]</span>;
                      } else {
                        style = 'border-white/[0.06] bg-black/25 text-zinc-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onMouseEnter={() => { if (!answered) sfx.hover(); }}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3 border flex items-center justify-between gap-3 transition-colors duration-150 ${style}`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="w-6 h-6 border border-white/20 bg-black/60 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                            {letters[idx]}
                          </span>
                          <span className="text-sm leading-snug">{opt}</span>
                        </div>
                        {statusTag}
                      </button>
                    );
                  })}
                </div>

                {/* Concise Thai Explanation */}
                {answered && (
                  <div className="mt-5 space-y-4 hud-wipe">
                    <div className={`p-3.5 border text-sm leading-relaxed ${isCorrect ? 'border-[#00f0ff]/45 bg-[#00f0ff]/5 text-zinc-100' : 'border-[#ff3b5c]/45 bg-[#ff3b5c]/10 text-zinc-100'}`}>
                      <div className={`font-mono text-[10px] tracking-widest mb-1 font-bold ${isCorrect ? 'text-[#00f0ff]' : 'text-[#ff3b5c]'}`}>
                        {isCorrect ? 'STATUS // VERIFIED' : 'STATUS // DIAGNOSTIC EXPLANATION'}
                      </div>
                      {q.explanation}
                    </div>
                    <div className="flex justify-end">
                      <HudButton variant="solid" onClick={handleNext} className="px-5 py-2">
                        <span>{session.index < session.questions.length - 1 ? 'NEXT QUESTION' : 'FINALIZE'}</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </HudButton>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* ================= SUB-MODE 2: WEAKNESS DATA STACK & MISTAKE BANK ================= */}
      {subMode === 'weakness' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 hud-wipe">
          <HudPanel tag="WEAKNESS_DATA_STACK // BAR_CHART" rightTag="HIGHEST ERR → STRONGEST" className="lg:col-span-7">
            <div className="h-64 w-full">
              <Bar data={weaknessBarData} options={weaknessBarOptions} />
            </div>
            <div className="mt-4 divide-y divide-white/[0.06] border-t border-white/10 font-mono text-xs">
              {weaknessRanking.map(r => (
                <div key={r.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="text-zinc-200 truncate">{r.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-zinc-400">{r.correct}/{r.attempted}</span>
                    <span className={`font-bold ${r.errorRate >= 30 ? 'text-[#ff3b5c]' : r.errorRate >= 15 ? 'text-[#f5a623]' : 'text-[#00f0ff]'}`}>
                      ERR {r.errorRate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </HudPanel>

          <HudPanel tag="MISTAKE_BANK" rightTag={`${mistakeBank.length} LOGGED`} className="lg:col-span-5 flex flex-col justify-between">
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {mistakeBank.length === 0 ? (
                <div className="py-10 text-center font-mono text-xs text-[#00f0ff]">[0 MISTAKES // CLEARED]</div>
              ) : (
                mistakeBank.map(m => {
                  const q = quizBank.find(item => item.id === m.questionId);
                  if (!q) return null;
                  return (
                    <div key={m.questionId} className="p-2.5 border border-[#ff3b5c]/35 bg-black/40">
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                        <span className="text-zinc-400 uppercase">{q.topic}</span>
                        <span className="text-[#ff3b5c]">MISS ×{m.wrongCount}</span>
                      </div>
                      <div className="text-xs text-zinc-100 line-clamp-2">{q.question}</div>
                    </div>
                  );
                })
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-white/10">
              <HudButton
                variant="crimson"
                disabled={mistakeBank.length === 0}
                onClick={startRetryMistakes}
                className="w-full py-2.5"
              >
                <Wrench className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>RETRY MISTAKES ({mistakeBank.length})</span>
              </HudButton>
            </div>
          </HudPanel>
        </div>
      )}

      {/* ================= SUB-MODE 3: MECHANICAL 3D FLASHCARDS ================= */}
      {subMode === 'flashcards' && currentCard && (
        <div className="max-w-2xl mx-auto space-y-4 hud-wipe">
          <div className="flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { sfx.click(); setFcFilter('ALL'); setCardIndex(0); setFlipped(false); }}
                className={`px-2.5 py-1 border ${fcFilter === 'ALL' ? 'hud-btn-solid' : 'border-white/15 text-zinc-400'}`}
              >
                ALL ({flashcards.length})
              </button>
              <button
                type="button"
                onClick={() => { sfx.click(); setFcFilter('REVIEW'); setCardIndex(0); setFlipped(false); }}
                className={`px-2.5 py-1 border ${fcFilter === 'REVIEW' ? 'hud-btn-solid' : 'border-white/15 text-zinc-400'}`}
              >
                REVIEW ({(flashcardProgress?.reviewIds || []).length})
              </button>
            </div>
            <span className="hud-text">
              KNOWN: {knownCount}/{flashcards.length} // CARD {(cardIndex % activeCards.length) + 1}/{activeCards.length}
            </span>
          </div>

          <SegmentedMeter percent={(knownCount / Math.max(1, flashcards.length)) * 100} segments={24} tone="accent" />

          {/* Mechanical Flip Surface */}
          <div
            className="flip-scene cursor-pointer"
            onClick={() => {
              sfx.click();
              setFlipped(f => !f);
            }}
          >
            <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
              {/* Front */}
              <div className="flip-face hud-panel hud-brackets p-8 flex flex-col items-center justify-center text-center bg-[#080d16]/95">
                <span className="font-mono text-[10px] tracking-[0.2em] hud-text uppercase mb-3">
                  {currentCard.topic.replace('_', ' ')} // CLICK TO DECODE
                </span>
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-wide">
                  {currentCard.term}
                </div>
                <span className="mt-6 font-mono text-[10px] text-zinc-500 inline-flex items-center gap-1.5">
                  <RotateCw className="w-3 h-3" strokeWidth={1.5} /> FLIP_CARD
                </span>
              </div>

              {/* Back */}
              <div className="flip-face flip-back hud-panel hud-brackets p-8 flex flex-col items-center justify-center text-center bg-[#0d121a]/95">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#00f0ff] uppercase mb-2">
                  {currentCard.accountType} // NORMAL: {currentCard.normalBalance}
                </span>
                <div className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {currentCard.thai}
                </div>
                <div className="mt-4 px-3 py-1 border border-white/15 font-mono text-xs hud-text">
                  {currentCard.term}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <HudButton
              variant="crimson"
              onClick={() => {
                onMarkFlashcard(currentCard.id, false);
                setFlipped(false);
                setCardIndex(i => (i + 1) % activeCards.length);
              }}
              className="py-3"
            >
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>REVIEW AGAIN</span>
            </HudButton>
            <HudButton
              variant="solid"
              onClick={() => {
                sfx.correct();
                onMarkFlashcard(currentCard.id, true);
                setFlipped(false);
                setCardIndex(i => (i + 1) % activeCards.length);
              }}
              className="py-3"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>KNOWN (+10 XP)</span>
            </HudButton>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / IMPORT JSON ================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <div className="w-full max-w-2xl hud-panel hud-brackets hud-wipe p-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
              <span className="font-mono text-xs tracking-widest hud-text font-bold">QUIZ_BANK // ADD OR IMPORT JSON</span>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" strokeWidth={1.5} /></button>
            </div>

            <div className="flex gap-2 mb-4">
              <button type="button" onClick={() => setAddTab('single')} className={`px-3 py-1 font-mono text-xs border ${addTab === 'single' ? 'hud-btn-solid' : 'border-white/15 text-zinc-400'}`}>+ SINGLE Q</button>
              <button type="button" onClick={() => setAddTab('json')} className={`px-3 py-1 font-mono text-xs border ${addTab === 'json' ? 'hud-btn-solid' : 'border-white/15 text-zinc-400'}`}>IMPORT JSON</button>
            </div>

            {addTab === 'single' ? (
              <form onSubmit={handleSubmitSingle} className="space-y-3 font-mono text-xs">
                <select value={qForm.topic} onChange={e => setQForm({ ...qForm, topic: e.target.value })} className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white">
                  {ACCOUNTING_TOPICS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <input required placeholder="English question..." value={qForm.question} onChange={e => setQForm({ ...qForm, question: e.target.value })} className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input required placeholder="Option A" value={qForm.opt0} onChange={e => setQForm({ ...qForm, opt0: e.target.value })} className="px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                  <input required placeholder="Option B" value={qForm.opt1} onChange={e => setQForm({ ...qForm, opt1: e.target.value })} className="px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                  <input required placeholder="Option C" value={qForm.opt2} onChange={e => setQForm({ ...qForm, opt2: e.target.value })} className="px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                  <input required placeholder="Option D" value={qForm.opt3} onChange={e => setQForm({ ...qForm, opt3: e.target.value })} className="px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select value={qForm.correctIndex} onChange={e => setQForm({ ...qForm, correctIndex: Number(e.target.value) })} className="px-3 py-2 bg-black/60 border border-white/15 text-white">
                    <option value={0}>CORRECT: A</option><option value={1}>CORRECT: B</option><option value={2}>CORRECT: C</option><option value={3}>CORRECT: D</option>
                  </select>
                  <input required placeholder="คำอธิบายภาษาไทย..." value={qForm.explanation} onChange={e => setQForm({ ...qForm, explanation: e.target.value })} className="sm:col-span-2 px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] hud-text">{formMsg}</span>
                  <HudButton type="submit" variant="solid">COMMIT QUESTION</HudButton>
                </div>
              </form>
            ) : (
              <div className="space-y-3 font-mono text-xs">
                <textarea
                  rows={6}
                  value={jsonInput}
                  onChange={e => setJsonInput(e.target.value)}
                  placeholder='[{"topic":"adjusting_entries","question":"...","options":["A","B","C","D"],"correctIndex":1,"explanation":"..."}]'
                  className="w-full p-3 bg-black/70 border border-white/15 text-[#00f0ff]"
                />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] hud-text">{formMsg}</span>
                  <HudButton variant="solid" onClick={handleImportJson}>EXECUTE IMPORT</HudButton>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
