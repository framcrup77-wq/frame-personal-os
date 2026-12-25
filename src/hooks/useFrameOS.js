import { useState, useEffect, useMemo, useCallback } from 'react';
import { createInitialState, STORAGE_KEY } from '../data/initialState';
import { ACCOUNTING_TOPICS } from '../data/accountingQuiz';
import {
  toISODate,
  addDays,
  uid,
  SPACED_INTERVALS,
  STACK_CATEGORIES,
  calcMemoryHealth,
  isTopicDue,
  isAllowedAccountingTopic,
  isOutOfScopeText,
} from '../utils/accounting';
import { sfx } from '../utils/sfx';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.profile || !Array.isArray(parsed.quizBank)) {
      return createInitialState();
    }
    const today = toISODate();
    if (parsed.profile.dailyQuizDate !== today) {
      parsed.profile.dailyQuizDate = today;
      parsed.profile.dailyQuizCountToday = 0;
    }
    ACCOUNTING_TOPICS.forEach(t => {
      if (!parsed.weaknessStats) parsed.weaknessStats = {};
      if (!parsed.weaknessStats[t.id]) {
        parsed.weaknessStats[t.id] = { attempted: 0, correct: 0, wrong: 0 };
      }
    });
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function useFrameOS() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    sfx.setEnabled(state.sfxEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const weaknessRanking = useMemo(() => {
    return ACCOUNTING_TOPICS.map(t => {
      const st = state.weaknessStats?.[t.id] || { attempted: 0, correct: 0, wrong: 0 };
      const errorRate = st.attempted > 0 ? Math.round((st.wrong / st.attempted) * 100) : 0;
      const accuracy = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 100;
      return { ...t, ...st, errorRate, accuracy };
    }).sort((a, b) => b.errorRate - a.errorRate || b.wrong - a.wrong);
  }, [state.weaknessStats]);

  const overallAccuracy = useMemo(() => {
    const totals = weaknessRanking.reduce(
      (acc, r) => ({ attempted: acc.attempted + r.attempted, correct: acc.correct + r.correct }),
      { attempted: 0, correct: 0 }
    );
    const pct = totals.attempted > 0 ? Math.round((totals.correct / totals.attempted) * 100) : 0;
    return { ...totals, percent: pct };
  }, [weaknessRanking]);

  const topWeakness = useMemo(() => weaknessRanking.find(r => r.wrong > 0) || null, [weaknessRanking]);

  const dueQueue = useMemo(() => {
    const today = toISODate();
    const wMap = Object.fromEntries(weaknessRanking.map(r => [r.id, r]));
    return state.learningTopics
      .map(topic => {
        const dueDate = isTopicDue(topic, today);
        const w = wMap[topic.category];
        const dueWeakness = !!(w && w.attempted >= 3 && w.errorRate >= 30 && topic.status !== 'TODO');
        return {
          topic,
          dueDate,
          dueWeakness,
          errorRate: w ? w.errorRate : 0,
          memoryHealth: calcMemoryHealth(topic, today),
        };
      })
      .filter(item => item.dueDate || item.dueWeakness)
      .sort((a, b) => (b.dueWeakness ? 1 : 0) - (a.dueWeakness ? 1 : 0) || (a.memoryHealth ?? 50) - (b.memoryHealth ?? 50));
  }, [state.learningTopics, weaknessRanking]);

  const toggleSfx = useCallback(() => {
    setState(prev => {
      const next = !prev.sfxEnabled;
      sfx.setEnabled(next);
      if (next) sfx.lock();
      return { ...prev, sfxEnabled: next };
    });
  }, []);

  const bumpActivity = (prev, domain = 'accounting', xp = 0) => {
    const today = toISODate();
    const log = { ...prev.activityLog, [today]: (prev.activityLog[today] || 0) + 1 };
    const skills = { ...prev.skills };
    if (domain && xp > 0) {
      skills[domain] = (skills[domain] || 0) + xp;
    }
    let streak = prev.profile.streak;
    if (prev.profile.lastActiveDate !== today) {
      streak = prev.profile.lastActiveDate === addDays(today, -1) ? streak + 1 : Math.max(1, streak);
    }
    return {
      activityLog: log,
      skills,
      profile: {
        ...prev.profile,
        totalXP: prev.profile.totalXP + xp,
        streak,
        lastActiveDate: today,
      },
    };
  };

  const recordQuizAnswer = useCallback((question, isCorrect, mode = 'daily') => {
    const today = toISODate();
    setState(prev => {
      const cur = prev.weaknessStats[question.topic] || { attempted: 0, correct: 0, wrong: 0 };
      const updatedTopic = {
        attempted: cur.attempted + 1,
        correct: cur.correct + (isCorrect ? 1 : 0),
        wrong: cur.wrong + (isCorrect ? 0 : 1),
      };

      let mistakeBank = [...prev.mistakeBank];
      if (!isCorrect) {
        const idx = mistakeBank.findIndex(m => m.questionId === question.id);
        if (idx >= 0) {
          mistakeBank[idx] = { ...mistakeBank[idx], wrongCount: mistakeBank[idx].wrongCount + 1, lastWrongDate: today };
        } else {
          mistakeBank.unshift({ questionId: question.id, wrongCount: 1, lastWrongDate: today });
        }
      } else if (mode === 'retry') {
        mistakeBank = mistakeBank.filter(m => m.questionId !== question.id);
      }

      const xpGain = isCorrect ? 20 : 0;
      const bumped = isCorrect ? bumpActivity(prev, 'accounting', xpGain) : {
        activityLog: prev.activityLog,
        skills: prev.skills,
        profile: prev.profile,
      };

      const dailyCount = mode === 'daily'
        ? Math.min(10, (prev.profile.dailyQuizDate === today ? prev.profile.dailyQuizCountToday : 0) + 1)
        : prev.profile.dailyQuizCountToday;

      return {
        ...prev,
        ...bumped,
        profile: {
          ...bumped.profile,
          dailyQuizDate: today,
          dailyQuizCountToday: dailyCount,
        },
        weaknessStats: { ...prev.weaknessStats, [question.topic]: updatedTopic },
        mistakeBank,
      };
    });
  }, []);

  const finishQuizSession = useCallback((score, total) => {
    const today = toISODate();
    setState(prev => {
      const bumped = bumpActivity(prev, 'accounting', 50);
      return {
        ...prev,
        ...bumped,
        quizHistory: [...(prev.quizHistory || []), { date: today, score, total }].slice(-30),
      };
    });
  }, []);

  const addCustomQuestion = useCallback((item) => {
    if (!isAllowedAccountingTopic(item.topic)) return { ok: false, error: 'INVALID_TOPIC' };
    if (isOutOfScopeText([item.question, ...(item.options || []), item.explanation].join(' '))) {
      return { ok: false, error: 'OUT_OF_SCOPE' };
    }
    setState(prev => ({
      ...prev,
      quizBank: [{ ...item, id: uid('acc_u') }, ...prev.quizBank],
    }));
    return { ok: true };
  }, []);

  const importQuestionsJSON = useCallback((jsonText) => {
    try {
      const arr = JSON.parse(jsonText);
      if (!Array.isArray(arr)) return { ok: false, added: 0, error: 'NOT_ARRAY' };
      const valid = [];
      arr.forEach(q => {
        if (!q || !isAllowedAccountingTopic(q.topic) || !q.question || !Array.isArray(q.options) || q.options.length !== 4) return;
        if (isOutOfScopeText([q.question, ...q.options, q.explanation || ''].join(' '))) return;
        valid.push({
          id: uid('acc_imp'),
          topic: q.topic,
          question: String(q.question).trim(),
          options: q.options.map(o => String(o).trim()),
          correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
          explanation: String(q.explanation || '').trim(),
        });
      });
      if (!valid.length) return { ok: false, added: 0, error: 'NONE_VALID' };
      setState(prev => ({ ...prev, quizBank: [...valid, ...prev.quizBank] }));
      return { ok: true, added: valid.length };
    } catch {
      return { ok: false, added: 0, error: 'BAD_JSON' };
    }
  }, []);

  const markFlashcard = useCallback((cardId, known) => {
    setState(prev => {
      const knownSet = new Set(prev.flashcardProgress?.knownIds || []);
      const reviewSet = new Set(prev.flashcardProgress?.reviewIds || []);
      if (known) {
        knownSet.add(cardId);
        reviewSet.delete(cardId);
      } else {
        reviewSet.add(cardId);
        knownSet.delete(cardId);
      }
      const bumped = known ? bumpActivity(prev, 'english', 10) : {};
      return {
        ...prev,
        ...bumped,
        flashcardProgress: { knownIds: [...knownSet], reviewIds: [...reviewSet] },
      };
    });
  }, []);

  const reviewTopic = useCallback((topicId) => {
    const today = toISODate();
    setState(prev => {
      const target = prev.learningTopics.find(t => t.id === topicId);
      if (!target) return prev;
      const cat = STACK_CATEGORIES.find(c => c.id === target.category);
      const nextStage = target.status === 'DONE'
        ? Math.min((target.reviewStage || 0) + 1, SPACED_INTERVALS.length - 1)
        : 0;
      const nextDate = addDays(today, SPACED_INTERVALS[nextStage]);
      const topics = prev.learningTopics.map(t =>
        t.id === topicId
          ? {
              ...t,
              status: 'DONE',
              completedDate: t.completedDate || today,
              lastReviewedDate: today,
              reviewStage: nextStage,
              nextReviewDate: nextDate,
              xp: (t.xp || 0) + 20,
            }
          : t
      );
      const bumped = bumpActivity(prev, cat?.skillDomain || 'accounting', 20);
      return { ...prev, ...bumped, learningTopics: topics };
    });
  }, []);

  const updateTopic = useCallback((topicId, patch) => {
    const today = toISODate();
    setState(prev => {
      const topics = prev.learningTopics.map(t => {
        if (t.id !== topicId) return t;
        const next = { ...t, ...patch };
        if (patch.status === 'DONE' && t.status !== 'DONE') {
          next.completedDate = today;
          next.lastReviewedDate = today;
          next.reviewStage = 0;
          next.nextReviewDate = addDays(today, SPACED_INTERVALS[0]);
        } else if (patch.status && patch.status !== 'DONE') {
          next.nextReviewDate = null;
        }
        return next;
      });
      return { ...prev, learningTopics: topics };
    });
  }, []);

  const markTopicVideoWatched = useCallback((topicId) => {
    setState(prev => {
      const target = prev.learningTopics.find(t => t.id === topicId);
      if (!target || target.youtubeWatched) return prev;
      const cat = STACK_CATEGORIES.find(c => c.id === target.category);
      const topics = prev.learningTopics.map(t =>
        t.id === topicId ? { ...t, youtubeWatched: true, xp: (t.xp || 0) + 30 } : t
      );
      const bumped = bumpActivity(prev, cat?.skillDomain || 'accounting', 30);
      return { ...prev, ...bumped, learningTopics: topics };
    });
  }, []);

  const addLearningTopic = useCallback(({ title, category, status }) => {
    if (!title.trim() || isOutOfScopeText(title)) return { ok: false };
    const today = toISODate();
    const isDone = status === 'DONE';
    const topic = {
      id: uid('lt'),
      title: title.trim(),
      category,
      status,
      completedDate: isDone ? today : null,
      lastReviewedDate: isDone ? today : null,
      reviewStage: 0,
      nextReviewDate: isDone ? addDays(today, 1) : null,
      xp: isDone ? 50 : 10,
      notes: '',
      youtubeUrl: '',
      youtubeWatched: false,
    };
    setState(prev => ({ ...prev, learningTopics: [topic, ...prev.learningTopics] }));
    return { ok: true };
  }, []);

  const deleteLearningTopic = useCallback((topicId) => {
    setState(prev => ({ ...prev, learningTopics: prev.learningTopics.filter(t => t.id !== topicId) }));
  }, []);

  const addVaultNote = useCallback((text, tag = 'LOG') => {
    if (!text.trim()) return;
    setState(prev => ({
      ...prev,
      vaultNotes: [{ id: uid('vn'), tag: tag.toUpperCase(), text: text.trim(), createdAt: toISODate() }, ...prev.vaultNotes],
    }));
  }, []);

  const deleteVaultNote = useCallback((id) => {
    setState(prev => ({ ...prev, vaultNotes: prev.vaultNotes.filter(n => n.id !== id) }));
  }, []);

  const updateProfile = useCallback((patch) => {
    setState(prev => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frame-personal-os-v4-${toISODate()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importStateJSON = useCallback((rawText) => {
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed.profile || !Array.isArray(parsed.quizBank)) return false;
      setState(parsed);
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetSystem = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(createInitialState());
  }, []);

  return {
    state,
    weaknessRanking,
    overallAccuracy,
    topWeakness,
    dueQueue,
    toggleSfx,
    recordQuizAnswer,
    finishQuizSession,
    addCustomQuestion,
    importQuestionsJSON,
    markFlashcard,
    reviewTopic,
    updateTopic,
    markTopicVideoWatched,
    addLearningTopic,
    deleteLearningTopic,
    addVaultNote,
    deleteVaultNote,
    updateProfile,
    exportJSON,
    importStateJSON,
    resetSystem,
  };
}
