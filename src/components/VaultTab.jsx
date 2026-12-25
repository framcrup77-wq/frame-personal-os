import React, { useState, useRef } from 'react';
import { Terminal, Download, Upload, RotateCcw, Pencil, Trash2, X } from 'lucide-react';
import { HudButton, HudPanel } from './HudPrimitives';
import { sfx } from '../utils/sfx';

export function VaultTab({
  profile,
  vaultNotes,
  onAddNote,
  onDeleteNote,
  onUpdateProfile,
  onExportJSON,
  onImportJSON,
  onResetSystem,
}) {
  const [noteText, setNoteText] = useState('');
  const [noteTag, setNoteTag] = useState('RULE');
  const [showEdit, setShowEdit] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [sysMsg, setSysMsg] = useState('');
  const [editForm, setEditForm] = useState({
    name: profile.name,
    role: profile.role,
    focus: profile.focus,
    interests: (profile.interests || []).join(', '),
  });
  const fileRef = useRef(null);

  const handleQuickCapture = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    sfx.lock();
    onAddNote(noteText, noteTag);
    setNoteText('');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    sfx.correct();
    onUpdateProfile({
      name: editForm.name.trim() || profile.name,
      role: editForm.role.trim() || profile.role,
      focus: editForm.focus.trim() || profile.focus,
      interests: editForm.interests.split(',').map(s => s.trim()).filter(Boolean),
    });
    setShowEdit(false);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const ok = onImportJSON(ev.target.result);
      if (ok) {
        sfx.correct();
        setSysMsg('IMPORT_OK // STATE SYNCED');
      } else {
        sfx.error();
        setSysMsg('ERR // INVALID JSON SCHEMA');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* Quick Note Capture Bar */}
      <form onSubmit={handleQuickCapture} className="hud-panel p-3.5 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
        <div className="flex items-center gap-2 text-xs hud-text shrink-0">
          <Terminal className="w-4 h-4" strokeWidth={1.8} />
          <select
            value={noteTag}
            onChange={e => setNoteTag(e.target.value)}
            className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs hud-text focus:outline-none"
          >
            <option value="RULE">กฎบัญชี</option>
            <option value="EXAM">แนวข้อสอบ</option>
            <option value="LOG">บันทึกทั่วไป</option>
          </select>
        </div>
        <input
          type="text"
          value={noteText}
          onChange={e => setNoteText(e.target.value)}
          placeholder="จดโน้ตด่วน หรือกฎเดบิต-เครดิตที่ชอบลืม... (กด Enter เพื่อบันทึก)"
          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-black/45 border border-white/12 focus:border-emerald-400/60 focus:outline-none text-xs text-white placeholder-slate-400"
        />
        <HudButton type="submit" variant="solid" className="px-4 py-2 shrink-0">
          บันทึกโน้ต
        </HudButton>
      </form>

      {/* Vault Log Entries */}
      <HudPanel tag="บันทึกช่วยจำส่วนตัว (Quick Notes)" rightTag={`${vaultNotes.length} รายการ`}>
        <div className="divide-y divide-white/[0.06] text-xs">
          {vaultNotes.map(n => (
            <div key={n.id} className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded-full hud-soft border text-[10px] font-semibold shrink-0">{n.tag}</span>
                <span className="text-xs sm:text-sm text-slate-100 truncate">{n.text}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono text-[10px] text-slate-500 hidden sm:inline">{n.createdAt}</span>
                <button
                  type="button"
                  onClick={() => { sfx.click(); onDeleteNote(n.id); }}
                  className="text-slate-500 hover:text-[#fb4d6a]"
                  aria-label="ลบโน้ต"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </HudPanel>

      {/* Profile & Proof of Work Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <HudPanel tag="ข้อมูลส่วนตัว (Profile)" rightTag="UTCC ปี 1" gold className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-lg font-bold text-white">{profile.name}</div>
                <div className="text-xs text-[#f3cf7a] font-medium">{profile.roleThai || profile.role}</div>
              </div>
              <HudButton
                variant="subtle"
                onClick={() => {
                  setEditForm({
                    name: profile.name,
                    role: profile.role,
                    focus: profile.focus,
                    interests: (profile.interests || []).join(', '),
                  });
                  setShowEdit(true);
                }}
                className="px-3 py-1.5"
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>แก้ไขโปรไฟล์</span>
              </HudButton>
            </div>
            <div className="text-xs text-slate-300 border-t border-white/[0.08] pt-3 leading-relaxed">
              {profile.focus}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(profile.interests || []).map(tag => (
                <span key={tag} className="px-2.5 py-1 rounded-full border border-white/12 bg-white/[0.05] text-[11px] text-slate-200">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* System Data Controls */}
          <div className="mt-5 pt-3.5 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>สำรอง / กู้คืนข้อมูลในเครื่อง</span>
              {sysMsg && <span className="hud-text font-semibold">{sysMsg}</span>}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <HudButton variant="ghost" onClick={() => { onExportJSON(); setSysMsg('สำรองไฟล์แล้ว'); }} className="px-2 py-2">
                <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>ส่งออก JSON</span>
              </HudButton>
              <HudButton variant="subtle" onClick={() => fileRef.current?.click()} className="px-2 py-2">
                <Upload className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>นำเข้า JSON</span>
              </HudButton>
              <HudButton variant="crimson" onClick={() => setShowResetConfirm(true)} className="px-2 py-2">
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>รีเซ็ต</span>
              </HudButton>
              <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
            </div>
          </div>
        </HudPanel>

        <HudPanel tag="ประสบการณ์ & ผลงาน (Proof of Work)" rightTag="ผลงานจริง" className="lg:col-span-7">
          <div className="divide-y divide-white/[0.06]">
            {(profile.experience || []).map(item => (
              <div key={item.tag} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="px-2 py-0.5 rounded-lg border border-emerald-400/35 bg-emerald-400/10 font-mono text-[10px] text-emerald-300 shrink-0">
                    {item.tag}
                  </span>
                  <span className="text-xs sm:text-sm text-slate-100">{item.title}</span>
                </div>
              </div>
            ))}
          </div>
        </HudPanel>
      </div>

      {/* Edit Profile Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowEdit(false)}>
          <form onSubmit={handleSaveProfile} onClick={e => e.stopPropagation()} className="w-full max-w-md hud-panel hud-brackets hud-wipe p-5 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <span className="hud-text font-bold">EDIT_PROFILE</span>
              <button type="button" onClick={() => setShowEdit(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" strokeWidth={1.5} /></button>
            </div>
            <input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} placeholder="Display Name" className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white" />
            <input value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })} placeholder="Role" className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white" />
            <input value={editForm.focus} onChange={e => setEditForm({ ...editForm, focus: e.target.value })} placeholder="Current Focus" className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white font-sans" />
            <input value={editForm.interests} onChange={e => setEditForm({ ...editForm, interests: e.target.value })} placeholder="Interests (comma separated)" className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white" />
            <div className="flex justify-end gap-2 pt-2">
              <HudButton variant="subtle" onClick={() => setShowEdit(false)}>CANCEL</HudButton>
              <HudButton type="submit" variant="solid">SAVE</HudButton>
            </div>
          </form>
        </div>
      )}

      {/* Reset Confirm Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowResetConfirm(false)}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-sm hud-panel hud-brackets hud-wipe p-5 space-y-4 font-mono text-xs">
            <div className="text-[#ff3b5c] font-bold">CONFIRM // RESET_SYSTEM</div>
            <div className="font-sans text-zinc-300">ล้างข้อมูล LocalStorage (frame_personal_os_v4) และโหลดค่าเริ่มต้นกลับมาทั้งหมด</div>
            <div className="flex justify-end gap-2">
              <HudButton variant="subtle" onClick={() => setShowResetConfirm(false)}>CANCEL</HudButton>
              <HudButton
                variant="crimson"
                onClick={() => {
                  onResetSystem();
                  setShowResetConfirm(false);
                  setSysMsg('SYSTEM_RESET_COMPLETE');
                }}
              >
                EXECUTE RESET
              </HudButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
