import { INITIAL_QUIZ_BANK } from './accountingQuiz';
import { INITIAL_FLASHCARDS } from './flashcards';
import { toISODate, addDays } from '../utils/accounting';

export const STORAGE_KEY = 'frame_personal_os_v4';

export function createInitialState() {
  const today = toISODate();

  // Realistic 90-day activity heatmap log
  const activityLog = {};
  for (let i = 89; i >= 1; i -= 1) {
    const d = addDays(today, -i);
    const seed = (i * 29 + 11) % 17;
    if (i <= 4) activityLog[d] = (i % 3) + 2;
    else if (seed < 5) activityLog[d] = 0;
    else if (seed < 10) activityLog[d] = 1;
    else if (seed < 14) activityLog[d] = 2;
    else if (seed < 16) activityLog[d] = 3;
    else activityLog[d] = 4;
  }
  activityLog[today] = 1;

  return {
    version: 4,
    sfxEnabled: true,
    profile: {
      name: 'FRAME (เฟรม)',
      role: 'Y1 ACCOUNTING // UTCC',
      roleThai: 'นักศึกษาบัญชี ปี 1 มหาวิทยาลัยหอการค้าไทย',
      focus: 'English Introductory Accounting Entrance Exam (Special Track / ห้องพิเศษ) & Data/Web/AI Builder',
      experience: [
        { tag: 'EXP_01', title: 'Ex-Staff @ COM7 (BaNANA)' },
        { tag: 'PRJ_01', title: '90-Q Applied Marketing Quiz Web App (Randomized + Instant Review)' },
        { tag: 'PRJ_02', title: 'eFootball Store Dashboard — Excel 365 Dynamic Arrays (XLOOKUP, SUMIFS, FILTER, LET)' },
        { tag: 'PRJ_03', title: 'Customer Data Web App (Google Apps Script + Google Sheets + Tailwind CSS)' },
        { tag: 'PRJ_04', title: 'Netlify + GitHub Static Web Deployments' },
      ],
      interests: ['Pokémon TCG', 'Board Games', 'eFootball', 'AI Tools'],
      streak: 4,
      lastActiveDate: today,
      totalXP: 2480,
      dailyQuizCountToday: 0,
      dailyQuizDate: today,
    },
    skills: {
      accounting: 780,
      excel: 840,
      web: 710,
      ai: 690,
      english: 560,
    },
    activityLog,
    learningTopics: [
      {
        id: 'lt_01',
        title: 'Adjusting Entries: Prepaids, Accruals & Straight-Line Depr.',
        category: 'adjusting_entries',
        status: 'DONE',
        completedDate: addDays(today, -4),
        lastReviewedDate: addDays(today, -3),
        reviewStage: 1,
        nextReviewDate: today,
        xp: 240,
        notes: 'Rule: 1 Income Statement + 1 Balance Sheet account. NEVER involves Cash.',
        youtubeUrl: 'https://www.youtube.com/watch?v=mrJdVh5MmKI',
        youtubeWatched: false,
      },
      {
        id: 'lt_02',
        title: 'Closing Entries (REID) & Post-Closing Trial Balance',
        category: 'closing_entries',
        status: 'DONE',
        completedDate: addDays(today, -6),
        lastReviewedDate: addDays(today, -4),
        reviewStage: 1,
        nextReviewDate: addDays(today, -1),
        xp: 180,
        notes: 'Close Drawings directly to Capital (NEVER through Income Summary).',
        youtubeUrl: 'https://www.youtube.com/watch?v=yYX4bvQSqbo',
        youtubeWatched: false,
      },
      {
        id: 'lt_03',
        title: 'Compound Journal Entries & Ledger Posting',
        category: 'general_journal',
        status: 'DONE',
        completedDate: addDays(today, -2),
        lastReviewedDate: addDays(today, -1),
        reviewStage: 0,
        nextReviewDate: today,
        xp: 210,
        notes: 'Verify total debits = total credits before posting to General Ledger.',
        youtubeUrl: '',
        youtubeWatched: false,
      },
      {
        id: 'lt_04',
        title: 'Normal Balance (DEALER) & T-Account Analysis',
        category: 'debit_credit',
        status: 'DONE',
        completedDate: addDays(today, -9),
        lastReviewedDate: addDays(today, -2),
        reviewStage: 2,
        nextReviewDate: addDays(today, 5),
        xp: 310,
        notes: 'DEALER: Drawings, Expenses, Assets = Normal Debit.',
        youtubeUrl: 'https://youtu.be/VhwZ9t2b36Y',
        youtubeWatched: true,
      },
      {
        id: 'lt_05',
        title: 'Accounting Equation (A = L + OE) & Accrual Basis',
        category: 'fundamentals',
        status: 'DONE',
        completedDate: addDays(today, -14),
        lastReviewedDate: addDays(today, -3),
        reviewStage: 3,
        nextReviewDate: addDays(today, 11),
        xp: 340,
        notes: 'Accrual recognizes revenue when earned, expense when incurred.',
        youtubeUrl: '',
        youtubeWatched: false,
      },
      {
        id: 'lt_06',
        title: "Financial Statement Articulation (IS → SOE → Balance Sheet)",
        category: 'financial_statements',
        status: 'DOING',
        completedDate: null,
        lastReviewedDate: null,
        reviewStage: 0,
        nextReviewDate: null,
        xp: 150,
        notes: 'Net Income flows to SOE; Ending Capital flows to Balance Sheet.',
        youtubeUrl: '',
        youtubeWatched: false,
      },
      {
        id: 'lt_07',
        title: 'Excel 365 Dynamic Arrays: XLOOKUP + FILTER + LET',
        category: 'excel_data',
        status: 'DONE',
        completedDate: addDays(today, -10),
        lastReviewedDate: addDays(today, -3),
        reviewStage: 2,
        nextReviewDate: addDays(today, 4),
        xp: 420,
        notes: 'No-VBA dashboard architecture for eFootball store metrics.',
        youtubeUrl: 'https://youtu.be/2T8w4L5uL4Q',
        youtubeWatched: true,
      },
      {
        id: 'lt_08',
        title: 'Apps Script + Sheets Webhook Automation',
        category: 'web_ai',
        status: 'TODO',
        completedDate: null,
        lastReviewedDate: null,
        reviewStage: 0,
        nextReviewDate: null,
        xp: 120,
        notes: 'REST endpoints with Tailwind frontend form sync.',
        youtubeUrl: '',
        youtubeWatched: false,
      },
    ],
    quizBank: INITIAL_QUIZ_BANK,
    weaknessStats: {
      fundamentals:         { attempted: 10, correct: 9, wrong: 1 },
      debit_credit:         { attempted: 12, correct: 10, wrong: 2 },
      general_journal:      { attempted: 10, correct: 8, wrong: 2 },
      adjusting_entries:    { attempted: 12, correct: 7, wrong: 5 }, // 42% error
      financial_statements: { attempted: 10, correct: 8, wrong: 2 },
      closing_entries:      { attempted: 9,  correct: 6, wrong: 3 }, // 33% error
    },
    quizHistory: [
      { date: addDays(today, -2), score: 7, total: 10 },
      { date: addDays(today, -1), score: 8, total: 10 },
    ],
    mistakeBank: [
      { questionId: 'acc_a1', wrongCount: 2, lastWrongDate: addDays(today, -1) },
      { questionId: 'acc_a4', wrongCount: 1, lastWrongDate: addDays(today, -1) },
      { questionId: 'acc_c4', wrongCount: 2, lastWrongDate: addDays(today, -2) },
      { questionId: 'acc_fs4', wrongCount: 1, lastWrongDate: addDays(today, -2) },
    ],
    flashcards: INITIAL_FLASHCARDS,
    flashcardProgress: {
      knownIds: ['fc_01', 'fc_05', 'fc_09', 'fc_17', 'fc_21'],
      reviewIds: ['fc_13', 'fc_14', 'fc_16', 'fc_24'],
    },
    vaultNotes: [
      { id: 'vn_1', tag: 'RULE', text: 'Adjusting Entries NEVER touch Cash — always 1 IS + 1 BS account.', createdAt: today },
      { id: 'vn_2', tag: 'RULE', text: 'Owner Drawings closes directly to Capital, NEVER to Income Summary.', createdAt: addDays(today, -1) },
      { id: 'vn_3', tag: 'EXAM', text: 'As of [Date] = Balance Sheet // For the Period Ended = IS & SOE.', createdAt: addDays(today, -2) },
    ],
  };
}
