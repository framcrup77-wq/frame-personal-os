import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  RefreshCw,
  Link2,
  CheckCircle2,
  AlertTriangle,
  Settings2,
  TrendingUp,
  TrendingDown,
  Wallet,
  ShoppingBag,
  PieChart,
  BarChart3,
  Activity,
  Eye,
  Search,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  X,
} from 'lucide-react';
import { HudButton, SegmentedMeter } from './HudPrimitives';
import { toISODate, addDays } from '../utils/accounting';
import { sfx } from '../utils/sfx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend
);

const GAS_URL_STORAGE_KEY = 'frame_personal_os_gas_url';

const CHART_PALETTE = [
  '#ff2e4c', // Anti-Magic Crimson
  '#e8be5a', // Antique Gold
  '#f59e0b', // Amber Flame
  '#2ee59d', // Emerald Verified
  '#fb7185', // Rose Ember
  '#94a3b8', // Steel Silver
];

function formatBaht(n) {
  return Number(n || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCompactBaht(n) {
  const num = Number(n || 0);
  if (Math.abs(num) >= 1000) {
    return `฿${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`;
  }
  return `฿${Math.round(num).toLocaleString('th-TH')}`;
}

function shortDateLabel(dateStr) {
  const s = String(dateStr || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || '-';
  const [, m, d] = s.split('-');
  return `${Number(d)}/${Number(m)}`;
}

function handleSpotlightMove(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

/**
 * Realistic sample dataset shown ONLY when no GAS URL is connected yet,
 * so Frame can immediately preview the cashflow & category charts.
 */
function buildSampleFinanceData() {
  const today = toISODate();
  const txs = [
    { id: 's1', date: addDays(today, -6), time: '11:20', type: 'INCOME', amount: 1450, counterparty: 'ลูกค้าโอนค่าเสื้อ (IG)', scope: 'CLOTHING', category: 'ขายเสื้อผ้า', status: 'CONFIRMED', memo: 'เสื้อยืด Oversize 3 ตัว' },
    { id: 's2', date: addDays(today, -6), time: '13:05', type: 'EXPENSE', amount: 185, counterparty: 'ร้านอาหารหน้ามอ', scope: 'PERSONAL', category: 'ข้าว/ของกิน', status: 'CONFIRMED', memo: '' },
    { id: 's3', date: addDays(today, -5), time: '15:40', type: 'EXPENSE', amount: 2100, counterparty: 'โรงงานสกรีนเสื้อ', scope: 'CLOTHING', category: 'ต้นทุน/ซื้อเสื้อผ้า', status: 'CONFIRMED', memo: 'ล็อตผ้าใหม่' },
    { id: 's4', date: addDays(today, -4), time: '18:10', type: 'INCOME', amount: 2290, counterparty: 'ลูกค้า LINE OA', scope: 'CLOTHING', category: 'ขายเสื้อผ้า', status: 'CONFIRMED', memo: 'ส่ง Flash' },
    { id: 's5', date: addDays(today, -4), time: '19:30', type: 'EXPENSE', amount: 240, counterparty: 'Grab / เดินทาง', scope: 'PERSONAL', category: 'เดินทาง', status: 'CONFIRMED', memo: '' },
    { id: 's6', date: addDays(today, -3), time: '12:15', type: 'INCOME', amount: 3000, counterparty: 'โอนเงินรายเดือน', scope: 'PERSONAL', category: 'เงินโอน/รายรับอื่น', status: 'CONFIRMED', memo: '' },
    { id: 's7', date: addDays(today, -3), time: '16:50', type: 'EXPENSE', amount: 320, counterparty: 'คาเฟ่ติวหนังสือ', scope: 'PERSONAL', category: 'ข้าว/ของกิน', status: 'CONFIRMED', memo: '' },
    { id: 's8', date: addDays(today, -2), time: '14:25', type: 'INCOME', amount: 1890, counterparty: 'ลูกค้า Shopee / โอนตรง', scope: 'CLOTHING', category: 'ขายเสื้อผ้า', status: 'CONFIRMED', memo: 'เสื้อฮู้ด 2 ตัว' },
    { id: 's9', date: addDays(today, -2), time: '17:00', type: 'EXPENSE', amount: 460, counterparty: 'ค่าส่งพัสดุ & ถุงแพ็ก', scope: 'CLOTHING', category: 'ต้นทุน/ซื้อเสื้อผ้า', status: 'CONFIRMED', memo: '' },
    { id: 's10', date: addDays(today, -1), time: '20:10', type: 'INCOME', amount: 2650, counterparty: 'ลูกค้าประจำ', scope: 'CLOTHING', category: 'ขายเสื้อผ้า', status: 'CONFIRMED', memo: '' },
    { id: 's11', date: addDays(today, -1), time: '21:00', type: 'EXPENSE', amount: 290, counterparty: 'ของกินมื้อดึก', scope: 'PERSONAL', category: 'ข้าว/ของกิน', status: 'CONFIRMED', memo: '' },
    { id: 's12', date: today, time: '10:45', type: 'INCOME', amount: 1180, counterparty: 'ลูกค้าโอนสลิปใหม่', scope: 'CLOTHING', category: 'ขายเสื้อผ้า', status: 'PENDING', memo: '' },
  ];

  const summary = {
    PERSONAL: { income: 0, expense: 0, net: 0 },
    CLOTHING: { income: 0, expense: 0, net: 0 },
    pendingCount: 0,
  };
  txs.forEach((tx) => {
    if (tx.status === 'PENDING') summary.pendingCount += 1;
    const bucket = summary[tx.scope];
    if (!bucket) return;
    if (tx.type === 'INCOME') bucket.income += tx.amount;
    else bucket.expense += tx.amount;
    bucket.net = bucket.income - bucket.expense;
  });

  return { summary, transactions: txs };
}

function WalletCard({
  icon: Icon,
  badge,
  title,
  ratioLabel,
  data,
  active,
  onSelect,
  staggerIdx = 0,
}) {
  const income = Number(data?.income || 0);
  const expense = Number(data?.expense || 0);
  const net = income - expense;
  const totalFlow = income + expense;
  const incomeRatio = totalFlow > 0 ? Math.round((income / totalFlow) * 100) : 0;
  const marginPct = income > 0 ? Math.round((net / income) * 100) : 0;

  return (
    <button
      type="button"
      style={{ '--stagger-idx': staggerIdx }}
      onMouseMove={handleSpotlightMove}
      onClick={() => {
        sfx.lock();
        onSelect?.();
      }}
      className={`stagger-card cyber-spotlight arcane-corners cursor-pointer w-full text-left hud-panel p-4 sm:p-5 space-y-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
        active ? 'border-amber-300/70 bg-amber-950/15' : ''
      }`}
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              active
                ? 'bg-gradient-to-br from-[#be123c] to-[#d97706] border-amber-300/60 text-white'
                : 'bg-amber-400/12 border-amber-300/35 text-amber-200'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 truncate">{badge}</span>
              {active && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/45 font-mono text-[10px] text-amber-200 font-bold">
                  กำลังกรอง
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white truncate mt-0.5">{title}</h3>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] text-slate-400 whitespace-nowrap">คงเหลือสุทธิ</div>
          <div
            className={`font-mono text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap ${
              net >= 0 ? 'text-[#e8be5a]' : 'text-[#ff2e4c]'
            }`}
          >
            {net >= 0 ? '+' : '-'}฿{formatBaht(Math.abs(net))}
          </div>
        </div>
      </div>

      {/* Ratio Bar + Margin Pill */}
      <div className="relative z-10 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-slate-400">สัดส่วนรายรับต่อยอดหมุนเวียน</span>
          <span className={marginPct >= 0 ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
            {ratioLabel} {marginPct >= 0 ? '+' : ''}
            {marginPct}%
          </span>
        </div>
        <SegmentedMeter percent={incomeRatio} segments={18} tone={net >= 0 ? 'gold' : 'crimson'} />
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-0.5 font-mono text-xs">
        <div className="px-3 py-2.5 rounded-xl border border-amber-300/25 bg-black/40 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-0.5">
          <span className="font-sans text-slate-300 inline-flex items-center gap-1 whitespace-nowrap">
            <TrendingUp className="w-3.5 h-3.5 text-[#e8be5a] shrink-0" strokeWidth={1.8} />
            <span>รายรับ</span>
          </span>
          <span className="text-amber-200 font-bold tabular-nums whitespace-nowrap">+฿{formatBaht(income)}</span>
        </div>
        <div className="px-3 py-2.5 rounded-xl border border-rose-500/30 bg-rose-950/20 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-0.5">
          <span className="font-sans text-slate-300 inline-flex items-center gap-1 whitespace-nowrap">
            <TrendingDown className="w-3.5 h-3.5 text-[#ff2e4c] shrink-0" strokeWidth={1.8} />
            <span>รายจ่าย</span>
          </span>
          <span className="text-rose-300 font-bold tabular-nums whitespace-nowrap">-฿{formatBaht(expense)}</span>
        </div>
      </div>
    </button>
  );
}

export function FinanceTab({ animeTheme = 'solo' }) {
  const isSolo = animeTheme === 'solo';
  const [gasUrl, setGasUrl] = useState(() => {
    try {
      return localStorage.getItem(GAS_URL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [urlInput, setUrlInput] = useState(gasUrl);
  const [showConfig, setShowConfig] = useState(!gasUrl);
  const [showSample, setShowSample] = useState(!gasUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSync, setLastSync] = useState('');
  const [scopeFilter, setScopeFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [cashflowView, setCashflowView] = useState('bar'); // 'bar' | 'trend'
  const [breakdownType, setBreakdownType] = useState('EXPENSE');
  const [summary, setSummary] = useState({
    PERSONAL: { income: 0, expense: 0, net: 0 },
    CLOTHING: { income: 0, expense: 0, net: 0 },
    pendingCount: 0,
  });
  const [transactions, setTransactions] = useState([]);

  const sampleData = useMemo(() => buildSampleFinanceData(), []);

  const fetchLedger = useCallback(async (targetUrl) => {
    const cleanUrl = String(targetUrl || '').trim();
    if (!cleanUrl) return;
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(cleanUrl)) {
      setError('URL ต้องขึ้นต้นด้วย https://script.google.com/macros/s/... และลงท้ายด้วย /exec');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const sep = cleanUrl.includes('?') ? '&' : '?';
      const reqUrl = `${cleanUrl}${sep}scope=ALL&limit=120`;
      let json = null;

      try {
        const res = await fetch(reqUrl, {
          method: 'GET',
          mode: 'cors',
          credentials: 'omit',
          redirect: 'follow',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        json = await res.json();
      } catch (fetchErr) {
        // Fallback: JSONP for Safari / ITP cross-origin redirect quirks
        json = await new Promise((resolve, reject) => {
          const cbName = `__frameGasCb_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
          const script = document.createElement('script');
          const timer = setTimeout(() => {
            cleanup();
            reject(fetchErr);
          }, 10000);

          const cleanup = () => {
            clearTimeout(timer);
            delete window[cbName];
            if (script.parentNode) script.parentNode.removeChild(script);
          };

          window[cbName] = (data) => {
            cleanup();
            resolve(data);
          };

          script.onerror = () => {
            cleanup();
            reject(fetchErr);
          };
          script.src = `${reqUrl}&callback=${cbName}`;
          document.body.appendChild(script);
        });
      }

      if (!json || !json.ok) throw new Error((json && json.error) || 'API returned error');

      setSummary(
        json.summary || {
          PERSONAL: { income: 0, expense: 0, net: 0 },
          CLOTHING: { income: 0, expense: 0, net: 0 },
          pendingCount: 0,
        }
      );
      setTransactions(Array.isArray(json.transactions) ? json.transactions : []);
      setShowSample(false);
      setLastSync(
        new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setShowConfig(false);
    } catch (err) {
      setError(`เชื่อมต่อไม่สำเร็จ: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (gasUrl) {
      fetchLedger(gasUrl);
    }
  }, [gasUrl, fetchLedger]);

  const handleSaveUrl = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    try {
      localStorage.setItem(GAS_URL_STORAGE_KEY, trimmed);
    } catch {
      // ignore
    }
    sfx.lock();
    setGasUrl(trimmed);
    fetchLedger(trimmed);
  };

  // Use real synced data whenever connected; optional sample preview only when unconnected
  const isUsingSample = !gasUrl && showSample;
  const activeSummary = isUsingSample ? sampleData.summary : summary;
  const activeTransactions = isUsingSample ? sampleData.transactions : transactions;

  // Combined KPI Telemetry across both wallets
  const combinedKPI = useMemo(() => {
    const pInc = Number(activeSummary.PERSONAL?.income || 0);
    const pExp = Number(activeSummary.PERSONAL?.expense || 0);
    const cInc = Number(activeSummary.CLOTHING?.income || 0);
    const cExp = Number(activeSummary.CLOTHING?.expense || 0);
    const totalIncome = pInc + cInc;
    const totalExpense = pExp + cExp;
    const totalNet = totalIncome - totalExpense;
    const saveRate = totalIncome > 0 ? Math.round((totalNet / totalIncome) * 100) : 0;
    return {
      totalIncome,
      totalExpense,
      totalNet,
      saveRate,
      pendingCount: Number(activeSummary.pendingCount || 0),
    };
  }, [activeSummary]);

  // Scope-filtered transactions (drives charts)
  const scopeFilteredTx = useMemo(() => {
    return activeTransactions.filter((tx) => {
      if (scopeFilter === 'ALL') return true;
      if (scopeFilter === 'PENDING') return String(tx.status || '').toUpperCase() === 'PENDING';
      return String(tx.scope || '').toUpperCase() === scopeFilter;
    });
  }, [activeTransactions, scopeFilter]);

  // Full-filtered transactions (drives ledger table + search + type)
  const filteredTx = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopeFilteredTx.filter((tx) => {
      if (typeFilter !== 'ALL' && String(tx.type || '').toUpperCase() !== typeFilter) return false;
      if (!q) return true;
      const hay = `${tx.counterparty || ''} ${tx.category || ''} ${tx.memo || ''} ${tx.date || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [scopeFilteredTx, typeFilter, searchQuery]);

  // Chart 1: Daily Cashflow Series (Bar + Cumulative Net Line)
  const cashflowSeries = useMemo(() => {
    const byDate = {};
    scopeFilteredTx.forEach((tx) => {
      const d = String(tx.date || '').slice(0, 10) || 'ไม่ระบุ';
      if (!byDate[d]) byDate[d] = { income: 0, expense: 0 };
      const amt = Number(tx.amount || 0);
      if (String(tx.type || '').toUpperCase() === 'INCOME') byDate[d].income += amt;
      else byDate[d].expense += amt;
    });

    const sortedDates = Object.keys(byDate).sort().slice(-10);
    const incomes = sortedDates.map((d) => byDate[d].income);
    const expenses = sortedDates.map((d) => byDate[d].expense);
    let running = 0;
    const cumulative = sortedDates.map((d) => {
      running += byDate[d].income - byDate[d].expense;
      return running;
    });

    const totalIncome = incomes.reduce((a, b) => a + b, 0);
    const totalExpense = expenses.reduce((a, b) => a + b, 0);

    return {
      labels: sortedDates.map(shortDateLabel),
      incomes,
      expenses,
      cumulative,
      netFlow: totalIncome - totalExpense,
    };
  }, [scopeFilteredTx]);

  const barData = useMemo(
    () => ({
      labels: cashflowSeries.labels,
      datasets: [
        {
          label: 'รายรับ (฿)',
          data: cashflowSeries.incomes,
          backgroundColor: 'rgba(232, 190, 90, 0.86)',
          borderColor: '#fef08a',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 26,
        },
        {
          label: 'รายจ่าย (฿)',
          data: cashflowSeries.expenses,
          backgroundColor: 'rgba(255, 46, 76, 0.86)',
          borderColor: '#fb7185',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 26,
        },
      ],
    }),
    [cashflowSeries]
  );

  const trendData = useMemo(
    () => ({
      labels: cashflowSeries.labels,
      datasets: [
        {
          label: 'ยอดสุทธิสะสม (฿)',
          data: cashflowSeries.cumulative,
          borderColor: '#e8be5a',
          backgroundColor: 'rgba(232, 190, 90, 0.16)',
          borderWidth: 2.5,
          pointBackgroundColor: cashflowSeries.cumulative.map((v) => (v >= 0 ? '#e8be5a' : '#ff2e4c')),
          pointBorderColor: '#06060a',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.34,
        },
      ],
    }),
    [cashflowSeries]
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 280 },
      plugins: {
        legend: { display: false },
        tooltip: {
          cornerRadius: 10,
          backgroundColor: 'rgba(10, 9, 14, 0.96)',
          borderColor: 'rgba(232, 190, 90, 0.5)',
          borderWidth: 1,
          padding: 10,
          titleFont: { family: 'Chakra Petch', size: 12, weight: 'bold' },
          bodyFont: { family: 'JetBrains Mono', size: 11 },
          callbacks: {
            label: (ctx) => ` ${ctx.dataset.label}: ฿${formatBaht(ctx.parsed.y)}`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#e2e8f0', font: { family: 'JetBrains Mono', size: 11 } },
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.06)' },
          ticks: {
            color: '#94a3b8',
            font: { family: 'JetBrains Mono', size: 10 },
            callback: (v) => formatCompactBaht(v),
          },
        },
      },
    }),
    []
  );

  // Chart 2: Category Breakdown Doughnut Chart
  const categoryBreakdown = useMemo(() => {
    const map = {};
    let total = 0;
    scopeFilteredTx.forEach((tx) => {
      const txType = String(tx.type || '').toUpperCase();
      if (txType !== breakdownType) return;
      const cat = String(tx.category || 'อื่นๆ').trim() || 'อื่นๆ';
      const amt = Number(tx.amount || 0);
      map[cat] = (map[cat] || 0) + amt;
      total += amt;
    });

    const items = Object.entries(map)
      .map(([name, amount]) => ({
        name,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 6);

    return { items, total };
  }, [scopeFilteredTx, breakdownType]);

  const doughnutData = useMemo(
    () => ({
      labels: categoryBreakdown.items.map((i) => i.name),
      datasets: [
        {
          data: categoryBreakdown.items.map((i) => i.amount),
          backgroundColor: categoryBreakdown.items.map((_, idx) => CHART_PALETTE[idx % CHART_PALETTE.length]),
          borderColor: '#0a0910',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    }),
    [categoryBreakdown]
  );

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      animation: { duration: 280 },
      plugins: {
        legend: { display: false },
        tooltip: {
          cornerRadius: 10,
          backgroundColor: 'rgba(10, 9, 14, 0.96)',
          borderColor: 'rgba(255, 46, 76, 0.45)',
          borderWidth: 1,
          padding: 10,
          titleFont: { family: 'Chakra Petch', size: 12 },
          bodyFont: { family: 'JetBrains Mono', size: 11 },
          callbacks: {
            label: (ctx) => ` ฿${formatBaht(ctx.parsed)}`,
          },
        },
      },
    }),
    []
  );

  // Export filtered ledger to UTF-8 BOM CSV (Excel 365 Thai-safe)
  const handleExportCSV = () => {
    if (filteredTx.length === 0) return;
    sfx.correct();
    const header = ['Date', 'Time', 'Type', 'Scope', 'Category', 'Counterparty', 'Amount', 'Status', 'Memo'];
    const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredTx.map((tx) =>
      [
        String(tx.date || '').slice(0, 10),
        String(tx.time || '').slice(0, 5),
        tx.type || '',
        tx.scope || '',
        tx.category || '',
        tx.counterparty || '',
        Number(tx.amount || 0).toFixed(2),
        tx.status || '',
        tx.memo || '',
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = '\uFEFF' + [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frame-finance-${toISODate()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== 1. ARCANE-HUD FINANCE COMMAND DECK ==================== */}
      <section
        onMouseMove={handleSpotlightMove}
        className="glass-card-gold arcane-corners arcane-grid-surface holo-card cyber-spotlight p-4 sm:p-5 space-y-4"
      >
        <div className="holo-scanline" aria-hidden="true" />

        {/* Top Telemetry & Sync Controls */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 font-mono text-[11px] font-bold tracking-[0.16em] uppercase ${
                isSolo ? 'text-sky-200' : 'text-amber-200'
              }`}
            >
              <span
                className={`relative w-2 h-2 rounded-full arcane-beacon ${
                  gasUrl && !error
                    ? 'bg-emerald-400 text-emerald-400'
                    : isSolo
                      ? 'bg-[#38bdf8] text-[#38bdf8]'
                      : 'bg-[#ff2e4c] text-[#ff2e4c]'
                }`}
              />
              <Sparkles
                className={`w-3.5 h-3.5 ${isSolo ? 'text-sky-300' : 'text-[#e8be5a]'}`}
                strokeWidth={1.8}
              />
              <span>{isSolo ? '[SYSTEM] // FINANCE OS' : 'GRIMOIRE // FINANCE OS'}</span>
            </span>

            {isUsingSample ? (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/40 font-mono text-[10px] font-bold text-amber-200">
                โหมดตัวอย่างกราฟ
              </span>
            ) : gasUrl && !error ? (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-mono text-[10px] font-bold text-emerald-300">
                LINE OA SYNCED {lastSync ? `· ${lastSync}` : ''}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!gasUrl && (
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setShowSample((v) => !v);
                }}
                className="cursor-pointer min-h-[38px] px-3 py-1.5 rounded-xl border border-amber-300/40 bg-amber-400/12 hover:bg-amber-400/20 text-amber-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-95"
              >
                <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>{showSample ? 'ซ่อนตัวอย่าง' : 'ดูตัวอย่างกราฟ'}</span>
              </button>
            )}
            <HudButton
              variant="subtle"
              onClick={() => setShowConfig((v) => !v)}
              className="px-3 py-1.5 text-xs min-h-[38px]"
            >
              <Settings2 className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>ตั้งค่าลิงก์</span>
            </HudButton>
            <HudButton
              variant="solid"
              disabled={!gasUrl || loading}
              onClick={() => fetchLedger(gasUrl)}
              className="px-3.5 py-1.5 text-xs min-h-[38px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.7} />
              <span>{loading ? 'กำลังโหลด...' : 'อัปเดตสลิป'}</span>
            </HudButton>
          </div>
        </div>

        {/* Combined Net Worth + 3 Tactical KPI Metrics */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
          <div className="lg:col-span-5 space-y-1">
            <div className="text-xs text-slate-300 flex items-center gap-2">
              <span>ยอดคงเหลือสุทธิรวม (ส่วนตัว + ร้านเสื้อผ้า)</span>
            </div>
            <div
              className={`font-mono text-3xl sm:text-4xl font-bold tracking-tight tabular-nums ${
                combinedKPI.totalNet >= 0 ? 'text-white' : 'text-[#ff2e4c]'
              }`}
            >
              {combinedKPI.totalNet >= 0 ? '+' : '-'}฿{formatBaht(Math.abs(combinedKPI.totalNet))}
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-mono">
              <span
                className={`px-2 py-0.5 rounded-full border font-bold ${
                  combinedKPI.saveRate >= 0
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                }`}
              >
                คงเหลือ {combinedKPI.saveRate >= 0 ? '+' : ''}
                {combinedKPI.saveRate}% ของรายรับ
              </span>
              {combinedKPI.pendingCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setScopeFilter('PENDING');
                  }}
                  className="cursor-pointer px-2 py-0.5 rounded-full bg-[#be123c] text-white font-bold hover:brightness-110 transition-all"
                >
                  รอจัดหมวด {combinedKPI.pendingCount} สลิป →
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 font-mono">
            <div className="p-3 rounded-2xl border border-amber-300/25 bg-black/45">
              <div className="font-sans text-[11px] text-slate-400 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-[#e8be5a]" strokeWidth={2} />
                <span>รายรับรวม</span>
              </div>
              <div className="text-base sm:text-lg font-bold text-[#e8be5a] tabular-nums mt-1 truncate">
                +฿{formatBaht(combinedKPI.totalIncome)}
              </div>
            </div>

            <div className="p-3 rounded-2xl border border-rose-500/30 bg-rose-950/20">
              <div className="font-sans text-[11px] text-rose-200/80 flex items-center gap-1">
                <ArrowDownLeft className="w-3.5 h-3.5 text-[#ff2e4c]" strokeWidth={2} />
                <span>รายจ่ายรวม</span>
              </div>
              <div className="text-base sm:text-lg font-bold text-[#ff2e4c] tabular-nums mt-1 truncate">
                -฿{formatBaht(combinedKPI.totalExpense)}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl border border-white/12 bg-black/45">
              <div className="font-sans text-[11px] text-slate-400">จำนวนรายการทั้งหมด</div>
              <div className="text-base sm:text-lg font-bold text-white tabular-nums mt-1">
                {activeTransactions.length}{' '}
                <span className="font-sans text-xs font-normal text-slate-400">สลิป</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Mode Notice Banner (only when not connected) */}
      {isUsingSample && (
        <div className="px-4 py-2.5 rounded-2xl border border-amber-300/35 bg-amber-400/10 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
          <span>
            กำลังแสดง <strong>ข้อมูลตัวอย่าง</strong> — วางลิงก์ Google Apps Script ด้านล่างเพื่อดึงสลิปจริงจาก LINE OA อัตโนมัติ
          </span>
        </div>
      )}

      {/* GAS Web App URL Connection Bar */}
      {showConfig && (
        <section className="hud-panel arcane-corners p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-200">เชื่อมต่อ Google Sheets (Apps Script)</span>
            <span className="font-mono text-[11px] text-slate-400">บันทึกอัตโนมัติ · ใช้ร่วมกับคลังข้อมูล</span>
          </div>
          <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus-within:border-amber-300/60">
              <Link2 className="w-4 h-4 text-[#e8be5a] shrink-0" strokeWidth={1.7} />
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="วางลิงก์ Web App จาก Apps Script (https://script.google.com/macros/s/.../exec)"
                className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
              />
            </div>
            <HudButton type="submit" variant="solid" className="px-4 py-2.5 shrink-0 text-xs min-h-[42px]">
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.7} />
              <span>เชื่อมต่อ & โหลดข้อมูล</span>
            </HudButton>
          </form>
        </section>
      )}

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-2xl border border-rose-500/50 bg-rose-500/12 font-mono text-xs text-rose-200 flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" strokeWidth={1.8} />
          <span>{error}</span>
        </div>
      )}

      {/* ==================== 2. TWO CLICKABLE WALLETS: PERSONAL VS CLOTHING ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WalletCard
          staggerIdx={0}
          icon={Wallet}
          badge="กระเป๋าที่ 1 · ส่วนตัว"
          title="การเงินส่วนตัว (PERSONAL)"
          ratioLabel="อัตราเก็บออม"
          data={activeSummary.PERSONAL}
          active={scopeFilter === 'PERSONAL'}
          onSelect={() => setScopeFilter((prev) => (prev === 'PERSONAL' ? 'ALL' : 'PERSONAL'))}
        />
        <WalletCard
          staggerIdx={1}
          icon={ShoppingBag}
          badge="กระเป๋าที่ 2 · ร้านค้า"
          title="ร้านขายเสื้อผ้า (CLOTHING)"
          ratioLabel="อัตรากำไรสุทธิ"
          data={activeSummary.CLOTHING}
          active={scopeFilter === 'CLOTHING'}
          onSelect={() => setScopeFilter((prev) => (prev === 'CLOTHING' ? 'ALL' : 'CLOTHING'))}
        />
      </div>

      {/* ==================== 3. FINANCE VISUAL CHARTS (CASHFLOW BAR/TREND + CATEGORY DOUGHNUT) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT (7 cols): Daily Cashflow Bar / Cumulative Trend Switcher */}
        <section className="lg:col-span-7 hud-panel arcane-corners p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white inline-flex items-center gap-2">
                {cashflowView === 'bar' ? (
                  <BarChart3 className="w-4 h-4 text-[#e8be5a]" strokeWidth={1.8} />
                ) : (
                  <Activity className="w-4 h-4 text-[#e8be5a]" strokeWidth={1.8} />
                )}
                <span>
                  {cashflowView === 'bar'
                    ? 'กราฟกระแสเงินสดรายวัน (รับ vs จ่าย)'
                    : 'กราฟเส้นกระแสเงินสุทธิสะสม'}
                </span>
              </h3>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-300">
                {cashflowView === 'bar' ? (
                  <>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#e8be5a]" />
                      <span>รายรับ</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-[#ff2e4c]" />
                      <span>รายจ่าย</span>
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e8be5a]" />
                    <span>แนวโน้มยอดคงเหลือสะสมรายวัน</span>
                  </span>
                )}
                <span
                  className={`font-mono font-bold tabular-nums ${
                    cashflowSeries.netFlow >= 0 ? 'text-amber-200' : 'text-rose-300'
                  }`}
                >
                  (สุทธิ {cashflowSeries.netFlow >= 0 ? '+' : ''}฿{formatBaht(cashflowSeries.netFlow)})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setCashflowView('bar');
                }}
                className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  cashflowView === 'bar'
                    ? 'bg-gradient-to-r from-[#be123c] to-[#d97706] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                แท่งรับ-จ่าย
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setCashflowView('trend');
                }}
                className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  cashflowView === 'trend'
                    ? 'bg-gradient-to-r from-[#be123c] to-[#d97706] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                เส้นสะสม
              </button>
            </div>
          </div>

          <div className="h-56 sm:h-60 w-full">
            {cashflowSeries.labels.length > 0 ? (
              cashflowView === 'bar' ? (
                <Bar data={barData} options={chartOptions} />
              ) : (
                <Line data={trendData} options={chartOptions} />
              )
            ) : (
              <div className="h-full rounded-xl border border-dashed border-white/12 flex items-center justify-center text-xs text-slate-400">
                ยังไม่มีรายการสำหรับแสดงกราฟในช่วงนี้
              </div>
            )}
          </div>
        </section>

        {/* RIGHT (5 cols): Category Breakdown Doughnut + Visual Ratio Bars */}
        <section className="lg:col-span-5 hud-panel arcane-corners p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-white inline-flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#ff2e4c]" strokeWidth={1.8} />
              <span>สัดส่วนตามหมวด</span>
            </h3>

            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setBreakdownType('EXPENSE');
                }}
                className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  breakdownType === 'EXPENSE'
                    ? 'bg-[#be123c] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                รายจ่าย
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setBreakdownType('INCOME');
                }}
                className={`cursor-pointer px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  breakdownType === 'INCOME'
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-300/40'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                รายรับ
              </button>
            </div>
          </div>

          {categoryBreakdown.items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 relative h-44 flex items-center justify-center">
                <Doughnut data={doughnutData} options={doughnutOptions} />
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                  <span className="text-[11px] text-slate-400">
                    {breakdownType === 'EXPENSE' ? 'จ่ายรวม' : 'รับรวม'}
                  </span>
                  <span className="font-mono text-sm font-bold text-white tabular-nums">
                    {formatCompactBaht(categoryBreakdown.total)}
                  </span>
                </div>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                {categoryBreakdown.items.map((item, idx) => {
                  const color = CHART_PALETTE[idx % CHART_PALETTE.length];
                  return (
                    <div key={item.name} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: color }} />
                          <span className="text-slate-200 font-medium truncate">{item.name}</span>
                        </div>
                        <div className="font-mono text-right shrink-0 tabular-nums">
                          <span className="text-white font-bold">
                            ฿{Math.round(item.amount).toLocaleString('th-TH')}
                          </span>
                          <span className="text-slate-400 ml-1">({item.percent}%)</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${Math.max(4, item.percent)}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-44 rounded-xl border border-dashed border-white/12 flex items-center justify-center text-xs text-slate-400">
              ไม่มีรายการ{breakdownType === 'EXPENSE' ? 'รายจ่าย' : 'รายรับ'}ในตัวกรองนี้
            </div>
          )}
        </section>
      </div>

      {/* ==================== 4. SMART SEARCH, FILTERS & TRANSACTION LEDGER ==================== */}
      <section className="hud-panel arcane-corners p-4 sm:p-5 space-y-3.5">
        {/* Search + Export CSV Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/12 focus-within:border-amber-300/55">
            <Search className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาชื่อผู้โอน, หมวดหมู่, หรือโน้ตในสลิป..."
              className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างคำค้นหา"
                className="cursor-pointer text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" strokeWidth={1.8} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'ALL', label: 'ทุกประเภท' },
              { id: 'INCOME', label: 'รายรับ' },
              { id: 'EXPENSE', label: 'รายจ่าย' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setTypeFilter(t.id);
                }}
                className={`cursor-pointer px-3 py-2 rounded-xl text-xs font-semibold border transition-all min-h-[40px] ${
                  typeFilter === t.id
                    ? 'bg-amber-400/20 border-amber-300/55 text-amber-100'
                    : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}

            <button
              type="button"
              disabled={filteredTx.length === 0}
              onClick={handleExportCSV}
              title="ส่งออกไฟล์ CSV เปิดใน Excel 365"
              className="cursor-pointer disabled:opacity-40 px-3 py-2 rounded-xl border border-white/15 bg-white/[0.05] hover:border-amber-300/50 text-slate-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#e8be5a]" strokeWidth={1.8} />
              <span className="hidden sm:inline">CSV</span>
            </button>
          </div>
        </div>

        {/* Scope Chips + Count */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'ทั้งหมด' },
              { id: 'PERSONAL', label: 'ส่วนตัว' },
              { id: 'CLOTHING', label: 'ขายเสื้อผ้า' },
              { id: 'PENDING', label: `รอจัดหมวด (${activeSummary.pendingCount || 0})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setScopeFilter(f.id);
                }}
                className={`cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 min-h-[38px] ${
                  scopeFilter === f.id
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-200 hover:text-white hover:border-amber-300/35'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-slate-300">
            แสดง <strong className="text-white">{filteredTx.length}</strong> รายการ
          </span>
        </div>

        {filteredTx.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 rounded-xl border border-dashed border-white/12 bg-black/25">
            {searchQuery || typeFilter !== 'ALL'
              ? 'ไม่พบรายการที่ตรงกับคำค้นหาหรือตัวกรอง'
              : gasUrl
              ? 'ยังไม่มีรายการโอน — ส่งรูปสลิปใน LINE OA แล้วกดอัปเดตสลิป'
              : 'วางลิงก์ Apps Script (.../exec) ด้านบนเพื่อเชื่อมต่อ Google Sheets'}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] rounded-2xl overflow-hidden border border-white/10">
            {filteredTx.map((tx, idx) => {
              const isIncome = String(tx.type || '').toUpperCase() === 'INCOME';
              const isPending = String(tx.status || '').toUpperCase() === 'PENDING';
              const scope = String(tx.scope || 'UNASSIGNED').toUpperCase();

              return (
                <div
                  key={tx.id || idx}
                  style={{ '--stagger-idx': Math.min(idx, 10) }}
                  className="stagger-card px-3.5 py-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-black/30 hover:bg-white/[0.05] transition-colors"
                >
                  {/* Direction Icon + Counterparty (Primary scan row on mobile) */}
                  <div className="md:col-span-5 flex items-center justify-between md:justify-start gap-3 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-amber-400/12 border-amber-300/35 text-[#e8be5a]'
                            : 'bg-rose-500/12 border-rose-500/35 text-[#ff2e4c]'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                        ) : (
                          <ArrowDownLeft className="w-4 h-4" strokeWidth={2} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-semibold text-white truncate">
                          {tx.counterparty || 'ไม่ระบุ'}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate font-mono">
                          {String(tx.date || '-').slice(0, 10)} {String(tx.time || '').slice(0, 5)}
                          {tx.memo ? ` · ${tx.memo}` : ''}
                        </div>
                      </div>
                    </div>

                    {/* Amount visible inline on mobile right */}
                    <div
                      className={`md:hidden text-right font-mono text-sm font-bold tabular-nums shrink-0 ${
                        isIncome ? 'text-[#e8be5a]' : 'text-[#ff2e4c]'
                      }`}
                    >
                      {isIncome ? '+' : '-'}฿{formatBaht(tx.amount)}
                    </div>
                  </div>

                  {/* Scope + Category */}
                  <div className="md:col-span-4 flex flex-wrap items-center gap-1.5 min-w-0 text-xs pl-10 md:pl-0">
                    <span
                      className={`px-2 py-0.5 rounded-md border shrink-0 font-mono text-[11px] font-semibold ${
                        scope === 'CLOTHING'
                          ? 'border-amber-300/40 bg-amber-400/10 text-amber-200'
                          : scope === 'PERSONAL'
                          ? 'border-white/20 bg-white/[0.06] text-slate-200'
                          : 'border-zinc-600 text-zinc-400'
                      }`}
                    >
                      {scope === 'CLOTHING' ? 'ร้านเสื้อผ้า' : scope === 'PERSONAL' ? 'ส่วนตัว' : scope}
                    </span>
                    <span className="text-slate-300 truncate">{tx.category || '-'}</span>
                  </div>

                  {/* Status Pill */}
                  <div className="md:col-span-1 text-xs pl-10 md:pl-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                        isPending
                          ? 'bg-[#be123c] text-white'
                          : 'bg-emerald-500/15 border border-emerald-400/30 text-emerald-300'
                      }`}
                    >
                      {isPending ? 'รอจัดหมวด' : 'ยืนยัน'}
                    </span>
                  </div>

                  {/* Desktop Amount */}
                  <div
                    className={`hidden md:block md:col-span-2 text-right font-mono text-sm font-bold tabular-nums ${
                      isIncome ? 'text-[#e8be5a]' : 'text-[#ff2e4c]'
                    }`}
                  >
                    {isIncome ? '+' : '-'}฿{formatBaht(tx.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
