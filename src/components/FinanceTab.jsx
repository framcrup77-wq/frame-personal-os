import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Link2, CheckCircle2, AlertTriangle, Settings2 } from 'lucide-react';
import { HudButton, HudPanel, SegmentedMeter } from './HudPrimitives';
import { sfx } from '../utils/sfx';

const GAS_URL_STORAGE_KEY = 'frame_personal_os_gas_url';

function formatBaht(n) {
  return Number(n || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function WalletCard({ tag, title, data }) {
  const income = Number(data?.income || 0);
  const expense = Number(data?.expense || 0);
  const net = income - expense;
  const totalFlow = income + expense;
  const incomeRatio = totalFlow > 0 ? Math.round((income / totalFlow) * 100) : 0;

  return (
    <HudPanel
      tag={tag}
      rightTag={net >= 0 ? 'NET: POSITIVE' : 'NET: DEFICIT'}
      className="space-y-3"
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-zinc-200 uppercase">{title}</span>
        <span
          className={`font-mono text-xl sm:text-2xl font-bold tabular-nums ${
            net >= 0 ? 'hud-text' : 'text-[#ff3b5c]'
          }`}
        >
          {net >= 0 ? '+' : ''}฿{formatBaht(net)}
        </span>
      </div>

      <SegmentedMeter
        percent={incomeRatio}
        segments={16}
        tone={net >= 0 ? 'accent' : 'crimson'}
      />

      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
        <div className="px-2.5 py-1.5 border border-white/10 bg-black/30 flex items-center justify-between">
          <span className="text-zinc-400">IN</span>
          <span className="text-emerald-300 font-bold tabular-nums">+฿{formatBaht(income)}</span>
        </div>
        <div className="px-2.5 py-1.5 border border-white/10 bg-black/30 flex items-center justify-between">
          <span className="text-zinc-400">OUT</span>
          <span className="text-[#ff3b5c] font-bold tabular-nums">-฿{formatBaht(expense)}</span>
        </div>
      </div>
    </HudPanel>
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastSync, setLastSync] = useState('');
  const [scopeFilter, setScopeFilter] = useState('ALL');
  const [summary, setSummary] = useState({
    PERSONAL: { income: 0, expense: 0, net: 0 },
    CLOTHING: { income: 0, expense: 0, net: 0 },
    pendingCount: 0,
  });
  const [transactions, setTransactions] = useState([]);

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
      setLastSync(
        new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
      setShowConfig(false);
    } catch (err) {
      setError(`SYNC_ERR: ${err.message}`);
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

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      if (scopeFilter === 'ALL') return true;
      if (scopeFilter === 'PENDING') return String(tx.status || '').toUpperCase() === 'PENDING';
      return String(tx.scope || '').toUpperCase() === scopeFilter;
    });
  }, [transactions, scopeFilter]);

  return (
    <div className="space-y-4 hud-wipe">
      {/* Slim Action Header */}
      <div className="hud-panel hud-brackets px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-sm">
          <span className={`w-2 h-2 ${gasUrl && !error ? 'hud-bg' : 'bg-[#f5a623]'}`} />
          <span className="hud-text font-bold">สรุปรายรับ-รายจ่าย (LINE สลิป)</span>
          {lastSync && (
            <span className="hidden sm:inline font-mono text-[10px] text-zinc-400">อัปเดต: {lastSync}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <HudButton
            variant="subtle"
            onClick={() => setShowConfig((v) => !v)}
            className="px-3 py-1.5 text-xs"
          >
            <Settings2 className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>ตั้งค่าลิงก์</span>
          </HudButton>
          <HudButton
            variant="solid"
            disabled={!gasUrl || loading}
            onClick={() => fetchLedger(gasUrl)}
            className="px-3.5 py-1.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.5} />
            <span>{loading ? 'กำลังโหลด...' : 'อัปเดตข้อมูล'}</span>
          </HudButton>
        </div>
      </div>

      {/* GAS Web App URL Connection Bar */}
      {showConfig && (
        <HudPanel tag="เชื่อมต่อ Google Sheets (Apps Script)" rightTag="บันทึกอัตโนมัติ">
          <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-black/60 border border-white/15 focus-within:border-[#00d8ff]">
              <Link2 className="w-3.5 h-3.5 hud-text shrink-0" strokeWidth={1.5} />
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="วางลิงก์ Web App จาก Apps Script (https://script.google.com/macros/s/.../exec)"
                className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
              />
            </div>
            <HudButton type="submit" variant="solid" className="px-4 py-2 shrink-0 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>เชื่อมต่อ & โหลดข้อมูล</span>
            </HudButton>
          </form>
        </HudPanel>
      )}

      {error && (
        <div className="px-4 py-2.5 border border-[#ff3b5c]/60 bg-[#ff3b5c]/10 font-mono text-xs text-[#ff3b5c] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* 2 Wallets: PERSONAL vs CLOTHING */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WalletCard
          tag="กระเป๋าที่ 1 // ส่วนตัว"
          title="ส่วนตัว (PERSONAL)"
          data={summary.PERSONAL}
        />
        <WalletCard
          tag="กระเป๋าที่ 2 // ธุรกิจ"
          title="ร้านขายเสื้อผ้า (CLOTHING)"
          data={summary.CLOTHING}
        />
      </div>

      {/* Filter + 1-Line Transaction Ledger */}
      <HudPanel
        tag="รายการโอนเงินล่าสุดจาก Google Sheets"
        rightTag={`${filteredTx.length} รายการ`}
      >
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {[
            { id: 'ALL', label: 'ทั้งหมด' },
            { id: 'PERSONAL', label: 'ส่วนตัว' },
            { id: 'CLOTHING', label: 'ขายเสื้อผ้า' },
            { id: 'PENDING', label: `รอจัดหมวด (${summary.pendingCount || 0})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                sfx.click();
                setScopeFilter(f.id);
              }}
              className={`px-3 py-1.5 text-xs border ${
                scopeFilter === f.id
                  ? 'hud-btn-solid'
                  : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filteredTx.length === 0 ? (
          <div className="py-10 text-center font-mono text-xs text-zinc-500 border border-white/[0.06] bg-black/25">
            {gasUrl
              ? 'NO_TRANSACTIONS // ส่งรูปสลิปใน LINE OA แล้วกด SYNC NOW'
              : 'NOT_CONNECTED // วางลิงก์ Apps Script (.../exec) ด้านบนเพื่อเชื่อมต่อ Google Sheets'}
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] border border-white/[0.08]">
            {filteredTx.map((tx, idx) => {
              const isIncome = String(tx.type || '').toUpperCase() === 'INCOME';
              const isPending = String(tx.status || '').toUpperCase() === 'PENDING';
              const scope = String(tx.scope || 'UNASSIGNED').toUpperCase();

              return (
                <div
                  key={tx.id || idx}
                  className="px-3 py-2.5 grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-2 items-center bg-black/25 hover:bg-white/[0.04] transition-colors duration-150"
                >
                  {/* Date & Time */}
                  <div className="md:col-span-2 font-mono text-[10px] text-zinc-400 tabular-nums">
                    {String(tx.date || '-').slice(0, 10)} {String(tx.time || '').slice(0, 5)}
                  </div>

                  {/* Counterparty + Memo */}
                  <div className="md:col-span-4 min-w-0">
                    <div className="text-xs font-medium text-zinc-100 truncate">
                      {tx.counterparty || 'ไม่ระบุ'}
                    </div>
                    {tx.memo && (
                      <div className="font-mono text-[10px] text-zinc-500 truncate">
                        MEMO: {tx.memo}
                      </div>
                    )}
                  </div>

                  {/* Scope & Category */}
                  <div className="md:col-span-3 flex items-center gap-1.5 min-w-0 font-mono text-[10px]">
                    <span
                      className={`px-1.5 py-0.5 border shrink-0 ${
                        scope === 'CLOTHING'
                          ? 'border-[#f5a623]/50 text-[#f5a623]'
                          : scope === 'PERSONAL'
                            ? 'border-[#00d8ff]/40 text-[#00d8ff]'
                            : 'border-zinc-600 text-zinc-400'
                      }`}
                    >
                      {scope}
                    </span>
                    <span className="text-zinc-300 truncate font-sans">{tx.category || '-'}</span>
                  </div>

                  {/* Status */}
                  <div className="md:col-span-1 font-mono text-[10px]">
                    <span
                      className={
                        isPending ? 'text-[#f5a623] font-bold' : 'text-emerald-400'
                      }
                    >
                      {isPending ? 'PENDING' : 'OK'}
                    </span>
                  </div>

                  {/* Amount */}
                  <div
                    className={`md:col-span-2 text-right font-mono text-xs font-bold tabular-nums ${
                      isIncome ? 'text-emerald-300' : 'text-[#ff3b5c]'
                    }`}
                  >
                    {isIncome ? '+' : '-'}฿{formatBaht(tx.amount)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </HudPanel>
    </div>
  );
}
