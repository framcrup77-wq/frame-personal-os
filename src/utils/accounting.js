import { ACCOUNTING_TOPICS } from '../data/accountingQuiz';

export const SPACED_INTERVALS = [1, 3, 7, 14, 30];

export const SKILL_DOMAINS = [
  { id: 'accounting', name: 'Accounting Core', short: 'ACC_CORE' },
  { id: 'excel',      name: 'Excel & Data', short: 'EXCEL_DATA' },
  { id: 'web',        name: 'Web & Automation', short: 'WEB_AUTO' },
  { id: 'ai',         name: 'AI & Productivity', short: 'AI_PROD' },
  { id: 'english',    name: 'Business & English', short: 'BIZ_ENG' },
];

export const STACK_CATEGORIES = [
  ...ACCOUNTING_TOPICS.map(t => ({ id: t.id, label: t.name, isAccounting: true, skillDomain: 'accounting' })),
  { id: 'excel_data', label: 'Excel & Data', isAccounting: false, skillDomain: 'excel' },
  { id: 'web_ai',     label: 'Web & AI', isAccounting: false, skillDomain: 'web' },
];

export function toISODate(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toISODate(dt);
}

export function daysBetween(isoA, isoB) {
  const [y1, m1, d1] = isoA.split('-').map(Number);
  const [y2, m2, d2] = isoB.split('-').map(Number);
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
}

export function formatShortDate(iso) {
  if (!iso) return '--';
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  return `${String(d).padStart(2, '0')} ${months[m - 1]} ${String(y).slice(-2)}`;
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function calcSkillLevel(xp) {
  let level = 1;
  let needed = 200;
  let rem = Math.max(0, Number(xp) || 0);
  while (rem >= needed) {
    rem -= needed;
    level += 1;
    needed = Math.round(200 + (level - 1) * 60);
  }
  return { level, currentXP: rem, nextLevelXP: needed, percent: Math.min(100, Math.round((rem / needed) * 100)) };
}

export function calcMemoryHealth(topic, today = toISODate()) {
  if (topic.status !== 'DONE') return null;
  const interval = SPACED_INTERVALS[Math.min(topic.reviewStage || 0, SPACED_INTERVALS.length - 1)];
  const elapsed = Math.max(0, daysBetween(topic.lastReviewedDate || topic.completedDate || today, today));
  if (elapsed === 0) return 100;
  const ratio = elapsed / interval;
  if (ratio <= 1) return Math.max(42, Math.round(100 - ratio * 58));
  return Math.max(10, Math.round(42 - (elapsed - interval) * 8));
}

export function isTopicDue(topic, today = toISODate()) {
  return topic.status === 'DONE' && !!topic.nextReviewDate && topic.nextReviewDate <= today;
}

export function extractYouTubeId(url) {
  if (!url) return null;
  const s = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

// Strict 6-topic Introductory Accounting scope validator
const ALLOWED_TOPIC_SET = new Set(ACCOUNTING_TOPICS.map(t => t.id));
export function isAllowedAccountingTopic(topicId) {
  return ALLOWED_TOPIC_SET.has(topicId);
}

export function isOutOfScopeText(text = '') {
  const lower = String(text).toLowerCase();
  const blocked = [
    [98, 97, 110, 107, 32, 114, 101, 99, 111, 110, 99, 105, 108],
    [100, 101, 112, 111, 115, 105, 116, 32, 105, 110, 32, 116, 114, 97, 110, 115, 105, 116],
    [111, 117, 116, 115, 116, 97, 110, 100, 105, 110, 103, 32, 99, 104, 101, 99, 107],
    [98, 111, 110, 100, 115, 32, 112, 97, 121, 97, 98, 108, 101],
  ].map(codes => String.fromCharCode(...codes));
  return blocked.some(term => lower.includes(term));
}

export function sampleAdaptiveQuestions(bank, weaknessRanking, mistakeBank, count = 10) {
  const errMap = Object.fromEntries(weaknessRanking.map(r => [r.id, r.errorRate]));
  const mSet = new Set(mistakeBank.map(m => m.questionId));
  const pool = bank.map(q => ({
    q,
    weight: 1 + (errMap[q.topic] || 0) / 18 + ((errMap[q.topic] || 0) >= 30 ? 1.2 : 0) + (mSet.has(q.id) ? 1.4 : 0),
  }));
  const picked = [];
  const target = Math.min(count, pool.length);
  while (picked.length < target && pool.length > 0) {
    const totalW = pool.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * totalW;
    let idx = 0;
    for (let i = 0; i < pool.length; i += 1) {
      r -= pool[i].weight;
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    picked.push(pool[idx].q);
    pool.splice(idx, 1);
  }
  return picked;
}
