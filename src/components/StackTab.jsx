import React, { useState, useMemo, useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import {
  Chart as ChartJS,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Radar, Line } from 'react-chartjs-2';
import {
  Plus,
  Check,
  X,
  Play,
  Trash2,
  Scale,
  ArrowLeftRight,
  FileText,
  SlidersHorizontal,
  BarChart3,
  Lock,
  Table2,
  Cpu,
  Flame,
  Sparkles,
  Youtube,
  BookOpen,
  AlertTriangle,
  ChevronRight,
  Target,
  Brain,
  Award,
} from 'lucide-react';
import {
  SKILL_DOMAINS,
  STACK_CATEGORIES,
  toISODate,
  addDays,
  formatShortDate,
  calcMemoryHealth,
  calcSkillLevel,
  isTopicDue,
  extractYouTubeId,
} from '../utils/accounting';
import { HudButton } from './HudPrimitives';
import { sfx } from '../utils/sfx';

ChartJS.register(
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

const ACCOUNTING_CHAIN = [
  { id: 'fundamentals', step: '01', th: 'พื้นฐานบัญชี', short: 'พื้นฐาน', en: 'Fundamentals', icon: Scale },
  { id: 'debit_credit', step: '02', th: 'เดบิต-เครดิต', short: 'เดบิต-เครดิต', en: 'Debit & Credit', icon: ArrowLeftRight },
  { id: 'general_journal', step: '03', th: 'สมุดรายวัน', short: 'รายวัน', en: 'General Journal', icon: FileText },
  { id: 'adjusting_entries', step: '04', th: 'ปรับปรุงบัญชี', short: 'ปรับปรุง', en: 'Adjusting', icon: SlidersHorizontal },
  { id: 'financial_statements', step: '05', th: 'งบการเงิน', short: 'งบการเงิน', en: 'Statements', icon: BarChart3 },
  { id: 'closing_entries', step: '06', th: 'ปิดบัญชี', short: 'ปิดบัญชี', en: 'Closing', icon: Lock },
];

const ACCOUNTING_ID_SET = new Set(ACCOUNTING_CHAIN.map((c) => c.id));

const DOMAIN_THAI = {
  accounting: 'บัญชีหลัก',
  excel: 'Excel & ข้อมูล',
  web: 'เว็บ & ออโต้',
  ai: 'AI & เครื่องมือ',
  english: 'อังกฤษธุรกิจ',
};

const STATUS_LABELS = {
  ALL: 'ทั้งหมด',
  TODO: 'ยังไม่เรียน',
  DOING: 'กำลังเรียน',
  DONE: 'เรียนแล้ว',
};

/**
 * Compact circular Grimoire ring gauge for lesson nodes
 */
function NodeRingGauge({ percent, status, isWeak, size = 58 }) {
  const gradId = useId();
  const stroke = 4.5;
  const r = (size - stroke * 2 - 4) / 2;
  const circ = 2 * Math.PI * r;
  const displayPct = status === 'DONE' ? Math.max(0, Math.min(100, percent ?? 0)) : status === 'DOING' ? 50 : 0;
  const dash = (displayPct / 100) * circ;

  const stops = isWeak
    ? ['#be123c', '#ff2e4c', '#fb7185']
    : status === 'DONE'
    ? ['#d97706', '#e8be5a', '#fef08a']
    : status === 'DOING'
    ? ['#b45309', '#f59e0b', '#fcd34d']
    : ['#3f3f46', '#52525b', '#71717a'];

  const glowColor = isWeak
    ? 'rgba(255, 46, 76, 0.8)'
    : status === 'DONE' || status === 'DOING'
    ? 'rgba(232, 190, 90, 0.78)'
    : 'transparent';

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      {displayPct > 0 && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1.5 rounded-full blur-sm ${
            isWeak ? 'aura-halo-crimson' : 'aura-halo-gold'
          }`}
        />
      )}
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
          r={size / 2 - 1.5}
          fill="none"
          stroke={isWeak ? 'rgba(255,46,76,0.45)' : 'rgba(232,190,90,0.34)'}
          strokeWidth="1"
          strokeDasharray="2 4"
          className={displayPct > 0 ? 'rune-orbit' : undefined}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="rgba(6,6,10,0.7)"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        {displayPct > 0 && (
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
            style={{ filter: `drop-shadow(0 0 5px ${glowColor})` }}
          />
        )}
      </svg>
      <div className="absolute inset-0 z-20 flex items-center justify-center">
        <span className="font-mono text-xs font-bold text-white tabular-nums">
          {status === 'DONE' ? `${displayPct}%` : status === 'DOING' ? '50%' : '0%'}
        </span>
      </div>
    </div>
  );
}

export function StackTab({
  skills,
  activityLog,
  learningTopics,
  weaknessRanking,
  onReviewTopic,
  onUpdateTopic,
  onMarkVideoWatched,
  onAddTopic,
  onDeleteTopic,
  onOpenRecommendedSkills,
  onStartTopicQuiz,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({ title: '', category: 'adjusting_entries', status: 'DOING' });
  const [addErr, setAddErr] = useState('');

  const today = toISODate();
  const weakMap = useMemo(
    () => Object.fromEntries(weaknessRanking.map((r) => [r.id, r])),
    [weaknessRanking]
  );

  // Aggregate summary stats for visual header
  const summaryStats = useMemo(() => {
    const done = learningTopics.filter((t) => t.status === 'DONE');
    const dueCount = learningTopics.filter((t) => isTopicDue(t, today)).length;
    const avgMem =
      done.length > 0
        ? Math.round(done.reduce((s, t) => s + (calcMemoryHealth(t, today) ?? 0), 0) / done.length)
        : 0;
    return {
      doneCount: done.length,
      totalCount: learningTopics.length,
      dueCount,
      avgMem,
    };
  }, [learningTopics, today]);

  // Connected 6-Step Accounting Chain nodes enriched with live quiz + memory data
  const accountingChainData = useMemo(() => {
    return ACCOUNTING_CHAIN.map((stepMeta) => {
      const topics = learningTopics.filter((t) => t.category === stepMeta.id);
      const primary = topics[0] || null;
      const doneTopics = topics.filter((t) => t.status === 'DONE');
      const memPct =
        doneTopics.length > 0
          ? Math.round(doneTopics.reduce((s, t) => s + (calcMemoryHealth(t, today) ?? 0), 0) / doneTopics.length)
          : primary?.status === 'DOING'
          ? 45
          : 0;
      const weak = weakMap[stepMeta.id];
      const accPct = weak && weak.attempted > 0 ? Math.max(0, 100 - weak.errorRate) : 0;
      const errorRate = weak?.errorRate ?? 0;
      const isWeak = !!(weak && weak.attempted >= 3 && weak.errorRate >= 30);
      const isDue = topics.some((t) => isTopicDue(t, today));
      const status =
        doneTopics.length > 0
          ? 'DONE'
          : topics.some((t) => t.status === 'DOING')
          ? 'DOING'
          : 'TODO';

      return {
        ...stepMeta,
        topics,
        primary,
        memPct,
        accPct,
        errorRate,
        attempted: weak?.attempted || 0,
        isWeak,
        isDue,
        status,
      };
    });
  }, [learningTopics, weakMap, today]);

  // Weakest focus callout for the connected curve card
  const lowestStep = useMemo(() => {
    const withData = accountingChainData.filter((s) => s.attempted > 0);
    if (withData.length === 0) return accountingChainData[3];
    return [...withData].sort((a, b) => a.accPct - b.accPct)[0];
  }, [accountingChainData]);

  // Filtered accounting & tech topics
  const matchesFilter = (t) => (statusFilter === 'ALL' ? true : t.status === statusFilter);

  const accountingNodes = useMemo(() => {
    const order = Object.fromEntries(ACCOUNTING_CHAIN.map((c, idx) => [c.id, idx]));
    return learningTopics
      .filter((t) => ACCOUNTING_ID_SET.has(t.category) && matchesFilter(t))
      .sort((a, b) => (order[a.category] ?? 99) - (order[b.category] ?? 99));
  }, [learningTopics, statusFilter]);

  const techNodes = useMemo(() => {
    return learningTopics.filter((t) => !ACCOUNTING_ID_SET.has(t.category) && matchesFilter(t));
  }, [learningTopics, statusFilter]);

  // Chart 1: Connected Dual-Line Area Curve (Accuracy vs Memory across 6 Accounting Steps)
  const curveData = useMemo(
    () => ({
      labels: accountingChainData.map((s) => s.short),
      datasets: [
        {
          label: 'ความแม่นยำควิซ (%)',
          data: accountingChainData.map((s) => s.accPct),
          borderColor: '#e8be5a',
          backgroundColor: 'rgba(232, 190, 90, 0.16)',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#e8be5a',
          pointBorderColor: '#06060a',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
        {
          label: 'ความสดของความจำ (%)',
          data: accountingChainData.map((s) => s.memPct),
          borderColor: '#ff2e4c',
          backgroundColor: 'rgba(255, 46, 76, 0.14)',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#ff2e4c',
          pointBorderColor: '#06060a',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
      ],
    }),
    [accountingChainData]
  );

  const curveOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 240 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          cornerRadius: 10,
          backgroundColor: 'rgba(10, 9, 14, 0.96)',
          borderColor: 'rgba(232, 190, 90, 0.45)',
          borderWidth: 1,
          padding: 10,
          titleFont: { family: 'Chakra Petch', size: 12, weight: 'bold' },
          bodyFont: { family: 'JetBrains Mono', size: 11 },
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}%`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#e2e8f0', font: { family: 'Chakra Petch', size: 11 } },
        },
        y: {
          min: 0,
          max: 100,
          grid: { color: 'rgba(232, 190, 90, 0.09)' },
          ticks: {
            stepSize: 25,
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 10 },
            callback: (v) => `${v}%`,
          },
        },
      },
    }),
    []
  );

  // Chart 2: 5-Axis Grimoire Radar + Direct Skill Power Bars
  const skillPowerList = useMemo(() => {
    return SKILL_DOMAINS.map((d) => {
      const xp = skills[d.id] || 0;
      const lvl = calcSkillLevel(xp);
      const pct = Math.min(100, Math.max(12, Math.round((xp / 1000) * 100)));
      return {
        ...d,
        th: DOMAIN_THAI[d.id] || d.name,
        xp,
        level: lvl.level,
        pct,
      };
    });
  }, [skills]);

  const radarData = useMemo(
    () => ({
      labels: skillPowerList.map((d) => d.th),
      datasets: [
        {
          label: 'พลังสกิล',
          data: skillPowerList.map((d) => d.pct),
          backgroundColor: 'rgba(255, 46, 76, 0.22)',
          borderColor: '#ff2e4c',
          borderWidth: 2,
          pointBackgroundColor: '#e8be5a',
          pointBorderColor: '#06060a',
          pointRadius: 4,
        },
      ],
    }),
    [skillPowerList]
  );

  const radarOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 240 },
      plugins: {
        legend: { display: false },
        tooltip: {
          cornerRadius: 10,
          backgroundColor: 'rgba(10, 9, 14, 0.96)',
          borderColor: '#ff2e4c',
          borderWidth: 1,
          titleFont: { family: 'Chakra Petch', size: 12 },
          bodyFont: { family: 'JetBrains Mono', size: 11 },
        },
      },
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: { display: false, stepSize: 25 },
          grid: { color: 'rgba(232, 190, 90, 0.16)' },
          angleLines: { color: 'rgba(255, 46, 76, 0.18)' },
          pointLabels: { color: '#f1f5f9', font: { family: 'Chakra Petch', size: 11 } },
        },
      },
    }),
    []
  );

  // 90-Day Activity Heatmap (compact & crisp)
  const heatmapDays = useMemo(() => {
    const out = [];
    for (let i = 89; i >= 0; i -= 1) {
      const d = addDays(today, -i);
      const count = activityLog[d] || 0;
      const lv = count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count === 3 ? 3 : 4;
      out.push({ date: d, count, lv });
    }
    return out;
  }, [activityLog, today]);

  const activeDaysCount = useMemo(
    () => heatmapDays.filter((d) => d.count > 0).length,
    [heatmapDays]
  );

  const consistencyPct = Math.round((activeDaysCount / 90) * 100);
  const recent7Count = useMemo(
    () => heatmapDays.slice(-7).reduce((sum, d) => sum + d.count, 0),
    [heatmapDays]
  );

  const selectedTopic = useMemo(
    () => learningTopics.find((t) => t.id === selectedId) || null,
    [learningTopics, selectedId]
  );

  useEffect(() => {
    setConfirmDelete(false);
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId && !showAdd) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showAdd) setShowAdd(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, showAdd]);

  const handleCreateTopic = (e) => {
    e.preventDefault();
    const res = onAddTopic(newForm);
    if (!res.ok) {
      sfx.error();
      setAddErr('หัวข้อนี้อยู่นอกขอบเขตบัญชีขั้นต้น 6 หมวด');
      return;
    }
    sfx.correct();
    setNewForm({ title: '', category: 'adjusting_entries', status: 'DOING' });
    setAddErr('');
    setShowAdd(false);
  };

  const drawerVideoId = selectedTopic ? extractYouTubeId(selectedTopic.youtubeUrl) : null;
  const isSelectedAccounting = selectedTopic && ACCOUNTING_ID_SET.has(selectedTopic.category);

  // SVG coordinates for the 6-Node Connected Accounting Constellation Flowchart
  const nodePositions = [80, 240, 400, 560, 720, 880];

  const handleCardSpotlight = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== 1. BLACK CLOVER GRIMOIRE LESSON BANNER ==================== */}
      <section
        onMouseMove={handleCardSpotlight}
        className="relative overflow-hidden glass-card-gold arcane-corners holo-card cyber-spotlight p-4 sm:p-5"
      >
        <div className="holo-scanline" aria-hidden="true" />
        <img
          src="./images/bc-squad-crests.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none select-none"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(100deg, rgba(6,6,10,0.94) 0%, rgba(14,10,16,0.82) 55%, rgba(6,6,10,0.92) 100%)',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/35 text-xs font-semibold text-amber-200">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>แผนผังบทเรียน & พลังสกิล</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-xs text-slate-200 font-mono">
                <Award className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.7} />
                <span>จบแล้ว {summaryStats.doneCount}/{summaryStats.totalCount}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/15 text-xs text-slate-200 font-mono">
                <Brain className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.7} />
                <span>ความจำ {summaryStats.avgMem}%</span>
              </span>
              {summaryStats.dueCount > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#be123c] text-white text-xs font-bold font-mono">
                  <Flame className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>ทบทวนวันนี้ {summaryStats.dueCount}</span>
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
              เส้นทางบัญชีขั้นต้น 6 ขั้น & สายเทคของเฟรม
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenRecommendedSkills && (
              <HudButton variant="ghost" onClick={onOpenRecommendedSkills} className="px-3.5 py-2.5 text-xs min-h-[42px]">
                <Sparkles className="w-4 h-4 text-amber-300" strokeWidth={1.7} />
                <span>สกิลแนะนำ</span>
              </HudButton>
            )}
            <HudButton variant="solid" onClick={() => setShowAdd(true)} className="px-4 py-2.5 text-xs min-h-[42px]">
              <Plus className="w-4 h-4" strokeWidth={1.8} />
              <span>เพิ่มบทเรียน</span>
            </HudButton>
          </div>
        </div>
      </section>

      {/* ==================== 2. CONNECTED 6-STEP ACCOUNTING PATHWAY MAP (SVG + VISUAL NODES) ==================== */}
      <section className="hud-panel arcane-corners p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="relative w-2.5 h-2.5 rounded-full bg-[#e8be5a] text-[#e8be5a] arcane-beacon" />
            <h3 className="text-sm sm:text-base font-bold text-white">
              แผนผังเส้นทางบัญชีขั้นต้น (ต่อกัน 6 ขั้นตามลำดับจริง)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e8be5a]" />
              <span>แข็งแกร่ง</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff2e4c]" />
              <span>จุดอ่อน / ต้องทบทวน</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              <span>กำลังเรียน</span>
            </span>
            <span className="sm:hidden text-[11px] font-mono text-amber-300 font-semibold">
              เลื่อนซ้าย-ขวา →
            </span>
          </div>
        </div>

        {/* Connected SVG Skill-Tree Pathway Graph (Interactive — tap any node!) */}
        <div className="relative rounded-2xl bg-[#07060b]/90 arcane-grid-surface border border-amber-300/20 p-3 sm:p-4 overflow-x-auto">
          <svg
            viewBox="0 0 960 156"
            className="w-full min-w-[680px] h-auto block select-none"
            role="img"
            aria-label="แผนผังความเชื่อมโยงบทเรียนบัญชีขั้นต้น 6 ขั้น"
          >
            <defs>
              <filter id="bc-glow-gold" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="bc-glow-crimson" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Connecting Energy Beams between Step 01 -> 02 -> 03 -> 04 -> 05 -> 06 */}
            {accountingChainData.slice(0, -1).map((curr, idx) => {
              const next = accountingChainData[idx + 1];
              const x1 = nodePositions[idx] + 35;
              const x2 = nodePositions[idx + 1] - 35;
              const y = 62;
              const midX = (x1 + x2) / 2;

              const isAlertBeam = next.isWeak || next.isDue;
              const isGoldBeam = curr.status === 'DONE' && !isAlertBeam;
              const beamColor = isAlertBeam ? '#ff2e4c' : isGoldBeam ? '#e8be5a' : '#64748b';
              const orbColor = isAlertBeam ? '#fda4af' : '#fef08a';

              return (
                <g key={`beam-${curr.id}`}>
                  {/* Soft luminous outer energy aura */}
                  {(isAlertBeam || isGoldBeam) && (
                    <line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={beamColor}
                      strokeOpacity="0.24"
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                  )}
                  {/* Base conduit rail */}
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke={beamColor}
                    strokeOpacity={isAlertBeam || isGoldBeam ? '0.6' : '0.35'}
                    strokeWidth={isAlertBeam || isGoldBeam ? '2.5' : '2'}
                    strokeDasharray={curr.status === 'DONE' ? undefined : '6 5'}
                    strokeLinecap="round"
                  />
                  {/* Animated travelling energy pulse stream */}
                  {(isAlertBeam || isGoldBeam) && (
                    <>
                      <line
                        x1={x1}
                        y1={y}
                        x2={x2}
                        y2={y}
                        stroke={orbColor}
                        strokeOpacity="0.92"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="energy-flow-line"
                      />
                      <circle r="3.2" fill={orbColor} filter={isAlertBeam ? 'url(#bc-glow-crimson)' : 'url(#bc-glow-gold)'}>
                        <animateMotion
                          dur={`${1.9 + idx * 0.18}s`}
                          repeatCount="indefinite"
                          path={`M ${x1},${y} L ${x2},${y}`}
                        />
                      </circle>
                    </>
                  )}
                  {/* Directional chevron arrow at midpoint */}
                  <polygon
                    points={`${midX - 5},${y - 6} ${midX + 7},${y} ${midX - 5},${y + 6}`}
                    fill={beamColor}
                  />
                </g>
              );
            })}

            {/* 6 Interactive Circular Grimoire Nodes */}
            {accountingChainData.map((node, idx) => {
              const cx = nodePositions[idx];
              const cy = 62;
              const r = 27;
              const circ = 2 * Math.PI * r;
              const displayPct = node.accPct > 0 ? node.accPct : node.memPct;
              const dash = (displayPct / 100) * circ;
              const ringColor = node.isWeak ? '#ff2e4c' : node.status === 'DONE' ? '#e8be5a' : '#f59e0b';
              const isSelected = selectedTopic && selectedTopic.category === node.id;

              return (
                <g
                  key={node.id}
                  onClick={() => {
                    if (node.primary) {
                      sfx.click();
                      setSelectedId(node.primary.id);
                    }
                  }}
                  className="cursor-pointer group"
                >
                  {/* Outer rotating arcane dashed rune ring */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={33}
                    fill={isSelected ? 'rgba(232,190,90,0.16)' : 'rgba(12,10,16,0.92)'}
                    stroke={
                      isSelected
                        ? '#e8be5a'
                        : node.isWeak
                        ? 'rgba(255,46,76,0.62)'
                        : 'rgba(232,190,90,0.42)'
                    }
                    strokeWidth={isSelected ? '2' : '1.3'}
                    strokeDasharray="3 4"
                    className={node.isWeak || isSelected || node.status === 'DONE' ? 'rune-orbit' : undefined}
                  />

                  {/* Track ring */}
                  <circle cx={cx} cy={cy} r={r} fill="#0a0910" stroke="rgba(255,255,255,0.10)" strokeWidth="5" />

                  {/* Live mastery/memory arc */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${circ}`}
                    transform={`rotate(-90 ${cx} ${cy})`}
                    filter={node.isWeak ? 'url(#bc-glow-crimson)' : 'url(#bc-glow-gold)'}
                  />

                  {/* Step Number Top Pill */}
                  <rect
                    x={cx - 15}
                    y={cy - 44}
                    width="30"
                    height="15"
                    rx="7"
                    fill={node.isWeak ? '#be123c' : '#18141f'}
                    stroke={node.isWeak ? '#fb7185' : 'rgba(232,190,90,0.45)'}
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={cy - 33.5}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {node.step}
                  </text>

                  {/* Center % Value */}
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="14"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {displayPct}%
                  </text>

                  {/* Thai Title Below */}
                  <text
                    x={cx}
                    y={cy + 55}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="12.5"
                    fontFamily="Chakra Petch, sans-serif"
                    fontWeight="700"
                  >
                    {node.th}
                  </text>

                  {/* Status Micro-Metric Below Title */}
                  <text
                    x={cx}
                    y={cy + 73}
                    textAnchor="middle"
                    fill={node.isWeak ? '#fda4af' : node.isDue ? '#fcd34d' : '#cbd5e1'}
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {node.isWeak
                      ? `ผิด ${node.errorRate}%`
                      : node.isDue
                      ? 'ทบทวนวันนี้'
                      : `ความจำ ${node.memPct}%`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Filter Bar for Visual Node Cards */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'TODO', 'DOING', 'DONE'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  sfx.click();
                  setStatusFilter(st);
                }}
                className={`cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 min-h-[38px] ${
                  statusFilter === st
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-200 hover:text-white hover:border-amber-300/35'
                }`}
              >
                {STATUS_LABELS[st]}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-300 font-mono">
            แตะการ์ดเพื่อดูโน้ต / คลิป YouTube
          </span>
        </div>

        {/* Branch 1: Accounting Visual Node Cards (Connected numbered grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {accountingNodes.map((topic, idx) => {
            const chainMeta = ACCOUNTING_CHAIN.find((c) => c.id === topic.category);
            const Icon = chainMeta?.icon || BookOpen;
            const mem = calcMemoryHealth(topic, today);
            const due = isTopicDue(topic, today);
            const weak = weakMap[topic.category];
            const isWeak = !!(weak && weak.attempted >= 3 && weak.errorRate >= 30);
            const hasVideo = !!extractYouTubeId(topic.youtubeUrl);

            return (
              <div
                key={topic.id}
                style={{ '--stagger-idx': idx }}
                onMouseMove={handleCardSpotlight}
                onClick={() => {
                  sfx.click();
                  setSelectedId(topic.id);
                }}
                className={`stagger-card cyber-spotlight group relative rounded-2xl p-3.5 border cursor-pointer transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-3.5 ${
                  isWeak
                    ? 'bg-rose-950/25 border-rose-500/45 hover:border-rose-400'
                    : due
                    ? 'bg-amber-950/22 border-amber-400/40 hover:border-amber-300'
                    : 'bg-white/[0.03] border-white/10 hover:border-amber-300/50 hover:bg-white/[0.06]'
                }`}
              >
                <NodeRingGauge percent={mem} status={topic.status} isWeak={isWeak} size={58} />

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/10 text-[11px] font-mono text-amber-200 font-bold">
                      <Icon className="w-3 h-3" strokeWidth={1.7} />
                      <span>{chainMeta?.step || '00'} · {chainMeta?.short || topic.category}</span>
                    </span>
                    {isWeak && (
                      <span className="px-2 py-0.5 rounded-md bg-[#be123c] text-white text-[11px] font-bold font-mono">
                        ผิด {weak.errorRate}%
                      </span>
                    )}
                    {!isWeak && due && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-semibold">
                        ทบทวนวันนี้
                      </span>
                    )}
                    {hasVideo && (
                      <span
                        title="มีคลิปเรียน YouTube"
                        className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-rose-500/20 border border-rose-400/35 text-rose-200"
                      >
                        <Youtube className="w-3 h-3" strokeWidth={1.8} />
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-white line-clamp-2 leading-snug">{topic.title}</div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs text-slate-300 font-mono">
                      {topic.status === 'DONE'
                        ? topic.nextReviewDate
                          ? `รอบถัดไป ${formatShortDate(topic.nextReviewDate)}`
                          : 'เรียนแล้ว'
                        : STATUS_LABELS[topic.status]}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sfx.correct();
                        onReviewTopic(topic.id);
                      }}
                      className="px-2.5 py-1.5 rounded-lg hud-btn text-xs font-semibold inline-flex items-center gap-1 min-h-[34px]"
                      title="กดทบทวนแล้ว (+20 XP)"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>ทบทวน</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {accountingNodes.length === 0 && (
            <div className="col-span-full py-6 text-center text-xs text-slate-300 border border-dashed border-white/15 rounded-xl">
              ไม่มีบทเรียนบัญชีในตัวกรอง "{STATUS_LABELS[statusFilter]}"
            </div>
          )}
        </div>

        {/* Branch 2: Tech, Excel & AI Builder Skills */}
        {techNodes.length > 0 && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
              <h4 className="text-xs sm:text-sm font-bold text-slate-200">
                สายเสริม: Excel 365, Web & AI Builder ({techNodes.length})
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {techNodes.map((topic) => {
                const mem = calcMemoryHealth(topic, today);
                const due = isTopicDue(topic, today);
                const isExcel = topic.category === 'excel_data';
                const TechIcon = isExcel ? Table2 : Cpu;
                const hasVideo = !!extractYouTubeId(topic.youtubeUrl);

                return (
                  <div
                    key={topic.id}
                    onClick={() => {
                      sfx.click();
                      setSelectedId(topic.id);
                    }}
                    className="rounded-2xl p-3.5 border border-white/10 bg-white/[0.03] hover:border-amber-300/40 hover:bg-white/[0.06] cursor-pointer transition-all flex items-center gap-3.5"
                  >
                    <NodeRingGauge percent={mem} status={topic.status} isWeak={false} size={56} />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.07] border border-white/10 text-[11px] font-mono text-slate-200">
                          <TechIcon className="w-3 h-3 text-amber-300" strokeWidth={1.7} />
                          <span>{isExcel ? 'Excel & Data' : 'Web & AI'}</span>
                        </span>
                        {hasVideo && (
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-rose-500/20 border border-rose-400/35 text-rose-200">
                            <Youtube className="w-3 h-3" strokeWidth={1.8} />
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-white line-clamp-2 leading-snug">{topic.title}</div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-300 font-mono">
                          {due ? 'ถึงรอบทบทวน' : STATUS_LABELS[topic.status]}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            sfx.correct();
                            onReviewTopic(topic.id);
                          }}
                          className="px-2.5 py-1.5 rounded-lg hud-btn text-xs font-semibold inline-flex items-center gap-1 min-h-[34px]"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>ทบทวน</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* ==================== 3. VISUAL TELEMETRY CHARTS (EASY TO READ IN 3 SECONDS) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT (7 cols): Connected Mastery vs. Memory Dual-Curve Chart */}
        <section className="lg:col-span-7 hud-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                กราฟเชื่อมโยง: ความแม่นยำ vs ความจำ (6 บทบัญชี)
              </h3>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 rounded-full bg-[#e8be5a]" />
                  <span>ความแม่นยำควิซ (%)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-1 rounded-full bg-[#ff2e4c]" />
                  <span>ความจำคงเหลือ (%)</span>
                </span>
              </div>
            </div>

            {lowestStep && (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  if (onStartTopicQuiz) onStartTopicQuiz(lowestStep.id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors min-h-[36px]"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" strokeWidth={1.8} />
                <span>จุดต่ำสุด: {lowestStep.th} ({lowestStep.accPct}%)</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>

          <div className="h-56 sm:h-60 w-full">
            <Line data={curveData} options={curveOptions} />
          </div>
        </section>

        {/* RIGHT (5 cols): 5-Domain Grimoire Skill Radar + Direct Visual Power Bars */}
        <section className="lg:col-span-5 hud-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-white">พลังสกิล 5 ด้าน</h3>
            <span className="text-xs font-mono text-amber-300">SKILL RADAR</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6 h-48 w-full">
              <Radar data={radarData} options={radarOptions} />
            </div>

            <div className="sm:col-span-6 space-y-2.5">
              {skillPowerList.map((d) => (
                <div key={d.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium truncate">{d.th}</span>
                    <span className="font-mono text-amber-300 font-bold tabular-nums">
                      LV.{d.level} · {d.pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${d.pct}%`,
                        background:
                          d.pct >= 75
                            ? 'linear-gradient(90deg, #d97706, #e8be5a)'
                            : 'linear-gradient(90deg, #be123c, #ff2e4c)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ==================== 4. COMPACT PROPORTIONED 90-DAY ACTIVITY HEATMAP ==================== */}
      <section className="hud-panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" strokeWidth={1.8} />
            <h3 className="text-sm font-bold text-white">สถิติความสม่ำเสมอ 90 วันล่าสุด</h3>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300 font-mono text-[11px]">
            <span>น้อย</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <span key={l} className={`w-3 h-3 inline-block heat-${l}`} />
            ))}
            <span>มาก</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="overflow-x-auto pb-1">
            <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-fit">
              {heatmapDays.map((d) => (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.count} กิจกรรม`}
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 heat-${d.lv}`}
                />
              ))}
            </div>
          </div>

          {/* Right-side Balanced Visual Summary Tiles */}
          <div className="grid grid-cols-3 gap-2.5 lg:w-[380px] shrink-0">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <div className="font-mono text-lg font-bold text-amber-300 tabular-nums">{activeDaysCount}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">วันที่เข้าฝึก</div>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3 text-center">
              <div className="font-mono text-lg font-bold text-white tabular-nums">{consistencyPct}%</div>
              <div className="text-[11px] text-slate-300 mt-0.5">ความสม่ำเสมอ</div>
            </div>
            <div className="rounded-xl bg-rose-500/12 border border-rose-400/35 p-3 text-center">
              <div className="font-mono text-lg font-bold text-rose-300 tabular-nums">{recent7Count}</div>
              <div className="text-[11px] text-rose-200 mt-0.5">7 วันล่าสุด</div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 5. SLIDE-OVER TOPIC DRAWER (PORTAL z-[100] + STICKY FOOTER + SAFE DELETE) ==================== */}
      {selectedTopic &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex justify-end"
            onClick={() => setSelectedId(null)}
          >
            <div
              className="w-full max-w-lg h-full hud-drawer-in flex flex-col bg-[#0a0910]/98 border-l border-amber-300/30"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fixed Drawer Header */}
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
                    <span>LV.{calcSkillLevel(selectedTopic.xp || 0).level}</span>
                    <span>·</span>
                    <span>{selectedTopic.xp || 0} XP</span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1 leading-snug">{selectedTopic.title}</h3>
                </div>
                <button
                  type="button"
                  aria-label="ปิดหน้าต่างบทเรียน"
                  onClick={() => {
                    sfx.click();
                    setSelectedId(null);
                  }}
                  className="shrink-0 w-10 h-10 rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 hover:text-white hover:border-amber-300/50 flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                {/* Quick Jump to Topic Quiz (for accounting topics) */}
                {isSelectedAccounting && onStartTopicQuiz && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.lock();
                      const cat = selectedTopic.category;
                      setSelectedId(null);
                      onStartTopicQuiz(cat);
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-rose-500/15 border border-rose-400/40 hover:bg-rose-500/25 text-white text-xs font-bold flex items-center justify-between transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Target className="w-4 h-4 text-rose-300" strokeWidth={1.8} />
                      <span>ฝึกทำข้อสอบภาษาอังกฤษเฉพาะบทนี้</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-rose-300" strokeWidth={1.8} />
                  </button>
                )}

                {/* Status Switcher */}
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">สถานะการเรียน (Spaced Repetition)</div>
                  <div className="grid grid-cols-3 gap-2">
                    {['TODO', 'DOING', 'DONE'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          sfx.click();
                          onUpdateTopic(selectedTopic.id, { status: st });
                        }}
                        className={`py-2.5 rounded-xl text-xs font-semibold border min-h-[42px] ${
                          selectedTopic.status === st
                            ? 'hud-btn-solid'
                            : 'border-white/15 bg-black/40 text-slate-300 hover:text-white'
                        }`}
                      >
                        {STATUS_LABELS[st]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Auto-saved Personal Notes */}
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">โน้ตสรุป (บันทึกอัตโนมัติ)</div>
                  <textarea
                    rows={4}
                    value={selectedTopic.notes || ''}
                    onChange={(e) => onUpdateTopic(selectedTopic.id, { notes: e.target.value })}
                    placeholder="จดหลักการ Dr/Cr หรือคีย์เวิร์ดสำคัญ..."
                    className="w-full p-3 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none text-xs text-slate-100 leading-relaxed"
                  />
                </div>

                {/* Integrated YouTube Study Module */}
                <div className="space-y-3 pt-3 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-200 inline-flex items-center gap-1.5">
                      <Youtube className="w-4 h-4 text-rose-400" strokeWidth={1.8} />
                      <span>คลิปเรียน YouTube</span>
                    </span>
                    {selectedTopic.youtubeWatched && (
                      <span className="text-amber-300 font-mono text-[11px] font-bold">ดูจบแล้ว +30 XP</span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={selectedTopic.youtubeUrl || ''}
                    onChange={(e) =>
                      onUpdateTopic(selectedTopic.id, { youtubeUrl: e.target.value, youtubeWatched: false })
                    }
                    placeholder="วางลิงก์ youtube.com หรือ youtu.be..."
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none font-mono text-xs text-white"
                  />

                  {drawerVideoId && (
                    <div className="space-y-2.5">
                      <div className="aspect-video w-full rounded-xl border border-white/15 bg-black overflow-hidden">
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube.com/embed/${drawerVideoId}?rel=0`}
                          title={selectedTopic.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-slate-400">ID: {drawerVideoId}</span>
                        <HudButton
                          variant="solid"
                          disabled={selectedTopic.youtubeWatched}
                          onClick={() => {
                            sfx.correct();
                            onMarkVideoWatched(selectedTopic.id);
                          }}
                          className="px-3.5 py-2 text-xs min-h-[40px]"
                        >
                          <Play className="w-3.5 h-3.5" strokeWidth={1.8} />
                          <span>{selectedTopic.youtubeWatched ? 'ดูจบแล้ว' : 'ดูจบแล้ว +30 XP'}</span>
                        </HudButton>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Bottom Action Footer (never clips offscreen) */}
              <div className="shrink-0 px-5 py-3.5 border-t border-white/10 bg-[#08070d] flex items-center justify-between gap-2">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setConfirmDelete(true);
                    }}
                    className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 min-h-[42px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>ลบหัวข้อ</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.error();
                        onDeleteTopic(selectedTopic.id);
                        setSelectedId(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-[#be123c] text-white text-xs font-bold min-h-[42px]"
                    >
                      ยืนยันลบ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 text-xs min-h-[42px]"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}

                <HudButton
                  variant="solid"
                  onClick={() => {
                    sfx.correct();
                    onReviewTopic(selectedTopic.id);
                  }}
                  className="px-4 py-2.5 text-xs min-h-[42px]"
                >
                  <Check className="w-4 h-4" strokeWidth={1.8} />
                  <span>บันทึกทบทวน (+20 XP)</span>
                </HudButton>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ==================== 6. ADD TOPIC MODAL (PORTAL z-[100]) ==================== */}
      {showAdd &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowAdd(false)}
          >
            <form
              onSubmit={handleCreateTopic}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-card-gold hud-wipe p-5 space-y-3.5 text-xs"
            >
              <div className="flex justify-between items-center pb-2.5 border-b border-white/10">
                <span className="text-sm font-bold text-amber-200">เพิ่มหัวข้อเรียนใหม่</span>
                <button
                  type="button"
                  aria-label="ปิดหน้าต่าง"
                  onClick={() => setShowAdd(false)}
                  className="w-9 h-9 rounded-lg border border-white/15 bg-white/[0.04] text-slate-300 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={1.7} />
                </button>
              </div>
              <input
                required
                placeholder="ชื่อหัวข้อเรียน..."
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none text-white text-sm"
              />
              <select
                value={newForm.category}
                onChange={(e) => setNewForm({ ...newForm, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm"
              >
                {STACK_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#0a0910]">
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={newForm.status}
                onChange={(e) => setNewForm({ ...newForm, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm"
              >
                <option value="TODO" className="bg-[#0a0910]">ยังไม่เรียน</option>
                <option value="DOING" className="bg-[#0a0910]">กำลังเรียน</option>
                <option value="DONE" className="bg-[#0a0910]">เรียนแล้ว (เริ่มนับรอบทบทวน)</option>
              </select>
              {addErr && <div className="text-rose-400 font-semibold">{addErr}</div>}
              <div className="flex justify-end gap-2 pt-2">
                <HudButton variant="subtle" onClick={() => setShowAdd(false)} className="px-4 py-2 min-h-[40px]">
                  ยกเลิก
                </HudButton>
                <HudButton type="submit" variant="solid" className="px-4 py-2 min-h-[40px]">
                  บันทึกหัวข้อ
                </HudButton>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
