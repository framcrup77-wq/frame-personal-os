import React, { useState, useMemo, useEffect } from 'react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { ChevronDown, ChevronUp, Plus, Check, X, Play, Trash2 } from 'lucide-react';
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
import { HudButton, HudPanel, SegmentedMeter } from './HudPrimitives';
import { sfx } from '../utils/sfx';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip);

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
}) {
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newForm, setNewForm] = useState({ title: '', category: 'adjusting_entries', status: 'DOING' });
  const [addErr, setAddErr] = useState('');

  const today = toISODate();
  const weakMap = useMemo(
    () => Object.fromEntries(weaknessRanking.map(r => [r.id, r])),
    [weaknessRanking]
  );

  // 5-Axis Radar Chart Data (Black Clover Anti-Magic Crimson + Gold)
  const radarData = useMemo(() => ({
    labels: SKILL_DOMAINS.map(d => d.short),
    datasets: [
      {
        label: 'ระดับสกิล',
        data: SKILL_DOMAINS.map(d => Math.min(100, Math.max(15, Math.round(((skills[d.id] || 0) / 1000) * 100)))),
        backgroundColor: 'rgba(255, 46, 76, 0.22)',
        borderColor: '#ff2e4c',
        borderWidth: 2,
        pointBackgroundColor: '#e8be5a',
        pointBorderColor: '#06060a',
        pointRadius: 4,
      },
    ],
  }), [skills]);

  const radarOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 240 },
    plugins: {
      legend: { display: false },
      tooltip: {
        cornerRadius: 10,
        backgroundColor: 'rgba(12, 10, 16, 0.95)',
        borderColor: '#ff2e4c',
        borderWidth: 1,
        titleFont: { family: 'Chakra Petch', size: 11 },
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
  }), []);

  // 90-Day Heatmap Grid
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

  const filteredTopics = useMemo(() => {
    return learningTopics.filter(t => (statusFilter === 'ALL' ? true : t.status === statusFilter));
  }, [learningTopics, statusFilter]);

  const selectedTopic = useMemo(
    () => learningTopics.find(t => t.id === selectedId) || null,
    [learningTopics, selectedId]
  );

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
      setAddErr('ERR: OUT_OF_SCOPE');
      return;
    }
    sfx.correct();
    setNewForm({ title: '', category: 'adjusting_entries', status: 'DOING' });
    setAddErr('');
    setShowAdd(false);
  };

  const drawerVideoId = selectedTopic ? extractYouTubeId(selectedTopic.youtubeUrl) : null;

  const STATUS_LABELS = {
    ALL: 'ทั้งหมด',
    TODO: 'ยังไม่เรียน',
    DOING: 'กำลังเรียน',
    DONE: 'เรียนแล้ว',
  };

  return (
    <div className="space-y-4 hud-wipe">
      {/* Header + Telemetry Toggle */}
      <div className="hud-panel hud-brackets px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm sm:text-base font-bold hud-text">
            คลังบทเรียน & สกิล (Skill & Learning Stack)
          </h2>
          <p className="text-[11px] text-zinc-400">แตะที่หัวข้อเรียนเพื่อเปิดดูโน้ตส่วนตัวและคลิป YouTube</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <HudButton variant="subtle" onClick={() => setShowTelemetry(v => !v)} className="px-3 py-2 text-xs min-h-[40px]">
            {showTelemetry ? <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} /> : <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />}
            <span>{showTelemetry ? 'ซ่อนกราฟ' : 'แสดงกราฟ'}</span>
          </HudButton>
          {onOpenRecommendedSkills && (
            <HudButton variant="ghost" onClick={onOpenRecommendedSkills} className="px-3 py-2 text-xs min-h-[40px]">
              <span>สกิลแนะนำ</span>
            </HudButton>
          )}
          <HudButton variant="solid" onClick={() => setShowAdd(true)} className="px-3.5 py-2 text-xs min-h-[40px]">
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>เพิ่มหัวข้อเรียน</span>
          </HudButton>
        </div>
      </div>

      {/* Collapsible Telemetry: Angular Radar + 90-Day Heatmap */}
      {showTelemetry && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 hud-wipe">
          <HudPanel tag="กราฟสมดุลสกิล (5 ด้าน)" rightTag="SKILL RADAR" className="lg:col-span-5">
            <div className="h-56 w-full">
              <Radar data={radarData} options={radarOptions} />
            </div>
          </HudPanel>

          <HudPanel tag="สถิติความสม่ำเสมอ (90 วันล่าสุด)" rightTag={`เข้าเรียน ${heatmapDays.filter(d => d.count > 0).length}/90 วัน`} className="lg:col-span-7 flex flex-col justify-between">
            <div className="overflow-x-auto py-2">
              <div className="grid grid-flow-col grid-rows-7 gap-1 min-w-[480px]">
                {heatmapDays.map(d => (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.count} กิจกรรม`}
                    className={`w-3.5 h-3.5 heat-${d.lv}`}
                  />
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
              <span>ความเข้มสีตามจำนวนกิจกรรมแต่ละวัน</span>
              <div className="flex items-center gap-1 font-mono text-[10px]">
                <span>น้อย</span>
                {[0, 1, 2, 3, 4].map(l => <span key={l} className={`w-2.5 h-2.5 inline-block heat-${l}`} />)}
                <span>มาก</span>
              </div>
            </div>
          </HudPanel>
        </div>
      )}

      {/* Slim Single-Line Learning Stack */}
      <HudPanel
        tag="รายการบทเรียน (แตะแถวเพื่อจดโน้ต / ดูคลิป)"
        rightTag={`${filteredTopics.length} หัวข้อ`}
      >
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {['ALL', 'TODO', 'DOING', 'DONE'].map(st => (
            <button
              key={st}
              type="button"
              onClick={() => { sfx.click(); setStatusFilter(st); }}
              className={`px-3 py-1.5 text-xs border ${
                statusFilter === st ? 'hud-btn-solid' : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white'
              }`}
            >
              {STATUS_LABELS[st]}
            </button>
          ))}
        </div>

        <div className="divide-y divide-white/[0.06] border border-white/[0.08]">
          {filteredTopics.map(topic => {
            const cat = STACK_CATEGORIES.find(c => c.id === topic.category);
            const mem = calcMemoryHealth(topic, today);
            const due = isTopicDue(topic, today);
            const weak = weakMap[topic.category];
            const needsWeakReview = !!(weak && weak.attempted >= 3 && weak.errorRate >= 30 && topic.status !== 'TODO');

            return (
              <div
                key={topic.id}
                onClick={() => { sfx.click(); setSelectedId(topic.id); }}
                className="px-3.5 py-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-black/25 hover:bg-white/[0.05] cursor-pointer transition-colors duration-150"
              >
                {/* Title */}
                <div className="md:col-span-5 flex items-center gap-2 min-w-0">
                  <span className={`w-2 h-2 shrink-0 ${topic.status === 'DONE' ? 'hud-bg' : topic.status === 'DOING' ? 'bg-[#f5a623]' : 'bg-zinc-600'}`} />
                  <span className="text-xs sm:text-sm font-medium text-zinc-100 truncate">{topic.title}</span>
                </div>

                {/* Category Tag */}
                <div className="md:col-span-2 text-[11px] text-zinc-400 truncate">
                  {cat?.label || topic.category}
                </div>

                {/* Memory Health % LED Bar */}
                <div className="md:col-span-2 flex items-center gap-2">
                  {topic.status === 'DONE' ? (
                    <>
                      <SegmentedMeter
                        percent={mem}
                        segments={10}
                        tone={needsWeakReview || mem < 45 ? 'crimson' : 'accent'}
                      />
                      <span className="font-mono text-[11px] text-zinc-300 tabular-nums">{mem}%</span>
                    </>
                  ) : (
                    <span className="text-[11px] text-zinc-400">{STATUS_LABELS[topic.status] || topic.status}</span>
                  )}
                </div>

                {/* Next Review / Due / Weakness Flag */}
                <div className="md:col-span-2 text-[11px]">
                  {needsWeakReview ? (
                    <span className="text-[#ff3b5c] font-bold">ควรทบทวน (ผิด {weak.errorRate}%)</span>
                  ) : due ? (
                    <span className="text-[#f5a623] font-bold">ถึงรอบทบทวนวันนี้</span>
                  ) : topic.nextReviewDate ? (
                    <span className="text-zinc-400">ทบทวน: {formatShortDate(topic.nextReviewDate)}</span>
                  ) : (
                    <span className="text-zinc-600">-</span>
                  )}
                </div>

                {/* Quick Review Action */}
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sfx.correct();
                      onReviewTopic(topic.id);
                    }}
                    className="px-2.5 py-1 hud-btn text-[11px] inline-flex items-center gap-1"
                    title="กดทบทวนแล้ว (+20 XP)"
                  >
                    <Check className="w-3 h-3" strokeWidth={1.5} />
                    <span>ทบทวน</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </HudPanel>

      {/* ================= RIGHT SLIDE-OVER DRAWER (Notes + Status + Integrated YouTube Module) ================= */}
      {selectedTopic && (
        <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex justify-end" onClick={() => setSelectedId(null)}>
          <div
            className="w-full max-w-lg h-full overflow-y-auto hud-panel border-l hud-drawer-in p-6 flex flex-col justify-between bg-[#050b16]/98"
            style={{ borderColor: 'var(--hud-border)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-3 pt-1 pb-3 border-b border-white/10">
                <div>
                  <span className="font-mono text-[10px] tracking-widest hud-text uppercase">
                    TOPIC_DRAWER // LV.{calcSkillLevel(selectedTopic.xp || 0).level} ({selectedTopic.xp || 0} XP)
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">{selectedTopic.title}</h3>
                </div>
                <button
                  type="button"
                  aria-label="Close topic drawer"
                  onClick={() => { sfx.click(); setSelectedId(null); }}
                  className="shrink-0 p-2 border border-white/20 bg-white/[0.04] text-zinc-300 hover:text-white hover:border-[#00d8ff]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Status Switcher */}
              <div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase mb-1.5">STATUS // SPACED_REPETITION</div>
                <div className="grid grid-cols-3 gap-2">
                  {['TODO', 'DOING', 'DONE'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => { sfx.click(); onUpdateTopic(selectedTopic.id, { status: st }); }}
                      className={`py-1.5 font-mono text-xs border ${selectedTopic.status === st ? 'hud-btn-solid' : 'border-white/15 bg-black/40 text-zinc-400 hover:text-white'}`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto-saved Personal Notes */}
              <div>
                <div className="font-mono text-[10px] text-zinc-400 uppercase mb-1.5">NOTES // AUTO_SAVE</div>
                <textarea
                  rows={4}
                  value={selectedTopic.notes || ''}
                  onChange={e => onUpdateTopic(selectedTopic.id, { notes: e.target.value })}
                  placeholder="> Log key debit/credit rules or summary..."
                  className="w-full p-3 bg-black/60 border border-white/15 focus:border-[#00d8ff] focus:outline-none text-xs text-zinc-100 leading-relaxed"
                />
              </div>

              {/* Integrated YouTube Study Module */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                  <span className="hud-text">YOUTUBE_STUDY_MODULE</span>
                  {selectedTopic.youtubeWatched && <span className="text-[#00f0ff]">[WATCHED // +30 XP]</span>}
                </div>
                <input
                  type="text"
                  value={selectedTopic.youtubeUrl || ''}
                  onChange={e => onUpdateTopic(selectedTopic.id, { youtubeUrl: e.target.value, youtubeWatched: false })}
                  placeholder="Paste youtube.com or youtu.be URL..."
                  className="w-full px-3 py-2 bg-black/60 border border-white/15 focus:border-[#00d8ff] focus:outline-none font-mono text-xs text-white"
                />

                {drawerVideoId && (
                  <div className="space-y-2.5">
                    <div className="aspect-video w-full border border-white/15 bg-black overflow-hidden">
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
                      <span className="font-mono text-[10px] text-zinc-400">VID_ID: {drawerVideoId}</span>
                      <HudButton
                        variant="solid"
                        disabled={selectedTopic.youtubeWatched}
                        onClick={() => {
                          sfx.correct();
                          onMarkVideoWatched(selectedTopic.id);
                        }}
                        className="px-3 py-1.5"
                      >
                        <Play className="w-3 h-3" strokeWidth={1.5} />
                        <span>{selectedTopic.youtubeWatched ? 'WATCHED' : 'MARK WATCHED +30 XP'}</span>
                      </HudButton>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-white/10 flex items-center justify-between">
              <HudButton
                variant="crimson"
                onClick={() => {
                  onDeleteTopic(selectedTopic.id);
                  setSelectedId(null);
                }}
                className="px-3 py-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>DELETE</span>
              </HudButton>
              <HudButton
                variant="solid"
                onClick={() => {
                  sfx.correct();
                  onReviewTopic(selectedTopic.id);
                }}
                className="px-4 py-1.5"
              >
                <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>LOG REVIEW (+20 XP)</span>
              </HudButton>
            </div>
          </div>
        </div>
      )}

      {/* Add Topic Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <form
            onSubmit={handleCreateTopic}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md hud-panel hud-brackets hud-wipe p-5 space-y-3 font-mono text-xs"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/10">
              <span className="hud-text font-bold">ADD_TOPIC // STACK</span>
              <button type="button" onClick={() => setShowAdd(false)} className="text-zinc-400 hover:text-white"><X className="w-4 h-4" strokeWidth={1.5} /></button>
            </div>
            <input
              required
              placeholder="Topic title..."
              value={newForm.title}
              onChange={e => setNewForm({ ...newForm, title: e.target.value })}
              className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white font-sans"
            />
            <select
              value={newForm.category}
              onChange={e => setNewForm({ ...newForm, category: e.target.value })}
              className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white"
            >
              {STACK_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <select
              value={newForm.status}
              onChange={e => setNewForm({ ...newForm, status: e.target.value })}
              className="w-full px-3 py-2 bg-black/60 border border-white/15 text-white"
            >
              <option value="TODO">TODO</option>
              <option value="DOING">DOING</option>
              <option value="DONE">DONE (START SR)</option>
            </select>
            {addErr && <div className="text-[#ff3b5c]">{addErr}</div>}
            <div className="flex justify-end gap-2 pt-2">
              <HudButton variant="subtle" onClick={() => setShowAdd(false)}>CANCEL</HudButton>
              <HudButton type="submit" variant="solid">COMMIT</HudButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
