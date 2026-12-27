import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, BookOpen, Sparkles, Scale, SlidersHorizontal, Lock } from 'lucide-react';
import { CHEAT_SHEET_DATA } from '../data/cheatSheet';
import { sfx } from '../utils/sfx';

const SHEET_TABS = [
  { id: 'accounts', label: '5 หมวดบัญชี (DEALER)', icon: Scale },
  { id: 'adjusting', label: 'รายการปรับปรุง', icon: SlidersHorizontal },
  { id: 'closing', label: 'ปิดบัญชี (REID)', icon: Lock },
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

  return createPortal(
    <div
      className="fixed inset-0 z-[100] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[88vh] flex flex-col glass-card-gold arcane-corners arcane-grid-surface hud-wipe overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="holo-scanline" aria-hidden="true" />

        {/* Header */}
        <div className="relative z-10 px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-black/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#e8be5a]" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <div className="font-mono text-[10px] tracking-[0.18em] text-amber-200/85 uppercase flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-rose-400" strokeWidth={1.8} />
                <span>GRIMOIRE // ACCOUNTING CHEAT_SHEET</span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                สรุปสูตรบัญชีขั้นต้น (Dr/Cr · ปรับปรุง · ปิดบัญชี REID)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onClose();
            }}
            className="cursor-pointer min-w-[38px] min-h-[38px] rounded-xl border border-white/15 bg-white/[0.05] hover:border-amber-300/50 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Close Cheat Sheet"
          >
            <X className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="relative z-10 p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* 3 Compact Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {SHEET_TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setTab(t.id);
                  }}
                  className={`cursor-pointer min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-all active:scale-95 ${
                    active
                      ? 'hud-btn-solid'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:text-white hover:border-amber-300/35'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: 5 ACCOUNTS */}
          {tab === 'accounts' && (
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40 p-3 hud-wipe">
              <table className="w-full text-left border-collapse font-mono text-xs min-w-[580px]">
                <thead>
                  <tr className="border-b border-white/15 text-[10px] tracking-widest text-amber-200/80 uppercase">
                    <th className="py-2.5 pr-3">ACCOUNT</th>
                    <th className="py-2.5 pr-3">ภาษาไทย</th>
                    <th className="py-2.5 pr-3">NORMAL</th>
                    <th className="py-2.5 pr-3">เพิ่ม (+)</th>
                    <th className="py-2.5 pr-3">ลด (-)</th>
                    <th className="py-2.5">ตัวอย่าง</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {CHEAT_SHEET_DATA.accounts.map((row) => (
                    <tr key={row.category} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 pr-3 font-bold text-white">{row.category}</td>
                      <td className="py-3 pr-3 font-sans text-slate-200">{row.thai}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            row.normal === 'DEBIT'
                              ? 'border-emerald-400/45 bg-emerald-500/12 text-emerald-300'
                              : 'border-amber-300/50 bg-amber-400/12 text-amber-200'
                          }`}
                        >
                          {row.normal}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-emerald-300 font-bold">{row.increase}</td>
                      <td className="py-3 pr-3 text-rose-400 font-bold">{row.decrease}</td>
                      <td className="py-3 font-sans text-slate-300">{row.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: ADJUSTING */}
          {tab === 'adjusting' && (
            <div className="space-y-3 hud-wipe">
              <div className="px-3.5 py-2.5 rounded-xl border border-rose-400/40 bg-rose-500/12 font-mono text-xs text-rose-200">
                กฎเหล็ก: 1 บัญชีงบกำไรขาดทุน (IS) + 1 บัญชีงบดุล (BS) · ห้ามลง Cash เด็ดขาด!
              </div>
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/40 p-3">
                <table className="w-full text-left border-collapse font-mono text-xs min-w-[580px]">
                  <thead>
                    <tr className="border-b border-white/15 text-[10px] tracking-widest text-amber-200/80 uppercase">
                      <th className="py-2.5 pr-3">ประเภท</th>
                      <th className="py-2.5 pr-3">DEBIT (DR.)</th>
                      <th className="py-2.5 pr-3">CREDIT (CR.)</th>
                      <th className="py-2.5">หลักจำไว</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {CHEAT_SHEET_DATA.adjusting.map((row) => (
                      <tr key={row.type} className="hover:bg-white/[0.04] transition-colors">
                        <td className="py-3 pr-3">
                          <div className="font-bold text-white">{row.type}</div>
                          <div className="font-sans text-[11px] text-slate-400">{row.thai}</div>
                        </td>
                        <td className="py-3 pr-3 text-emerald-300 font-semibold">{row.dr}</td>
                        <td className="py-3 pr-3 text-amber-200 font-semibold">{row.cr}</td>
                        <td className="py-3 font-sans text-slate-200">{row.rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: CLOSING (REID) */}
          {tab === 'closing' && (
            <div className="space-y-3 hud-wipe">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
                <div className="p-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-slate-100">
                  <span className="text-emerald-300 font-bold">TEMPORARY (ปิดเป็น 0):</span> Rev, Exp, Income Summary, Drawings
                </div>
                <div className="p-3 rounded-xl border border-amber-300/40 bg-amber-400/10 text-slate-100">
                  <span className="text-amber-200 font-bold">PERMANENT (ยกยอดต่อ):</span> Assets, Liabilities, Capital
                </div>
              </div>
              <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-black/40 overflow-hidden">
                {CHEAT_SHEET_DATA.closing.map((row) => (
                  <div
                    key={row.step}
                    className="p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2 items-center font-mono text-xs hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="md:col-span-3">
                      <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-200 font-bold">
                        {row.step}
                      </span>
                      <div className="text-xs text-white font-semibold mt-1">{row.label}</div>
                    </div>
                    <div className="md:col-span-3 text-emerald-300 font-semibold">DR. {row.dr}</div>
                    <div className="md:col-span-3 text-amber-200 font-semibold">CR. {row.cr}</div>
                    <div className="md:col-span-3 font-sans text-slate-300">{row.note}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
