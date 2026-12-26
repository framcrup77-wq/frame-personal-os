import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Database,
  Plus,
  Search,
  Pin,
  Copy,
  Check,
  Film,
  FileText,
  Link2,
  Upload,
  RefreshCw,
  Settings2,
  ExternalLink,
  Trash2,
  X,
  Play,
  Cloud,
  HardDrive,
  AlertTriangle,
  Tag,
} from 'lucide-react';
import { HudButton } from './HudPrimitives';
import { extractYouTubeId, uid } from '../utils/accounting';
import { saveLocalVideoBlob, getLocalVideoBlob, deleteLocalVideoBlob } from '../utils/videoVaultDb';
import { sfx } from '../utils/sfx';

const DATA_STACK_STORAGE_KEY = 'frame_personal_os_datastack_v1';
const GAS_URL_STORAGE_KEY = 'frame_personal_os_gas_url';
const MAX_DRIVE_UPLOAD_MB = 20;

const PRESET_CATEGORIES = [
  'งานวิจัย',
  'วิดีโอคลิป',
  'ร้านเสื้อผ้า',
  'บัญชี/เรียน',
  'สูตร & AI',
  'ลิงก์สำคัญ',
  'ส่วนตัว',
];

const INITIAL_DATA_STACK = [
  {
    id: 'ds_seed_research',
    title: 'โครงร่างงานวิจัย & ประเด็นหลักที่ต้องเก็บข้อมูล',
    category: 'งานวิจัย',
    kind: 'note',
    content:
      '1. หัวข้อวิจัยและคำถามวิจัยหลัก\n2. แหล่งข้อมูลอ้างอิง / บทสัมภาษณ์ / คลิปภาคสนาม\n3. สรุปข้อค้นพบสำคัญ (สามารถกดแก้ไขเพื่อจดเพิ่มและคัดลอกไปใช้ได้ทันที)',
    tags: ['งานวิจัย', 'โครงร่าง', 'อ้างอิง'],
    linkUrl: '',
    videoUrl: '',
    driveFileId: '',
    hasLocalVideo: false,
    pinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ds_seed_video',
    title: 'ตัวอย่างคลิปประกอบงานวิจัย (รองรับ YouTube / Google Drive / ไฟล์ MP4)',
    category: 'วิดีโอคลิป',
    kind: 'video',
    content:
      'แตะที่การ์ดนี้เพื่อเปิดเล่นคลิปได้เลย — กดปุ่ม "+ ลงข้อมูล / คลิปใหม่" ด้านบนเพื่อวางลิงก์ YouTube / Google Drive หรืออัปโหลดไฟล์วิดีโอจากเครื่อง',
    tags: ['วิดีโอ', 'ตัวอย่าง'],
    linkUrl: 'https://www.youtube.com/watch?v=mrJdVh5MmKI',
    videoUrl: 'https://www.youtube.com/watch?v=mrJdVh5MmKI',
    driveFileId: '',
    hasLocalVideo: false,
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function loadDataStack() {
  try {
    const raw = localStorage.getItem(DATA_STACK_STORAGE_KEY);
    if (!raw) return INITIAL_DATA_STACK;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DATA_STACK;
  } catch {
    return INITIAL_DATA_STACK;
  }
}

function extractDriveFileId(url = '') {
  const s = String(url || '').trim();
  const m1 = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m1 && m1[1]) return m1[1];
  const m2 = s.match(/drive\.google\.com\/open\?(?:.*&)?id=([a-zA-Z0-9_-]+)/);
  if (m2 && m2[1]) return m2[1];
  const m3 = s.match(/drive\.google\.com\/uc\?(?:.*&)?id=([a-zA-Z0-9_-]+)/);
  if (m3 && m3[1]) return m3[1];
  return null;
}

function parseVideoSource(url = '') {
  const clean = String(url || '').trim();
  if (!clean) return null;
  const ytId = extractYouTubeId(clean);
  if (ytId) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytId}?rel=0`,
      thumbnail: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
      label: 'YouTube',
    };
  }
  const driveId = extractDriveFileId(clean);
  if (driveId) {
    return {
      provider: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      thumbnail: '',
      label: 'Google Drive',
    };
  }
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(clean)) {
    return {
      provider: 'direct',
      embedUrl: clean,
      thumbnail: '',
      label: 'Direct Video',
    };
  }
  return {
    provider: 'link',
    embedUrl: clean,
    thumbnail: '',
    label: 'ลิงก์วิดีโอ',
  };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์วิดีโอได้'));
    reader.readAsDataURL(file);
  });
}

function formatThaiDateTime(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: '2-digit',
    });
  } catch {
    return '';
  }
}

export function DataStackTab() {
  const [items, setItems] = useState(loadDataStack);
  const [gasUrl, setGasUrl] = useState(() => {
    try {
      return localStorage.getItem(GAS_URL_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [urlInput, setUrlInput] = useState(gasUrl);
  const [showConfig, setShowConfig] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [quickFilter, setQuickFilter] = useState('ALL'); // 'ALL' | 'PINNED' | 'VIDEO'

  // Sync status
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncErr, setSyncErr] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Add / Upload Modal State
  const [showAdd, setShowAdd] = useState(false);
  const [entryMode, setEntryMode] = useState('note'); // 'note' | 'video_link' | 'video_file'
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('งานวิจัย');
  const [customCategory, setCustomCategory] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formLinkUrl, setFormLinkUrl] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formPinned, setFormPinned] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formErr, setFormErr] = useState('');

  // Viewer / Editor Modal State
  const [selectedId, setSelectedId] = useState(null);
  const [localVideoObjectUrl, setLocalVideoObjectUrl] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STACK_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  // Manage preview URL for newly picked file
  useEffect(() => {
    if (!videoFile) {
      setVideoPreviewUrl('');
      return undefined;
    }
    const objUrl = URL.createObjectURL(videoFile);
    setVideoPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [videoFile]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || null,
    [items, selectedId]
  );

  // Load local IndexedDB video Blob when viewing an item with a local video
  useEffect(() => {
    let active = true;
    let createdUrl = '';
    setConfirmDelete(false);
    setLocalVideoObjectUrl('');

    if (selectedItem?.hasLocalVideo) {
      getLocalVideoBlob(selectedItem.id).then((blob) => {
        if (!active || !blob) return;
        createdUrl = URL.createObjectURL(blob);
        setLocalVideoObjectUrl(createdUrl);
      });
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [selectedItem]);

  useEffect(() => {
    if (!selectedId && !showAdd) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showAdd) setShowAdd(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, showAdd]);

  // Pull DataStack items from Google Sheets (with Safari JSONP fallback)
  const syncFromSheets = useCallback(async (targetUrl) => {
    const cleanUrl = String(targetUrl || '').trim();
    if (!cleanUrl) return;
    if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(cleanUrl)) {
      setSyncErr('URL ต้องขึ้นต้นด้วย https://script.google.com/macros/s/... และลงท้ายด้วย /exec');
      return;
    }

    setSyncing(true);
    setSyncErr('');
    setSyncMsg('');
    try {
      const sep = cleanUrl.includes('?') ? '&' : '?';
      const reqUrl = `${cleanUrl}${sep}resource=datastack`;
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
        json = await new Promise((resolve, reject) => {
          const cbName = `__frameDsCb_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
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

      if (!json || !json.ok) {
        throw new Error((json && json.error) || 'Apps Script ยังไม่ได้อัปเดตเวอร์ชัน DataStack');
      }

      const remoteItems = Array.isArray(json.items) ? json.items : [];
      if (remoteItems.length > 0) {
        setItems((prev) => {
          const byId = new Map(prev.map((x) => [x.id, x]));
          remoteItems.forEach((r) => {
            const existing = byId.get(r.id);
            byId.set(r.id, {
              ...r,
              hasLocalVideo: existing?.hasLocalVideo || false,
            });
          });
          return Array.from(byId.values()).sort(
            (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)
          );
        });
        setSyncMsg(`ซิงก์ข้อมูลจาก Google Sheets สำเร็จ (${remoteItems.length} รายการ)`);
      } else {
        setSyncMsg('เชื่อมต่อ Google Sheets สำเร็จ (ยังไม่มีข้อมูลในแท็บ DataStack)');
      }
      setShowConfig(false);
    } catch (err) {
      setSyncErr(`ซิงก์ไม่สำเร็จ: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  }, []);

  // Push upsert / delete to Google Sheets + Google Drive (if videoBase64 included)
  const pushToSheets = useCallback(
    async (payload) => {
      if (!gasUrl || !/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(gasUrl)) {
        return { ok: false, skipped: true };
      }
      try {
        const res = await fetch(gasUrl, {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ source: 'web_datastack', ...payload }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        return { ok: false, error: err.message };
      }
    },
    [gasUrl]
  );

  const handleSaveGasUrl = (e) => {
    e.preventDefault();
    const clean = urlInput.trim();
    try {
      localStorage.setItem(GAS_URL_STORAGE_KEY, clean);
    } catch {
      // ignore
    }
    sfx.lock();
    setGasUrl(clean);
    syncFromSheets(clean);
  };

  const resetForm = () => {
    setFormTitle('');
    setFormCategory('งานวิจัย');
    setCustomCategory('');
    setFormContent('');
    setFormTags('');
    setFormLinkUrl('');
    setFormVideoUrl('');
    setFormPinned(false);
    setVideoFile(null);
    setFormErr('');
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setFormErr('กรุณาใส่ชื่อเรื่อง');
      return;
    }

    setSubmitting(true);
    setFormErr('');

    const finalCategory = customCategory.trim() || formCategory || 'งานวิจัย';
    const tagsArr = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const id = uid('ds');
    const nowIso = new Date().toISOString();
    const isVideoEntry = entryMode === 'video_link' || entryMode === 'video_file';

    let finalVideoUrl = entryMode === 'video_link' ? formVideoUrl.trim() : '';
    let finalLinkUrl = formLinkUrl.trim() || finalVideoUrl;
    let driveFileId = '';
    let hasLocalVideo = false;
    let noticeAfter = '';

    try {
      let videoBase64 = '';
      if (entryMode === 'video_file' && videoFile) {
        // 1. Always persist locally in IndexedDB for instant playback
        await saveLocalVideoBlob(id, videoFile);
        hasLocalVideo = true;

        const sizeMB = videoFile.size / (1024 * 1024);
        if (gasUrl && sizeMB <= MAX_DRIVE_UPLOAD_MB) {
          videoBase64 = await fileToBase64(videoFile);
        } else if (gasUrl && sizeMB > MAX_DRIVE_UPLOAD_MB) {
          noticeAfter = `ไฟล์ขนาด ${sizeMB.toFixed(1)} MB ใหญ่กว่า ${MAX_DRIVE_UPLOAD_MB} MB — เก็บเล่นในเครื่องนี้ให้แล้ว (หากต้องการดูข้ามเครื่องแนะนำอัปลง Google Drive แล้ววางลิงก์)`;
        } else {
          noticeAfter = 'บันทึกวิดีโอลงเครื่องนี้เรียบร้อย (เชื่อม Apps Script เพื่ออัปโหลดเก็บเข้า Google Drive อัตโนมัติ)';
        }
      }

      let newItem = {
        id,
        title: formTitle.trim(),
        category: finalCategory,
        kind: isVideoEntry ? 'video' : 'note',
        content: formContent.trim(),
        tags: tagsArr,
        linkUrl: finalLinkUrl,
        videoUrl: finalVideoUrl,
        driveFileId,
        hasLocalVideo,
        videoFileName: videoFile ? videoFile.name : '',
        pinned: formPinned,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      // Sync to Google Sheets (+ upload video to Drive if under limit)
      if (gasUrl) {
        const remoteRes = await pushToSheets({
          action: 'save',
          item: newItem,
          videoBase64: videoBase64 || undefined,
          videoFileName: videoFile ? videoFile.name : undefined,
          videoMimeType: videoFile ? videoFile.type : undefined,
        });
        if (remoteRes?.ok && remoteRes.item) {
          newItem = {
            ...newItem,
            ...remoteRes.item,
            hasLocalVideo,
          };
          noticeAfter = videoBase64
            ? 'อัปโหลดคลิปขึ้น Google Drive และบันทึกข้อมูลลง Sheets เรียบร้อย!'
            : 'บันทึกข้อมูลและซิงก์ขึ้น Google Sheets เรียบร้อย!';
        } else if (!remoteRes?.skipped) {
          noticeAfter = 'บันทึกในเครื่องเรียบร้อย (ซิงก์หลังบ้านยังไม่สำเร็จ — ตรวจสอบว่าอัปเดตโค้ด LineBot.gs แล้ว)';
        }
      }

      setItems((prev) => [newItem, ...prev]);
      sfx.correct();
      if (noticeAfter) {
        setSyncMsg(noticeAfter);
      }
      resetForm();
      setShowAdd(false);
    } catch (err) {
      sfx.error();
      setFormErr(err.message || 'เกิดข้อผิดพลาดระหว่างบันทึก');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateItem = (id, patch) => {
    const nowIso = new Date().toISOString();
    let updatedRef = null;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updatedRef = { ...item, ...patch, updatedAt: nowIso };
        return updatedRef;
      })
    );
    if (updatedRef && gasUrl) {
      pushToSheets({ action: 'save', item: updatedRef });
    }
  };

  const handleDeleteItem = async (id) => {
    sfx.error();
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
    await deleteLocalVideoBlob(id);
    if (gasUrl) {
      pushToSheets({ action: 'delete', id });
    }
  };

  const handleCopyItem = async (item, e) => {
    if (e) e.stopPropagation();
    const lines = [
      item.title,
      item.content || '',
      item.linkUrl ? `Link: ${item.linkUrl}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      sfx.correct();
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      // fallback ignored
    }
  };

  // Dynamic category list (presets + custom categories from items)
  const allCategories = useMemo(() => {
    const set = new Set(PRESET_CATEGORIES);
    items.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items
      .filter((item) => {
        if (quickFilter === 'PINNED' && !item.pinned) return false;
        if (quickFilter === 'VIDEO' && item.kind !== 'video' && !item.videoUrl && !item.hasLocalVideo) return false;
        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) return false;
        if (q) {
          const hay = `${item.title} ${item.content} ${item.category} ${(item.tags || []).join(' ')} ${item.linkUrl || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
  }, [items, searchQuery, categoryFilter, quickFilter]);

  const videoCount = useMemo(
    () => items.filter((i) => i.kind === 'video' || i.videoUrl || i.hasLocalVideo).length,
    [items]
  );
  const pinnedCount = useMemo(() => items.filter((i) => i.pinned).length, [items]);

  const selectedVideoMeta = selectedItem ? parseVideoSource(selectedItem.videoUrl) : null;

  return (
    <div className="space-y-4 hud-wipe">
      {/* ==================== 1. HEADER & BACKEND SYNC BAR ==================== */}
      <section className="glass-card-gold p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/45 text-xs font-semibold text-rose-100">
              <Database className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.8} />
              <span>PERSONAL DATA STACK</span>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/12 font-mono text-xs text-slate-200">
              ทั้งหมด {items.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400/12 border border-amber-300/30 font-mono text-xs text-amber-200 inline-flex items-center gap-1">
              <Film className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>วิดีโอ {videoCount}</span>
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full font-mono text-xs inline-flex items-center gap-1 border ${
                gasUrl
                  ? 'bg-amber-400/12 border-amber-300/35 text-amber-200'
                  : 'bg-white/[0.05] border-white/10 text-slate-300'
              }`}
            >
              {gasUrl ? <Cloud className="w-3.5 h-3.5" strokeWidth={1.7} /> : <HardDrive className="w-3.5 h-3.5" strokeWidth={1.7} />}
              <span>{gasUrl ? 'เชื่อมต่อ Sheets/Drive' : 'เก็บในเครื่อง'}</span>
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
            คลังลงข้อมูลงานวิจัย & วิดีโอคลิปหลังบ้าน
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <HudButton
            variant="subtle"
            onClick={() => setShowConfig((v) => !v)}
            className="px-3 py-2 text-xs min-h-[40px]"
          >
            <Settings2 className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span>ซิงก์ Sheets/Drive</span>
          </HudButton>
          {gasUrl && (
            <HudButton
              variant="ghost"
              disabled={syncing}
              onClick={() => syncFromSheets(gasUrl)}
              className="px-3 py-2 text-xs min-h-[40px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} strokeWidth={1.7} />
              <span>{syncing ? 'กำลังดึง...' : 'ดึงข้อมูลล่าสุด'}</span>
            </HudButton>
          )}
          <HudButton
            variant="solid"
            onClick={() => {
              resetForm();
              setShowAdd(true);
            }}
            className="px-4 py-2 text-xs min-h-[42px]"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>ลงข้อมูล / คลิปใหม่</span>
          </HudButton>
        </div>
      </section>

      {/* Google Sheets & Drive Sync Config Panel */}
      {showConfig && (
        <section className="hud-panel p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-200">
              เชื่อม Google Sheets (แท็บ DataStack) + Google Drive (โฟลเดอร์ FRAME_DataStack_Videos)
            </span>
            <span className="text-slate-400">ใช้ลิงก์ Apps Script ตัวเดียวกับหน้าการเงินได้เลย</span>
          </div>
          <form onSubmit={handleSaveGasUrl} className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus-within:border-amber-300/60">
              <Link2 className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={1.7} />
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="วางลิงก์ Web App จาก Apps Script (https://script.google.com/macros/s/.../exec)"
                className="w-full bg-transparent text-xs font-mono text-white focus:outline-none"
              />
            </div>
            <HudButton type="submit" variant="solid" className="px-4 py-2.5 text-xs min-h-[42px] shrink-0">
              <Cloud className="w-4 h-4" strokeWidth={1.7} />
              <span>บันทึก & ซิงก์</span>
            </HudButton>
          </form>
        </section>
      )}

      {syncMsg && (
        <div className="px-4 py-2.5 rounded-2xl border border-amber-300/35 bg-amber-400/10 text-xs text-amber-100 flex items-center justify-between gap-2">
          <span>{syncMsg}</span>
          <button type="button" onClick={() => setSyncMsg('')} className="text-amber-200 hover:text-white">
            <X className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>
      )}

      {syncErr && (
        <div className="px-4 py-2.5 rounded-2xl border border-rose-500/45 bg-rose-500/12 text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" strokeWidth={1.8} />
          <span>{syncErr}</span>
        </div>
      )}

      {/* ==================== 2. SEARCH + QUICK & CATEGORY FILTERS ==================== */}
      <section className="hud-panel p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-black/55 border border-white/15 focus-within:border-amber-300/60">
            <Search className="w-4 h-4 text-amber-300 shrink-0" strokeWidth={1.8} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาข้อมูลที่เก็บไว้ (พิมพ์ชื่อเรื่อง, คำในโน้ต, หรือแท็ก)..."
              className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="ล้างคำค้นหา"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" strokeWidth={1.7} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {[
              { id: 'ALL', label: 'ทั้งหมด' },
              { id: 'PINNED', label: `ปักหมุด (${pinnedCount})` },
              { id: 'VIDEO', label: `วิดีโอ (${videoCount})` },
            ].map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setQuickFilter(q.id);
                }}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                  quickFilter === q.id
                    ? 'hud-btn-solid'
                    : 'border-white/12 bg-white/[0.04] text-slate-200 hover:text-white'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {allCategories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  sfx.click();
                  setCategoryFilter(cat);
                }}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-rose-500/25 border-amber-300/60 text-white'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? 'ทุกหมวดหมู่' : cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== 3. DATA STACK VISUAL CARD GRID ==================== */}
      {filteredItems.length === 0 ? (
        <section className="hud-panel p-10 text-center space-y-3">
          <Database className="w-8 h-8 text-amber-300 mx-auto" strokeWidth={1.6} />
          <div className="text-sm font-bold text-white">ไม่พบข้อมูลที่ตรงกับคำค้นหา</div>
          <p className="text-xs text-slate-400">
            กดปุ่ม "ลงข้อมูล / คลิปใหม่" เพื่อบันทึกโน้ตงานวิจัย ลิงก์ หรือไฟล์วิดีโอเข้าคลังได้เลย
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const vMeta = parseVideoSource(item.videoUrl);
            const isVideo = item.kind === 'video' || !!vMeta || item.hasLocalVideo;

            return (
              <article
                key={item.id}
                onClick={() => {
                  sfx.click();
                  setSelectedId(item.id);
                }}
                className="group hud-panel overflow-hidden flex flex-col justify-between cursor-pointer hover:border-amber-300/50 transition-all"
              >
                <div>
                  {/* Video Preview Header for Video Cards */}
                  {isVideo && (
                    <div className="relative aspect-video w-full bg-[#09080f] overflow-hidden border-b border-white/10 flex items-center justify-center">
                      {vMeta?.thumbnail ? (
                        <img
                          src={vMeta.thumbnail}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover opacity-80 group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1d0c14] via-[#0c0a12] to-[#17120a] p-4 text-center">
                          <Film className="w-8 h-8 text-amber-300/80 mb-1.5" strokeWidth={1.6} />
                          <span className="text-xs font-mono text-slate-300 truncate max-w-full">
                            {item.videoFileName || vMeta?.label || 'วิดีโอคลิป'}
                          </span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08070d]/85 via-transparent to-transparent" />
                      <div className="absolute w-12 h-12 rounded-full bg-[#be123c]/90 border border-amber-200/70 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-white ml-0.5" strokeWidth={1.8} />
                      </div>
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-black/80 border border-amber-300/40 font-mono text-[11px] text-amber-200">
                        {item.driveFileId
                          ? 'Google Drive'
                          : vMeta?.label || (item.hasLocalVideo ? 'ไฟล์ในเครื่อง' : 'วิดีโอ')}
                      </span>
                    </div>
                  )}

                  {/* Card Body */}
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] font-semibold text-amber-200">
                        {isVideo ? (
                          <Film className="w-3 h-3 text-rose-400" strokeWidth={1.8} />
                        ) : (
                          <FileText className="w-3 h-3 text-amber-300" strokeWidth={1.8} />
                        )}
                        <span>{item.category}</span>
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={item.pinned ? 'เอาปักหมุดออก' : 'ปักหมุด'}
                          onClick={(e) => {
                            e.stopPropagation();
                            sfx.click();
                            handleUpdateItem(item.id, { pinned: !item.pinned });
                          }}
                          className={`p-1.5 rounded-lg transition-colors ${
                            item.pinned
                              ? 'text-amber-300 bg-amber-400/15'
                              : 'text-slate-400 hover:text-white'
                          }`}
                          title={item.pinned ? 'ปักหมุดอยู่' : 'ปักหมุด'}
                        >
                          <Pin className="w-3.5 h-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white line-clamp-2 leading-snug group-hover:text-amber-200 transition-colors">
                      {item.title}
                    </h3>

                    {item.content && (
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-3 whitespace-pre-line">
                        {item.content}
                      </p>
                    )}

                    {(item.tags || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {item.tags.slice(0, 4).map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/12 border border-rose-400/25 text-[11px] text-rose-200"
                          >
                            <Tag className="w-2.5 h-2.5" strokeWidth={1.8} />
                            <span>{t}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-4 py-3 border-t border-white/[0.07] flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[11px] text-slate-400">
                    {formatThaiDateTime(item.updatedAt || item.createdAt)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleCopyItem(item, e)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 text-xs inline-flex items-center gap-1 min-h-[34px]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-amber-300" strokeWidth={2} />
                          <span className="text-amber-200">คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.7} />
                          <span>คัดลอก</span>
                        </>
                      )}
                    </button>

                    <span className="px-2.5 py-1.5 rounded-lg hud-btn text-xs font-semibold min-h-[34px] inline-flex items-center">
                      {isVideo ? 'เล่นคลิป' : 'เปิดดู'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== 4. ADD / UPLOAD ENTRY MODAL (PORTAL z-[100]) ==================== */}
      {showAdd &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
            onClick={() => !submitting && setShowAdd(false)}
          >
            <form
              onSubmit={handleAddEntry}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl max-h-[90vh] overflow-y-auto glass-card-gold hud-wipe p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-base font-bold text-white">ลงข้อมูล / วิดีโอคลิปเข้า Data Stack</h3>
                  <p className="text-xs text-slate-400">
                    เก็บลงคลังพร้อมค้นหาทันที {gasUrl ? '· ซิงก์ขึ้น Google Sheets/Drive อัตโนมัติ' : '· เก็บในเครื่อง'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  aria-label="ปิดหน้าต่าง"
                  onClick={() => setShowAdd(false)}
                  className="w-9 h-9 rounded-xl border border-white/15 bg-white/[0.05] text-slate-300 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              {/* 3 Clear Entry Mode Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'note', label: 'โน้ต / ข้อมูล', icon: FileText },
                  { id: 'video_link', label: 'ลิงก์วิดีโอ', icon: Link2 },
                  { id: 'video_file', label: 'อัปโหลดคลิป', icon: Upload },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = entryMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setEntryMode(m.id);
                        if (m.id !== 'note' && formCategory === 'งานวิจัย') {
                          // keep งานวิจัย or let user pick freely
                        }
                      }}
                      className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                        active
                          ? 'hud-btn-solid'
                          : 'border-white/12 bg-black/45 text-slate-200 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-200">ชื่อเรื่อง / หัวข้อข้อมูล *</label>
                <input
                  required
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="เช่น คลิปสัมภาษณ์กลุ่มตัวอย่าง #1 หรือ สรุปข้อมูลบทที่ 2"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none text-sm text-white"
                />
              </div>

              {/* Category + Optional Custom Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">หมวดหมู่</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 text-sm text-white"
                  >
                    {PRESET_CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-[#0a0910]">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-200">หรือตั้งหมวดใหม่เอง</label>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder="เว้นว่างหากใช้หมวดด้านซ้าย"
                    className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none text-sm text-white"
                  />
                </div>
              </div>

              {/* Video Link Input */}
              {entryMode === 'video_link' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-amber-200">
                    วางลิงก์วิดีโอ (YouTube / Google Drive / ลิงก์ .mp4) *
                  </label>
                  <input
                    required
                    type="url"
                    value={formVideoUrl}
                    onChange={(e) => setFormVideoUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/.../view หรือ https://youtu.be/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-amber-300/40 focus:border-amber-300 focus:outline-none font-mono text-xs text-white"
                  />
                  <p className="text-[11px] text-slate-400">
                    ถ้าเป็นคลิป Google Drive ให้ตั้งแชร์ไฟล์เป็น "ทุกคนที่มีลิงก์ดูได้" เพื่อให้ฝังเล่นบนเว็บได้ทันที
                  </p>
                </div>
              )}

              {/* Video File Picker */}
              {entryMode === 'video_file' && (
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-amber-200 block">
                    เลือกไฟล์วิดีโอคลิปจากเครื่อง (.mp4, .mov, .webm) *
                  </label>
                  <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border border-dashed border-amber-300/45 bg-black/45 hover:bg-black/60 cursor-pointer transition-colors text-center">
                    <Upload className="w-6 h-6 text-amber-300" strokeWidth={1.7} />
                    <span className="text-xs font-semibold text-white">
                      {videoFile
                        ? `${videoFile.name} (${(videoFile.size / (1024 * 1024)).toFixed(1)} MB)`
                        : 'แตะเพื่อเลือกไฟล์วิดีโอจากเครื่อง / iPad'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      เก็บเล่นในเครื่องได้ทันที · ไฟล์ไม่เกิน {MAX_DRIVE_UPLOAD_MB} MB จะอัปเข้า Google Drive ให้อัตโนมัติเมื่อเชื่อม Apps Script
                    </span>
                    <input
                      type="file"
                      accept="video/*"
                      required={!videoFile}
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                  </label>

                  {videoPreviewUrl && (
                    <video
                      src={videoPreviewUrl}
                      controls
                      playsInline
                      className="w-full max-h-52 rounded-xl border border-white/15 bg-black"
                    />
                  )}
                </div>
              )}

              {/* Notes / Content */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-200">รายละเอียด / โน้ตสรุป / ข้อมูลที่จะดึงมาใช้</label>
                <textarea
                  rows={4}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="พิมพ์สรุปประเด็นสำคัญ ตัวเลข แหล่งอ้างอิง หรือรายละเอียดคลิป..."
                  className="w-full p-3 rounded-xl bg-black/60 border border-white/15 focus:border-amber-300/60 focus:outline-none text-xs sm:text-sm text-white leading-relaxed"
                />
              </div>

              {/* Optional Reference Link (for note mode) + Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {entryMode === 'note' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-200">ลิงก์อ้างอิง (ถ้ามี)</label>
                    <input
                      type="url"
                      value={formLinkUrl}
                      onChange={(e) => setFormLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 font-mono text-xs text-white"
                    />
                  </div>
                )}
                <div className={`space-y-1.5 ${entryMode !== 'note' ? 'sm:col-span-2' : ''}`}>
                  <label className="text-xs font-semibold text-slate-200">แท็กสำหรับค้นหา (คั่นด้วยลูกน้ำ ,)</label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="เช่น สัมภาษณ์, บทที่ 2, แหล่งข้อมูล"
                    className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formPinned}
                  onChange={(e) => setFormPinned(e.target.checked)}
                  className="accent-[#ff2e4c] w-4 h-4"
                />
                <span>ปักหมุดไว้บนสุดเพื่อหยิบใช้ไว</span>
              </label>

              {formErr && <div className="text-xs font-semibold text-rose-400">{formErr}</div>}

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <HudButton
                  variant="subtle"
                  disabled={submitting}
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 min-h-[42px]"
                >
                  ยกเลิก
                </HudButton>
                <HudButton type="submit" variant="solid" disabled={submitting} className="px-5 py-2 min-h-[42px]">
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.8} />
                      <span>กำลังบันทึก...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" strokeWidth={2} />
                      <span>บันทึกเข้าคลัง</span>
                    </>
                  )}
                </HudButton>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* ==================== 5. VIEWER / VIDEO PLAYER / EDITOR MODAL (PORTAL z-[100]) ==================== */}
      {selectedItem &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
            onClick={() => setSelectedId(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] flex flex-col glass-card-gold hud-wipe overflow-hidden"
            >
              {/* Header */}
              <div className="shrink-0 px-5 py-4 border-b border-white/10 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-400/15 border border-amber-300/35 text-[11px] font-semibold text-amber-200">
                      {selectedItem.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {formatThaiDateTime(selectedItem.updatedAt || selectedItem.createdAt)}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    {selectedItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="ปิดหน้าต่างข้อมูล"
                  onClick={() => setSelectedId(null)}
                  className="shrink-0 w-9 h-9 rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" strokeWidth={1.8} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {/* Embedded Video Player (Local IndexedDB OR YouTube/Drive/Direct URL) */}
                {localVideoObjectUrl ? (
                  <video
                    src={localVideoObjectUrl}
                    controls
                    playsInline
                    className="w-full aspect-video rounded-xl border border-white/15 bg-black"
                  />
                ) : selectedVideoMeta?.provider === 'youtube' || selectedVideoMeta?.provider === 'drive' ? (
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/15 bg-black">
                    <iframe
                      className="w-full h-full"
                      src={selectedVideoMeta.embedUrl}
                      title={selectedItem.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : selectedVideoMeta?.provider === 'direct' ? (
                  <video
                    src={selectedVideoMeta.embedUrl}
                    controls
                    playsInline
                    className="w-full aspect-video rounded-xl border border-white/15 bg-black"
                  />
                ) : null}

                {/* Editable Notes (Auto-save) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-200">เนื้อหา / โน้ตสรุป (แก้ไขแล้วบันทึกอัตโนมัติ)</span>
                    <button
                      type="button"
                      onClick={(e) => handleCopyItem(selectedItem, e)}
                      className="inline-flex items-center gap-1 text-amber-200 hover:text-white font-semibold"
                    >
                      {copiedId === selectedItem.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>คัดลอกแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.7} />
                          <span>คัดลอกทั้งหมด</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    value={selectedItem.content || ''}
                    onChange={(e) => handleUpdateItem(selectedItem.id, { content: e.target.value })}
                    placeholder="จดรายละเอียดเพิ่มเติม..."
                    className="w-full p-3.5 rounded-xl bg-black/55 border border-white/15 focus:border-amber-300/60 focus:outline-none text-xs sm:text-sm text-slate-100 leading-relaxed"
                  />
                </div>

                {/* External Link */}
                {(selectedItem.linkUrl || selectedItem.videoUrl) && (
                  <a
                    href={selectedItem.linkUrl || selectedItem.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:text-white"
                  >
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>เปิดลิงก์ต้นฉบับภายนอก</span>
                  </a>
                )}
              </div>

              {/* Sticky Footer */}
              <div className="shrink-0 px-5 py-3.5 border-t border-white/10 bg-[#08070d] flex items-center justify-between gap-2">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setConfirmDelete(true);
                    }}
                    className="px-3 py-2 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>ลบรายการ</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(selectedItem.id)}
                      className="px-3 py-2 rounded-xl bg-[#be123c] text-white text-xs font-bold min-h-[40px]"
                    >
                      ยืนยันลบ
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2.5 py-2 rounded-xl border border-white/15 bg-white/[0.05] text-slate-200 text-xs min-h-[40px]"
                    >
                      ยกเลิก
                    </button>
                  </div>
                )}

                <HudButton
                  variant="solid"
                  onClick={() => setSelectedId(null)}
                  className="px-4 py-2 text-xs min-h-[40px]"
                >
                  <span>เสร็จสิ้น</span>
                </HudButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
