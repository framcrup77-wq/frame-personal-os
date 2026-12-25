import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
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
  Eye,
} from 'lucide-react';
import { HudButton, SegmentedMeter } from './HudPrimitives';
import { toISODate, addDays } from '../utils/accounting';
import { sfx } from '../utils/sfx';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const GAS_URL_STORAGE_KEY = 'frame_personal_os_gas_url';

const CHART_PALETTE = [
  '#ff2e4c', // Anti-Magic Crimson
  '#e8be5a', // Antique Gold
  '#f59e0b', // Amber Flame
  '#94a3b8', // Steel Silver
  '#fb7185', // Rose Ember
  '#b45309', // Burnished Bronze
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

function WalletCard({ icon: Icon, badge, title, data }) {
  const income = Number(data?.income || 0);
  const expense = Number(data?.expense || 0);
  const net = income - expense;
  const totalFlow = income + expense;
  const incomeRatio = totalFlow > 0 ? Math.round((income / totalFlow) * 100) : 0;

  return (
    <section className="hud-panel p-4 sm:p-5 space-y-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400/12 border border-amber-300/35 flex items-center justify-center text-amber-200 shrink-0">
            <Icon className="w-5 h-5" strokeWidth={1.7} />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-mono text-slate-400 truncate">{badge}</div>
            <h3 className="text-sm font-bold text-white truncate">{title}</h3>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[11px] text-slate-400 whitespace-nowrap">คงเหลือสุทธิ</div>
          <div
            className={`font-mono text-base sm:text-xl font-bold tabular-nums whitespace-nowrap ${
              net >= 0 ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {net >= 0 ? '+' : '-'}฿{formatBaht(Math.abs(net))}
          </div>
        </div>
      </div>

      <SegmentedMeter
        percent={incomeRatio}
        segments={16}
        tone={net >= 0 ? 'gold' : 'crimson'}
      />

      <div className="grid grid-cols-2 gap-2.5 pt-0.5 font-mono text-xs">
        <div className="px-3 py-2 rounded-xl border border-amber-300/20 bg-amber-400/[0.06] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-0.5">
          <span className="font-sans text-slate-300 inline-flex items-center gap-1 whitespace-nowrap">
            <TrendingUp className="w-3.5 h-3.5 text-amber-300 shrink-0" strokeWidth={1.8} />
            <span>รายรับ</span>
          </span>
          <span className="text-amber-200 font-bold tabular-nums whitespace-nowrap">+฿{formatBaht(income)}</span>
        </div>
        <div className="px-3 py-2 rounded-xl border border-rose-500/25 bg-rose-500/[0.07] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-0.5">
          <span className="font-sans text-slate-300 inline-flex items-center gap-1 whitespace-nowrap">
            <TrendingDown className="w-3.5 h-3.5 text-rose-400 shrink-0" strokeWidth={1.8} />
            <span>รายจ่าย</span>
          </span>
          <span className="text-rose-300 font-bold tabular-nums whitespace-nowrap">-฿{formatBaht(expense)}</span>
        </div>
      </div>
    </section>
  );
}

export function FinanceTab() {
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

  const filteredTx = useMemo(() => {
    return activeTransactions.filter((tx) => {
      if (scopeFilter === 'ALL') return true;
      if (scopeFilter === 'PENDING') return String(tx.status || '').toUpperCase() === 'PENDING';
      return String(tx.scope || '').toUpperCase() === scopeFilter;
    });
  }, [activeTransactions, scopeFilter]);

  // Chart 1: Daily Cashflow Bar Chart (Income vs Expense)
  const cashflowSeries = useMemo(() => {
    const byDate = {};
    filteredTx.forEach((tx) => {
      const d = String(tx.date || '').slice(0, 10) || 'ไม่ระบุ';
      if (!byDate[d]) byDate[d] = { income: 0, expense: 0 };
      const amt = Number(tx.amount || 0);
      if (String(tx.type || '').toUpperCase() === 'INCOME') byDate[d].income += amt;
      else byDate[d].expense += amt;
    });

    const sortedDates = Object.keys(byDate).sort().slice(-10);
    const totalIncome = sortedDates.reduce((s, d) => s + byDate[d].income, 0);
    const totalExpense = sortedDates.reduce((s, d) => s + byDate[d].expense, 0);

    return {
      labels: sortedDates.map(shortDateLabel),
      incomes: sortedDates.map((d) => byDate[d].income),
      expenses: sortedDates.map((d) => byDate[d].expense),
      netFlow: totalIncome - totalExpense,
    };
  }, [filteredTx]);

  const barData = useMemo(
    () => ({
      labels: cashflowSeries.labels,
      datasets: [
        {
          label: 'รายรับ (฿)',
          data: cashflowSeries.incomes,
          backgroundColor: 'rgba(232, 190, 90, 0.85)',
          borderColor: '#e8be5a',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 28,
        },
        {
          label: 'รายจ่าย (฿)',
          data: cashflowSeries.expenses,
          backgroundColor: 'rgba(255, 46, 76, 0.85)',
          borderColor: '#ff2e4c',
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 28,
        },
      ],
    }),
    [cashflowSeries]
  );

  const barOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 240 },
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
          beginAtZero: true,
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
    filteredTx.forEach((tx) => {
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
  }, [filteredTx, breakdownType]);

  const doughnutData = useMemo(
    () => ({
      labels: categoryBreakdown.items.map((i) => i.name),
      datasets: [
        {
          data: categoryBreakdown.items.map((i) => i.amount),
          backgroundColor: categoryBreakdown.items.map((_, idx) => CHART_PALETTE[idx % CHART_PALETTE.length]),
          borderColor: '#0a0910',
          borderWidth: 2,
          hoverOffset: 4,
        },
      ],
    }),
    [categoryBreakdown]
  );

  const doughnutOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      animation: { duration: 240 },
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

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== 1. HEADER & SYNC CONTROLS ==================== */}
      <section className="glass-card-gold px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={`w-2.5 h-2.5 rounded-full ${gasUrl && !error ? 'bg-[#e8be5a]' : 'bg-[#ff2e4c]'}`} />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">สรุปรายรับ-รายจ่าย & กราฟการเงิน</h2>
            {lastSync && (
              <div className="font-mono text-[11px] text-slate-400">อัปเดตล่าสุด: {lastSync}</div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!gasUrl && (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setShowSample((v) => !v);
              }}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-amber-300/35 bg-amber-400/12 text-amber-200 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>{showSample ? 'ซ่อนข้อมูลตัวอย่าง' : 'ดูตัวอย่างกราฟ'}</span>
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
            <span>{loading ? 'กำลังโหลด...' : 'อัปเดตข้อมูล'}</span>
          </HudButton>
        </div>
      </section>

      {/* Sample Mode Notice Banner (only when not connected) */}
      {isUsingSample && (
        <div className="px-4 py-2.5 rounded-2xl border border-amber-300/35 bg-amber-400/10 text-xs text-amber-100 flex flex-wrap items-center justify-between gap-2">
          <span>
            กำลังแสดง <strong>ข้อมูลตัวอย่าง</strong> เพื่อให้ดูหน้าตากราฟได้ทันที — วางลิงก์ Apps Script ด้านล่างเพื่อดึงสลิปจริงจาก LINE OA
          </span>
        </div>
      )}

      {/* GAS Web App URL Connection Bar */}
      {showConfig && (
        <section className="hud-panel p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-200">เชื่อมต่อ Google Sheets (Apps Script)</span>
            <span className="font-mono text-[11px] text-slate-400">บันทึกอัตโนมัติ</span>
          </div>
          <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus-within:border-amber-300/60">
              <Link2 className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={1.6} />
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
        <div className="px-4 py-3 rounded-2xl border border-rose-500/50 bg-rose-500/12 font-mono text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" strokeWidth={1.8} />
          <span>{error}</span>
        </div>
      )}

      {/* ==================== 2. TWO WALLETS: PERSONAL VS CLOTHING ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WalletCard
          icon={Wallet}
          badge="กระเป๋าที่ 1 · ส่วนตัว"
          title="การเงินส่วนตัว (PERSONAL)"
          data={activeSummary.PERSONAL}
        />
        <WalletCard
          icon={ShoppingBag}
          badge="กระเป๋าที่ 2 · ร้านค้า"
          title="ร้านขายเสื้อผ้า (CLOTHING)"
          data={activeSummary.CLOTHING}
        />
      </div>

      {/* ==================== 3. FINANCE VISUAL CHARTS (CASHFLOW BAR + CATEGORY DOUGHNUT) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT (7 cols): Daily Cashflow Bar Chart */}
        <section className="lg:col-span-7 hud-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white inline-flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-amber-300" strokeWidth={1.8} />
                <span>กราฟกระแสเงินสดรายวัน (รับ vs จ่าย)</span>
              </h3>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#e8be5a]" />
                  <span>รายรับ</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#ff2e4c]" />
                  <span>รายจ่าย</span>
                </span>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full font-mono text-xs font-bold tabular-nums border ${
                cashflowSeries.netFlow >= 0
                  ? 'bg-amber-400/12 border-amber-300/35 text-amber-200'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
              }`}
            >
              สุทธิ {cashflowSeries.netFlow >= 0 ? '+' : ''}฿{formatBaht(cashflowSeries.netFlow)}
            </span>
          </div>

          <div className="h-56 sm:h-60 w-full">
            {cashflowSeries.labels.length > 0 ? (
              <Bar data={barData} options={barOptions} />
            ) : (
              <div className="h-full rounded-xl border border-dashed border-white/12 flex items-center justify-center text-xs text-slate-400">
                ยังไม่มีรายการสำหรับแสดงกราฟในช่วงนี้
              </div>
            )}
          </div>
        </section>

        {/* RIGHT (5 cols): Category Breakdown Doughnut Chart */}
        <section className="lg:col-span-5 hud-panel p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-bold text-white inline-flex items-center gap-2">
              <PieChart className="w-4 h-4 text-rose-400" strokeWidth={1.8} />
              <span>สัดส่วนตามหมวด</span>
            </h3>

            <div className="flex items-center gap-1 bg-black/45 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setBreakdownType('EXPENSE');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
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
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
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

              <div className="sm:col-span-7 space-y-2">
                {categoryBreakdown.items.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                      />
                      <span className="text-slate-200 truncate">{item.name}</span>
                    </div>
                    <div className="font-mono text-right shrink-0 tabular-nums">
                      <span className="text-white font-bold">฿{Math.round(item.amount).toLocaleString('th-TH')}</span>
                      <span className="text-slate-400 ml-1.5">({item.percent}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-44 rounded-xl border border-dashed border-white/12 flex items-center justify-center text-xs text-slate-400">
              ไม่มีรายการ{breakdownType === 'EXPENSE' ? 'รายจ่าย' : 'รายรับ'}ในตัวกรองนี้
            </div>
          )}
        </section>
      </div>

      {/* ==================== 4. FILTER & TRANSACTION LEDGER ==================== */}
      <section className="hud-panel p-4 sm:p-5 space-y-3">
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
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                  scopeFilter === f.id
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-200 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-slate-300">
            {filteredTx.length} รายการ
          </span>
        </div>

        {filteredTx.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 rounded-xl border border-dashed border-white/12 bg-black/25">
            {gasUrl
              ? 'ยังไม่มีรายการโอน — ส่งรูปสลิปใน LINE OA แล้วกดอัปเดตข้อมูล'
              : 'วางลิงก์ Apps Script (.../exec) ด้านบนเพื่อเชื่อมต่อ Google Sheets'}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] rounded-xl overflow-hidden border border-white/10">
            {filteredTx.map((tx, idx) => {
              const isIncome = String(tx.type || '').toUpperCase() === 'INCOME';
              const isPending = String(tx.status || '').toUpperCase() === 'PENDING';
              const scope = String(tx.scope || 'UNASSIGNED').toUpperCase();

              return (
                <div
                  key={tx.id || idx}
                  className="px-3.5 py-3 grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-2 items-center bg-black/25 hover:bg-white/[0.04] transition-colors"
                >
                  <div className="md:col-span-2 font-mono text-xs text-slate-400 tabular-nums">
                    {String(tx.date || '-').slice(0, 10)} {String(tx.time || '').slice(0, 5)}
                  </div>

                  <div className="md:col-span-4 min-w-0">
                    <div className="text-xs sm:text-sm font-medium text-white truncate">
                      {tx.counterparty || 'ไม่ระบุ'}
                    </div>
                    {tx.memo && (
                      <div className="text-[11px] text-slate-400 truncate">
                        โน้ต: {tx.memo}
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-3 flex items-center gap-1.5 min-w-0 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-md border shrink-0 font-mono text-[11px] ${
                        scope === 'CLOTHING'
                          ? 'border-amber-300/40 bg-amber-400/10 text-amber-200'
                          : scope === 'PERSONAL'
                          ? 'border-white/20 bg-white/[0.06] text-slate-200'
                          : 'border-zinc-600 text-zinc-400'
                      }`}
                    >
                      {scope === 'CLOTHING' ? 'เสื้อผ้า' : scope === 'PERSONAL' ? 'ส่วนตัว' : scope}
                    </span>
                    <span className="text-slate-300 truncate">{tx.category || '-'}</span>
                  </div>

                  <div className="md:col-span-1 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold ${
                        isPending
                          ? 'bg-amber-400/18 text-amber-200'
                          : 'bg-white/[0.07] text-slate-200'
                      }`}
                    >
                      {isPending ? 'รอจัดหมวด' : 'ยืนยัน'}
                    </span>
                  </div>

                  <div
                    className={`md:col-span-2 text-right font-mono text-sm font-bold tabular-nums ${
                      isIncome ? 'text-amber-300' : 'text-rose-400'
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
