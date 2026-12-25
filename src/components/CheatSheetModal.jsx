import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { CHEAT_SHEET_DATA } from '../data/cheatSheet';
import { sfx } from '../utils/sfx';

const SHEET_TABS = [
  { id: 'accounts', label: '5 ACCOUNTS' },
  { id: 'adjusting', label: 'ADJUSTING' },
  { id: 'closing', label: 'CLOSING (REID)' },
];

export function CheatSheetModal({ open, onClose }) {
  const [tab, setTab] = useState('accounts');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] overflow-y-auto hud-panel hud-brackets hud-wipe p-5"
        style={{ borderColor: 'var(--hud-border)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tracking-widest hud-text font-bold uppercase">
              REF_MODULE // ACCOUNTING CHEAT_SHEET
            </span>
          </div>
          <button
            type="button"
            onClick={() => { sfx.click(); onClose(); }}
            className="p-1.5 border border-white/10 hover:border-white/30 text-zinc-400 hover:text-white"
            aria-label="Close Cheat Sheet"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* 3 Compact Tabs */}
        <div className="flex items-center gap-2 mt-4 mb-4">
          {SHEET_TABS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => { sfx.click(); setTab(t.id); }}
              className={`px-3.5 py-1.5 font-mono text-xs tracking-widest uppercase border transition-colors duration-150 ${
                tab === t.id ? 'hud-btn-solid' : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: 5 ACCOUNTS */}
        {tab === 'accounts' && (
          <div className="overflow-x-auto hud-wipe">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/15 text-[10px] tracking-widest text-zinc-400 uppercase">
                  <th className="py-2 pr-3">ACCOUNT</th>
                  <th className="py-2 pr-3">THAI</th>
                  <th className="py-2 pr-3">NORMAL</th>
                  <th className="py-2 pr-3">INC (+)</th>
                  <th className="py-2 pr-3">DEC (-)</th>
                  <th className="py-2">EXAMPLES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CHEAT_SHEET_DATA.accounts.map(row => (
                  <tr key={row.category} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3 font-bold text-white">{row.category}</td>
                    <td className="py-2.5 pr-3 font-sans text-zinc-300">{row.thai}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`px-1.5 py-0.5 text-[10px] border ${row.normal === 'DEBIT' ? 'border-[#00f0ff]/50 text-[#00f0ff]' : 'border-[#f5a623]/50 text-[#f5a623]'}`}>
                        {row.normal}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-emerald-300 font-bold">{row.increase}</td>
                    <td className="py-2.5 pr-3 text-[#ff3b5c] font-bold">{row.decrease}</td>
                    <td className="py-2.5 font-sans text-zinc-400">{row.examples}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: ADJUSTING */}
        {tab === 'adjusting' && (
          <div className="overflow-x-auto hud-wipe">
            <div className="mb-3 px-3 py-1.5 border border-[#ff3b5c]/40 bg-[#ff3b5c]/10 font-mono text-[11px] text-[#ff3b5c]">
              RULE: 1 INCOME STATEMENT + 1 BALANCE SHEET ACCOUNT // NEVER CASH
            </div>
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-white/15 text-[10px] tracking-widest text-zinc-400 uppercase">
                  <th className="py-2 pr-3">TYPE</th>
                  <th className="py-2 pr-3">DEBIT (DR.)</th>
                  <th className="py-2 pr-3">CREDIT (CR.)</th>
                  <th className="py-2">KEY RULE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CHEAT_SHEET_DATA.adjusting.map(row => (
                  <tr key={row.type} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-white">{row.type}</div>
                      <div className="font-sans text-[11px] text-zinc-400">{row.thai}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-[#00f0ff]">{row.dr}</td>
                    <td className="py-2.5 pr-3 text-[#f5a623]">{row.cr}</td>
                    <td className="py-2.5 font-sans text-zinc-300">{row.rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: CLOSING (REID) */}
        {tab === 'closing' && (
          <div className="space-y-3 hud-wipe">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2.5 border border-[#00f0ff]/35 bg-[#00f0ff]/5 text-zinc-200">
                <span className="text-[#00f0ff] font-bold">TEMPORARY (CLOSED TO 0):</span> Rev, Exp, Income Summary, Drawings
              </div>
              <div className="p-2.5 border border-[#f5a623]/35 bg-[#f5a623]/5 text-zinc-200">
                <span className="text-[#f5a623] font-bold">PERMANENT (POST-CLOSING TB):</span> Assets, Liabilities, Capital
              </div>
            </div>
            <div className="divide-y divide-white/[0.08] border border-white/10">
              {CHEAT_SHEET_DATA.closing.map(row => (
                <div key={row.step} className="p-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center font-mono text-xs">
                  <div className="md:col-span-3">
                    <span className="hud-text font-bold">{row.step}</span>
                    <div className="text-[11px] text-white mt-0.5">{row.label}</div>
                  </div>
                  <div className="md:col-span-3 text-[#00f0ff]">DR. {row.dr}</div>
                  <div className="md:col-span-3 text-[#f5a623]">CR. {row.cr}</div>
                  <div className="md:col-span-3 font-sans text-zinc-400">{row.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
