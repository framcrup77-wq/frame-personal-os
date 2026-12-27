import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {
  Play,
  Plus,
  RotateCw,
  Wrench,
  ArrowRight,
  X,
  Check,
  AlertTriangle,
  Flame,
  Sparkles,
  Trophy,
  Zap,
  Target,
} from 'lucide-react';
import { ACCOUNTING_TOPICS } from '../data/accountingQuiz';
import { sampleAdaptiveQuestions } from '../utils/accounting';
import { HudButton, HudPanel, SegmentedMeter } from './HudPrimitives';
import { sfx } from '../utils/sfx';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const SUB_MODES = [
  { id: 'daily', label: 'ควิซรายวัน 10 ข้อ' },
  { id: 'weakness', label: 'วิเคราะห์จุดอ่อน' },
  { id: 'flashcards', label: 'แฟลชการ์ดศัพท์' },
];

const TOPIC_THAI = {
  fundamentals: 'พื้นฐานบัญชี',
  debit_credit: 'เดบิต-เครดิต',
  general_journal: 'สมุดรายวัน',
  adjusting_entries: 'ปรับปรุงบัญชี',
  financial_statements: 'งบการเงิน',
  closing_entries: 'ปิดบัญชี',
};

const CELEBRATION_SPARKS = [
  { tx: '-110px', ty: '-75px', c: '#e8be5a' },
  { tx: '-85px', ty: '-105px', c: '#ff2e4c' },
  { tx: '-40px', ty: '-118px', c: '#fef08a' },
  { tx: '12px', ty: '-122px', c: '#ff2e4c' },
  { tx: '58px', ty: '-110px', c: '#e8be5a' },
  { tx: '98px', ty: '-85px', c: '#2ee59d' },
  { tx: '122px', ty: '-36px', c: '#ff2e4c' },
  { tx: '-122px', ty: '-32px', c: '#2ee59d' },
  { tx: '-96px', ty: '42px', c: '#e8be5a' },
  { tx: '96px', ty: '46px', c: '#e8be5a' },
  { tx: '-54px', ty: '72px', c: '#ff2e4c' },
  { tx: '56px', ty: '70px', c: '#fef08a' },
];

function handleSpotlightMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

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
  const [xpBurstKey, setXpBurstKey] = useState(0);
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

  // Flashcards state + 3D holographic tilt
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [fcFilter, setFcFilter] = useState('ALL');
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });

  const startDaily10 = () => {
    const picked = sampleAdaptiveQuestions(quizBank, weaknessRanking, mistakeBank, 10);
    setSubMode('daily');
    setSession({
      mode: 'daily',
      topicLabel: null,
      questions: picked,
      index: 0,
      selected: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
      finished: false,
    });
  };

  const startRetryMistakes = () => {
    const qs = mistakeBank
      .map((m) => quizBank.find((q) => q.id === m.questionId))
      .filter(Boolean);
    if (!qs.length) return;
    setSubMode('daily');
    setSession({
      mode: 'retry',
      topicLabel: null,
      questions: qs.slice(0, 10),
      index: 0,
      selected: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
      finished: false,
    });
  };

  const startTopicQuiz = (topicId) => {
    const topicQs = quizBank.filter((q) => q.topic === topicId);
    if (!topicQs.length) {
      startDaily10();
      return;
    }
    const shuffled = [...topicQs].sort(() => Math.random() - 0.5);
    setSubMode('daily');
    setSession({
      mode: 'daily',
      topicLabel: TOPIC_THAI[topicId] || topicId,
      questions: shuffled.slice(0, 10),
      index: 0,
      selected: null,
      score: 0,
      combo: 0,
      maxCombo: 0,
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

    if (isCorrect) {
      sfx.correct();
      setXpBurstKey((k) => k + 1);
    } else {
      sfx.error();
    }

    onRecordAnswer(currentQ, isCorrect, session.mode);
    setSession((prev) => {
      const nextCombo = isCorrect ? (prev.combo || 0) + 1 : 0;
      return {
        ...prev,
        selected: optIdx,
        score: prev.score + (isCorrect ? 1 : 0),
        combo: nextCombo,
        maxCombo: Math.max(prev.maxCombo || 0, nextCombo),
      };
    });
  };

  const handleNext = () => {
    if (!session) return;
    sfx.click();
    if (session.index < session.questions.length - 1) {
      setSession((prev) => ({ ...prev, index: prev.index + 1, selected: null }));
    } else {
      onFinishSession(session.score, session.questions.length);
      setSession((prev) => ({ ...prev, finished: true }));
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
      setFormMsg('ไม่อยู่ในขอบเขต 6 บทบัญชีขั้นต้น หรือข้อมูลไม่ครบ');
      return;
    }
    sfx.correct();
    setFormMsg('บันทึกเข้าคลังข้อสอบแล้ว');
    setQForm({
      topic: 'adjusting_entries',
      question: '',
      opt0: '',
      opt1: '',
      opt2: '',
      opt3: '',
      correctIndex: 0,
      explanation: '',
    });
    setTimeout(() => {
      setShowAddModal(false);
      setFormMsg('');
    }, 500);
  };

  const handleImportJson = () => {
    const res = onImportQuestionsJSON(jsonInput);
    if (!res.ok) {
      sfx.error();
      setFormMsg(`นำเข้าไม่สำเร็จ: ${res.error}`);
      return;
    }
    sfx.correct();
    setFormMsg(`นำเข้าสำเร็จ ${res.added} ข้อ`);
    setJsonInput('');
    setTimeout(() => {
      setShowAddModal(false);
      setFormMsg('');
    }, 600);
  };

  // Weakness Chart.js Data (Black Clover Crimson -> Amber -> Verified Emerald)
  const weaknessBarData = useMemo(
    () => ({
      labels: weaknessRanking.map((r) => TOPIC_THAI[r.id] || r.name),
      datasets: [
        {
          label: 'อัตราตอบผิด %',
          data: weaknessRanking.map((r) => r.errorRate),
          backgroundColor: weaknessRanking.map((r) =>
            r.errorRate >= 30
              ? 'rgba(255, 46, 76, 0.86)'
              : r.errorRate >= 15
              ? 'rgba(232, 190, 90, 0.82)'
              : 'rgba(46, 229, 157, 0.78)'
          ),
          borderColor: weaknessRanking.map((r) =>
            r.errorRate >= 30 ? '#fb7185' : r.errorRate >= 15 ? '#fde047' : '#34d399'
          ),
          borderWidth: 1,
          borderRadius: 6,
          barThickness: 20,
        },
      ],
    }),
    [weaknessRanking]
  );

  const weaknessBarOptions = useMemo(
    () => ({
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      plugins: {
        legend: { display: false },
        tooltip: {
          cornerRadius: 10,
          backgroundColor: 'rgba(10, 9, 16, 0.96)',
          borderColor: 'rgba(232, 190, 90, 0.55)',
          borderWidth: 1,
          titleFont: { family: 'Chakra Petch', size: 12, weight: 'bold' },
          bodyFont: { family: 'JetBrains Mono', size: 11 },
          callbacks: {
            label: (ctx) =>
              ` ผิด ${ctx.raw}% (${weaknessRanking[ctx.dataIndex].wrong}/${weaknessRanking[ctx.dataIndex].attempted} ข้อ)`,
          },
        },
      },
      scales: {
        x: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(255,255,255,0.06)' },
          ticks: {
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 10 },
            callback: (v) => `${v}%`,
          },
        },
        y: {
          grid: { display: false },
          ticks: {
            color: '#f1f5f9',
            font: { family: 'Chakra Petch', size: 11, weight: '600' },
          },
        },
      },
    }),
    [weaknessRanking]
  );

  // Flashcard deck
  const activeCards = useMemo(() => {
    if (fcFilter === 'REVIEW') {
      const reviewSet = new Set(flashcardProgress?.reviewIds || []);
      const filtered = flashcards.filter((c) => reviewSet.has(c.id));
      return filtered.length ? filtered : flashcards;
    }
    return flashcards;
  }, [flashcards, flashcardProgress, fcFilter]);

  const currentCard = activeCards[cardIndex % Math.max(1, activeCards.length)];
  const knownCount = (flashcardProgress?.knownIds || []).length;

  const handleFlashcardTilt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ rx: -py * 10, ry: px * 12 });
    handleSpotlightMove(e);
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* Top Sub-Mode Switcher (only shown if standalone; slim bar when hosted in AccountingHubTab) */}
      {!hideSubModeTabs ? (
        <div className="glass-card-gold px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {SUB_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onMouseEnter={() => sfx.hover()}
                onClick={() => {
                  sfx.lock();
                  setSubMode(m.id);
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  subMode === m.id
                    ? 'hud-btn-solid'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <HudButton variant="ghost" onClick={() => setShowAddModal(true)} className="px-3 py-1.5 text-xs">
            <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>เพิ่มข้อสอบ / JSON</span>
          </HudButton>
        </div>
      ) : (
        subMode === 'daily' &&
        !session && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs text-slate-300 inline-flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-[#e8be5a]" strokeWidth={1.8} />
              <span>
                คลังข้อสอบบัญชีภาษาอังกฤษ{' '}
                <strong className="font-mono text-amber-200">{quizBank.length} ข้อ</strong> · สุ่มเน้นจุดอ่อนอัตโนมัติ
              </span>
            </span>
            <HudButton variant="ghost" onClick={() => setShowAddModal(true)} className="px-3 py-1.5 text-xs">
              <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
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
              {/* Futuristic Arcane Exam Launch Deck */}
              <div
                onMouseMove={handleSpotlightMove}
                className="lg:col-span-8 glass-card-gold arcane-corners arcane-grid-surface holo-card cyber-spotlight p-5 sm:p-6 flex flex-col justify-between min-h-[285px]"
              >
                <div className="holo-scanline" aria-hidden="true" />

                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 font-mono text-[11px] font-bold text-amber-200">
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>EXAM_ENGINE // ADAPTIVE_10</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/45 border border-white/15 font-mono text-[11px] text-slate-200">
                      BANK: {quizBank.length} Q
                    </span>
                  </div>

                  <div>
                    <h2 className="font-mono text-xl sm:text-2xl font-bold text-white tracking-wide uppercase">
                      INTRODUCTORY ACCOUNTING // EN
                    </h2>
                    <p className="text-xs text-slate-300 mt-1">
                      โจทย์ภาษาอังกฤษมาตรฐานสอบจริง · เฉลยละเอียดภาษาไทยพร้อมจับจุดอ่อนอัตโนมัติ
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 font-mono text-xs">
                    <div className="p-3 rounded-xl border border-amber-300/25 bg-black/45">
                      <div className="text-[10px] text-slate-400 uppercase">รอบละ</div>
                      <div className="text-lg font-bold text-[#e8be5a] mt-0.5">10 ข้อ</div>
                    </div>
                    <div className="p-3 rounded-xl border border-white/12 bg-black/45">
                      <div className="text-[10px] text-slate-400 uppercase">ระบบสุ่ม</div>
                      <div className="text-lg font-bold text-white mt-0.5">ADAPTIVE</div>
                    </div>
                    <div className="p-3 rounded-xl border border-rose-500/35 bg-rose-950/25">
                      <div className="text-[10px] text-rose-200/80 uppercase">คลังข้อผิด</div>
                      <div className="text-lg font-bold text-[#ff2e4c] mt-0.5">{mistakeBank.length} ข้อ</div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-6 flex flex-wrap gap-2.5">
                  <HudButton variant="solid" onClick={startDaily10} className="px-6 py-2.5 min-h-[44px] text-xs">
                    <Play className="w-4 h-4 fill-current" strokeWidth={1.6} />
                    <span>เริ่มทำควิซ 10 ข้อ</span>
                  </HudButton>
                  <HudButton
                    variant="crimson"
                    disabled={mistakeBank.length === 0}
                    onClick={startRetryMistakes}
                    className="px-4 py-2.5 min-h-[44px] text-xs"
                  >
                    <Wrench className="w-4 h-4" strokeWidth={1.7} />
                    <span>ซ่อมข้อผิด ({mistakeBank.length})</span>
                  </HudButton>
                </div>
              </div>

              {/* Clickable 6-Topic Tactical Selector */}
              <div className="lg:col-span-4 hud-panel arcane-corners p-4 sm:p-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                    <span className="font-mono text-[11px] font-bold tracking-wider text-amber-200 uppercase">
                      เลือกติวเฉพาะบท (6 บท)
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 font-mono text-[10px] text-emerald-300 font-bold">
                      VERIFIED
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {ACCOUNTING_TOPICS.map((t, idx) => {
                      const count = quizBank.filter((q) => q.topic === t.id).length;
                      const stat = weaknessRanking.find((r) => r.id === t.id);
                      const isWeak = stat && stat.attempted >= 3 && stat.errorRate >= 30;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          style={{ '--stagger-idx': idx }}
                          onMouseEnter={() => sfx.hover()}
                          onClick={() => {
                            sfx.lock();
                            startTopicQuiz(t.id);
                          }}
                          className={`stagger-card cursor-pointer w-full px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all hover:translate-x-0.5 active:scale-[0.98] ${
                            isWeak
                              ? 'border-rose-500/35 bg-rose-950/25 hover:border-rose-400'
                              : 'border-white/10 bg-black/35 hover:border-amber-300/45 hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {t.code.replace('ACC_', '')} · {TOPIC_THAI[t.id] || t.name}
                            </div>
                            <div className="font-mono text-[10px] text-slate-400 truncate">{t.name}</div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px]">
                            {isWeak && (
                              <span className="px-1.5 py-0.5 rounded bg-[#be123c] text-white text-[10px] font-bold">
                                ผิด {stat.errorRate}%
                              </span>
                            )}
                            <span className="text-amber-200 font-bold">{count}Q</span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : session.finished ? (() => {
            const accPct = Math.round((session.score / Math.max(1, session.questions.length)) * 100);
            const rank =
              accPct >= 90
                ? { code: 'S-RANK', label: 'MAGIC EMPEROR LEVEL', tone: 'text-amber-200 border-amber-300/60 bg-amber-400/15' }
                : accPct >= 70
                ? { code: 'A-RANK', label: 'ARCANE KNIGHT', tone: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/15' }
                : accPct >= 50
                ? { code: 'B-RANK', label: 'RISING MAGE', tone: 'text-amber-300 border-amber-400/40 bg-amber-500/10' }
                : { code: 'TRAIN', label: 'KEEP GRINDING', tone: 'text-rose-200 border-rose-400/50 bg-rose-500/15' };

            return (
              <div className="relative max-w-xl mx-auto glass-card-gold arcane-corners arcane-grid-surface p-7 sm:p-9 text-center overflow-hidden">
                {/* Arcane Celebration Spark Burst */}
                <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
                  {CELEBRATION_SPARKS.map((sp, i) => (
                    <span
                      key={i}
                      className="arcane-spark"
                      style={{
                        '--tx': sp.tx,
                        '--ty': sp.ty,
                        backgroundColor: sp.c,
                      }}
                    />
                  ))}
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <span className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border font-mono text-xs font-bold tracking-widest ${rank.tone}`}>
                    <Trophy className="w-4 h-4" strokeWidth={1.8} />
                    <span>{rank.code} // {rank.label}</span>
                  </span>

                  <div className="mt-4 font-mono text-5xl font-bold text-white tabular-nums">
                    {session.score} <span className="text-slate-500">/</span> {session.questions.length}
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3 font-mono text-xs">
                    <span className="text-amber-200 font-bold">แม่นยำ {accPct}%</span>
                    <span className="text-white/20">·</span>
                    <span className="text-emerald-300 font-bold">+50 XP BONUS</span>
                    {session.maxCombo >= 2 && (
                      <>
                        <span className="text-white/20">·</span>
                        <span className="text-rose-300 font-bold">MAX COMBO ×{session.maxCombo}</span>
                      </>
                    )}
                  </div>

                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <HudButton variant="solid" onClick={startDaily10} className="px-5 py-2.5 min-h-[42px] text-xs">
                      <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.8} />
                      <span>ทำชุดใหม่ 10 ข้อ</span>
                    </HudButton>
                    <HudButton
                      variant="ghost"
                      onClick={() => {
                        setSession(null);
                        setSubMode('weakness');
                      }}
                      className="px-5 py-2.5 min-h-[42px] text-xs"
                    >
                      <span>ดูวิเคราะห์จุดอ่อน →</span>
                    </HudButton>
                  </div>
                </div>
              </div>
            );
          })() : (() => {
            const q = session.questions[session.index];
            const answered = session.selected !== null;
            const isCorrect = answered && session.selected === q.correctIndex;
            const topicMeta = ACCOUNTING_TOPICS.find((t) => t.id === q.topic);
            const letters = ['A', 'B', 'C', 'D'];
            const pct = Math.round(((session.index + (answered ? 1 : 0)) / session.questions.length) * 100);

            return (
              <div
                onMouseMove={handleSpotlightMove}
                className="relative max-w-3xl mx-auto glass-card-gold arcane-corners arcane-grid-surface cyber-spotlight p-5 sm:p-6"
              >
                {/* Floating +20 XP Burst */}
                {answered && isCorrect && (
                  <div
                    key={xpBurstKey}
                    className="xp-float-burst px-3.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/60 font-mono text-xs font-bold text-emerald-200"
                  >
                    +20 XP {session.combo >= 2 ? `· COMBO ×${session.combo}` : ''}
                  </div>
                )}

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10 font-mono text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[11px] font-bold">
                      {TOPIC_THAI[q.topic] || topicMeta?.name || q.topic}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      {session.mode === 'retry'
                        ? 'โหมดซ่อมข้อผิด'
                        : session.topicLabel
                        ? `เจาะลึก: ${session.topicLabel}`
                        : 'ADAPTIVE 10'}
                    </span>
                    {session.combo >= 2 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#be123c] text-white text-[10px] font-bold">
                        <Flame className="w-3 h-3" strokeWidth={2} />
                        <span>COMBO ×{session.combo}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-white font-bold tabular-nums">
                      ข้อ {String(session.index + 1).padStart(2, '0')}/{String(session.questions.length).padStart(2, '0')}
                    </span>
                    <span className="text-emerald-300 font-bold">ถูก {session.score}</span>
                    <button
                      type="button"
                      onClick={() => setSession(null)}
                      className="cursor-pointer p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                      aria-label="Exit Quiz"
                    >
                      <X className="w-4 h-4" strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                <SegmentedMeter percent={pct} segments={session.questions.length} tone="accent" className="relative z-10 mb-5" />

                {/* English Question Stem */}
                <h2 className="relative z-10 text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {q.question}
                </h2>

                {/* 4 English Options (A-D) */}
                <div className="relative z-10 mt-5 space-y-2.5">
                  {q.options.map((opt, idx) => {
                    let style =
                      'border-white/12 bg-black/45 text-slate-100 hover:border-amber-300/55 hover:bg-white/[0.06] cursor-pointer';
                    let badgeStyle = 'border-white/20 bg-black/60 text-amber-200';
                    let statusTag = null;
                    if (answered) {
                      if (idx === q.correctIndex) {
                        style = `border-emerald-400/75 bg-emerald-500/15 text-white ${isCorrect ? 'hud-verified-blink' : ''}`;
                        badgeStyle = 'border-emerald-300 bg-emerald-500/30 text-white';
                        if (isCorrect) {
                          statusTag = (
                            <span className="font-mono text-[11px] text-emerald-300 font-bold shrink-0">
                              ✓ ถูกต้อง +20 XP
                            </span>
                          );
                        }
                      } else if (idx === session.selected) {
                        style = 'border-[#ff2e4c] bg-rose-500/18 text-rose-200 hud-glitch';
                        badgeStyle = 'border-rose-400 bg-rose-500/30 text-white';
                        statusTag = (
                          <span className="font-mono text-[11px] text-rose-300 font-bold shrink-0">
                            ✕ บันทึกเข้าคลังข้อผิด
                          </span>
                        );
                      } else {
                        style = 'border-white/[0.06] bg-black/25 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onMouseEnter={() => {
                          if (!answered) sfx.hover();
                        }}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all duration-150 active:scale-[0.99] ${style}`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${badgeStyle}`}
                          >
                            {letters[idx]}
                          </span>
                          <span className="text-sm leading-snug pt-0.5">{opt}</span>
                        </div>
                        {statusTag}
                      </button>
                    );
                  })}
                </div>

                {/* Concise Thai Explanation */}
                {answered && (
                  <div className="relative z-10 mt-5 space-y-4 hud-wipe">
                    <div
                      className={`p-4 rounded-2xl border text-sm leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-400/45 bg-emerald-500/10 text-slate-100'
                          : 'border-rose-500/45 bg-rose-500/12 text-slate-100'
                      }`}
                    >
                      <div
                        className={`font-mono text-[11px] tracking-wider mb-1 font-bold uppercase ${
                          isCorrect ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {isCorrect ? '✓ คำอธิบายเฉลย (VERIFIED)' : '✕ จุดที่ควรจำ (DIAGNOSTIC)'}
                      </div>
                      {q.explanation}
                    </div>
                    <div className="flex justify-end">
                      <HudButton variant="solid" onClick={handleNext} className="px-5 py-2.5 min-h-[42px] text-xs">
                        <span>{session.index < session.questions.length - 1 ? 'ข้อถัดไป' : 'สรุปผลคะแนน'}</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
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
          <HudPanel
            tag="WEAKNESS_ANALYTICS // เรียงจากผิดบ่อย → แม่นที่สุด"
            rightTag="LIVE DATA"
            className="lg:col-span-7 arcane-corners"
          >
            <div className="h-64 w-full">
              <Bar data={weaknessBarData} options={weaknessBarOptions} />
            </div>
            <div className="mt-4 divide-y divide-white/[0.06] border-t border-white/10 text-xs">
              {weaknessRanking.map((r) => (
                <div key={r.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-slate-100 font-semibold truncate">{TOPIC_THAI[r.id] || r.name}</div>
                    <div className="font-mono text-[10px] text-slate-400 truncate">{r.name}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono">
                    <span className="text-slate-400">
                      {r.correct}/{r.attempted}
                    </span>
                    <span
                      className={`font-bold ${
                        r.errorRate >= 30
                          ? 'text-[#ff2e4c]'
                          : r.errorRate >= 15
                          ? 'text-[#e8be5a]'
                          : 'text-emerald-300'
                      }`}
                    >
                      ผิด {r.errorRate}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.lock();
                        startTopicQuiz(r.id);
                      }}
                      className="cursor-pointer px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-amber-400/20 border border-white/12 hover:border-amber-300/45 text-[11px] font-sans font-semibold text-amber-200 transition-colors"
                    >
                      ฝึกบทนี้
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </HudPanel>

          <HudPanel
            tag="MISTAKE_BANK // คลังข้อที่เคยผิด"
            rightTag={`${mistakeBank.length} ข้อ`}
            className="lg:col-span-5 arcane-corners flex flex-col justify-between"
          >
            <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
              {mistakeBank.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Target className="w-8 h-8 text-emerald-300 mx-auto" strokeWidth={1.6} />
                  <div className="font-mono text-xs text-emerald-300 font-bold">เคลียร์คลังข้อผิดครบแล้ว!</div>
                </div>
              ) : (
                mistakeBank.map((m, idx) => {
                  const q = quizBank.find((item) => item.id === m.questionId);
                  if (!q) return null;
                  return (
                    <div
                      key={m.questionId}
                      style={{ '--stagger-idx': idx }}
                      className="stagger-card p-3 rounded-xl border border-rose-500/35 bg-rose-950/20 hover:border-rose-400/60 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10px] mb-1">
                        <span className="text-amber-200 font-semibold">{TOPIC_THAI[q.topic] || q.topic}</span>
                        <span className="px-1.5 py-0.5 rounded bg-[#be123c] text-white font-bold">
                          ผิด ×{m.wrongCount}
                        </span>
                      </div>
                      <div className="text-xs text-slate-100 line-clamp-2 leading-relaxed">{q.question}</div>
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
                className="w-full py-2.5 min-h-[44px] text-xs"
              >
                <Wrench className="w-4 h-4" strokeWidth={1.7} />
                <span>เริ่มโหมดซ่อมข้อผิด ({mistakeBank.length} ข้อ)</span>
              </HudButton>
            </div>
          </HudPanel>
        </div>
      )}

      {/* ================= SUB-MODE 3: 3D HOLOGRAPHIC FLASHCARDS ================= */}
      {subMode === 'flashcards' && currentCard && (
        <div className="max-w-2xl mx-auto space-y-4 hud-wipe">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setFcFilter('ALL');
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-xl border transition-all ${
                  fcFilter === 'ALL'
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                ทั้งหมด ({flashcards.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setFcFilter('REVIEW');
                  setCardIndex(0);
                  setFlipped(false);
                }}
                className={`cursor-pointer px-3 py-1.5 rounded-xl border transition-all ${
                  fcFilter === 'REVIEW'
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                ทบทวนซ้ำ ({(flashcardProgress?.reviewIds || []).length})
              </button>
            </div>
            <span className="text-amber-200 font-semibold">
              จำได้แล้ว {knownCount}/{flashcards.length} · ใบที่ {(cardIndex % activeCards.length) + 1}/{activeCards.length}
            </span>
          </div>

          <SegmentedMeter percent={(knownCount / Math.max(1, flashcards.length)) * 100} segments={24} tone="accent" />

          {/* Interactive 3D Tilt + Holographic Flip Surface */}
          <div
            className="holo-tilt-wrap cursor-pointer"
            onMouseMove={handleFlashcardTilt}
            onMouseLeave={() => setCardTilt({ rx: 0, ry: 0 })}
            onClick={() => {
              sfx.click();
              setFlipped((f) => !f);
            }}
          >
            <div
              className="holo-tilt-inner flip-scene"
              style={{
                transform: `rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
              }}
            >
              <div className={`flip-card ${flipped ? 'is-flipped' : ''}`}>
                {/* Front */}
                <div className="flip-face !absolute inset-0 glass-card-gold arcane-corners arcane-grid-surface cyber-spotlight overflow-hidden p-8 flex flex-col items-center justify-center text-center">
                  <div className="holo-scanline" aria-hidden="true" />
                  <span className="relative z-10 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 font-mono text-[10px] tracking-[0.18em] text-amber-200 uppercase mb-4">
                    {TOPIC_THAI[currentCard.topic] || currentCard.topic.replace('_', ' ')} // แตะเพื่อพลิกดูเฉลย
                  </span>
                  <div className="relative z-10 text-2xl sm:text-3xl font-bold text-white tracking-wide">
                    {currentCard.term}
                  </div>
                  <span className="relative z-10 mt-7 font-mono text-[11px] text-slate-400 inline-flex items-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5 text-[#e8be5a]" strokeWidth={1.8} />
                    <span>TAP TO FLIP 3D</span>
                  </span>
                </div>

                {/* Back */}
                <div className="flip-face !absolute inset-0 flip-back glass-card-gold arcane-corners arcane-grid-surface overflow-hidden p-8 flex flex-col items-center justify-center text-center">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 font-mono text-[11px] tracking-wider text-emerald-300 font-bold uppercase mb-3">
                    {currentCard.accountType} · NORMAL: {currentCard.normalBalance}
                  </span>
                  <div className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {currentCard.thai}
                  </div>
                  <div className="mt-4 px-3.5 py-1 rounded-xl border border-amber-300/35 bg-black/45 font-mono text-xs text-amber-200">
                    {currentCard.term}
                  </div>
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
                setCardIndex((i) => (i + 1) % activeCards.length);
              }}
              className="py-3 min-h-[46px] text-xs"
            >
              <AlertTriangle className="w-4 h-4" strokeWidth={1.7} />
              <span>ขอทบทวนอีกครั้ง</span>
            </HudButton>
            <HudButton
              variant="solid"
              onClick={() => {
                sfx.correct();
                onMarkFlashcard(currentCard.id, true);
                setFlipped(false);
                setCardIndex((i) => (i + 1) % activeCards.length);
              }}
              className="py-3 min-h-[46px] text-xs"
            >
              <Check className="w-4 h-4" strokeWidth={1.8} />
              <span>จำได้แล้ว (+10 XP)</span>
            </HudButton>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / IMPORT JSON (PORTAL z-[100]) ================= */}
      {showAddModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/82 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <div
              className="w-full max-w-2xl glass-card-gold arcane-corners hud-wipe p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
                <span className="font-mono text-xs tracking-widest text-amber-200 font-bold">
                  QUIZ_BANK // เพิ่มข้อสอบหรือนำเข้า JSON
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="cursor-pointer p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white"
                  aria-label="ปิดหน้าต่าง"
                >
                  <X className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setAddTab('single')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                    addTab === 'single' ? 'hud-btn-solid' : 'border-white/12 text-slate-300'
                  }`}
                >
                  + เพิ่มทีละข้อ
                </button>
                <button
                  type="button"
                  onClick={() => setAddTab('json')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                    addTab === 'json' ? 'hud-btn-solid' : 'border-white/12 text-slate-300'
                  }`}
                >
                  นำเข้าชุด JSON
                </button>
              </div>

              {addTab === 'single' ? (
                <form onSubmit={handleSubmitSingle} className="space-y-3 font-mono text-xs">
                  <select
                    value={qForm.topic}
                    onChange={(e) => setQForm({ ...qForm, topic: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white"
                  >
                    {ACCOUNTING_TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {TOPIC_THAI[t.id]} — {t.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="English question..."
                    value={qForm.question}
                    onChange={(e) => setQForm({ ...qForm, question: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      required
                      placeholder="Option A"
                      value={qForm.opt0}
                      onChange={(e) => setQForm({ ...qForm, opt0: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                    />
                    <input
                      required
                      placeholder="Option B"
                      value={qForm.opt1}
                      onChange={(e) => setQForm({ ...qForm, opt1: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                    />
                    <input
                      required
                      placeholder="Option C"
                      value={qForm.opt2}
                      onChange={(e) => setQForm({ ...qForm, opt2: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                    />
                    <input
                      required
                      placeholder="Option D"
                      value={qForm.opt3}
                      onChange={(e) => setQForm({ ...qForm, opt3: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={qForm.correctIndex}
                      onChange={(e) => setQForm({ ...qForm, correctIndex: Number(e.target.value) })}
                      className="px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white"
                    >
                      <option value={0}>เฉลย: A</option>
                      <option value={1}>เฉลย: B</option>
                      <option value={2}>เฉลย: C</option>
                      <option value={3}>เฉลย: D</option>
                    </select>
                    <input
                      required
                      placeholder="คำอธิบายเฉลยภาษาไทย..."
                      value={qForm.explanation}
                      onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                      className="sm:col-span-2 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-sans"
                    />
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-amber-200">{formMsg}</span>
                    <HudButton type="submit" variant="solid" className="px-4 py-2 text-xs">
                      บันทึกข้อสอบ
                    </HudButton>
                  </div>
                </form>
              ) : (
                <div className="space-y-3 font-mono text-xs">
                  <textarea
                    rows={6}
                    value={jsonInput}
                    onChange={(e) => setJsonInput(e.target.value)}
                    placeholder='[{"topic":"adjusting_entries","question":"...","options":["A","B","C","D"],"correctIndex":1,"explanation":"..."}]'
                    className="w-full p-3 rounded-xl bg-black/70 border border-white/15 text-amber-200"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-amber-200">{formMsg}</span>
                    <HudButton variant="solid" onClick={handleImportJson} className="px-4 py-2 text-xs">
                      นำเข้า JSON
                    </HudButton>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
