import React, { useState, useEffect } from 'react';
import { useFrameOS } from './hooks/useFrameOS';
import { HudChrome } from './components/HudChrome';
import { HomeTab } from './components/HomeTab';
import { AccountingHubTab } from './components/AccountingHubTab';
import { VaultTab } from './components/VaultTab';
import { FinanceTab } from './components/FinanceTab';
import { DataStackTab } from './components/DataStackTab';
import { DiscoverTab } from './components/DiscoverTab';
import { CheatSheetModal } from './components/CheatSheetModal';

const ANIME_THEME_KEY = 'frame_personal_os_anime_theme_v1';

export default function App() {
  const os = useFrameOS();
  const [activeTab, setActiveTab] = useState('home');
  const [accountingSection, setAccountingSection] = useState('lessons');
  const [examAutoStart, setExamAutoStart] = useState(null);
  const [discoverSubTab, setDiscoverSubTab] = useState('music');
  const [cheatOpen, setCheatOpen] = useState(false);
  const [animeTheme, setAnimeTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(ANIME_THEME_KEY);
      return saved === 'clover' || saved === 'solo' ? saved : 'solo';
    } catch {
      return 'solo';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-anime-theme', animeTheme);
    try {
      localStorage.setItem(ANIME_THEME_KEY, animeTheme);
    } catch {
      // ignore
    }
  }, [animeTheme]);

  const handleToggleAnimeTheme = () => {
    setAnimeTheme((prev) => (prev === 'solo' ? 'clover' : 'solo'));
  };

  const handleOpenAccounting = (section = 'lessons') => {
    setAccountingSection(section);
    setActiveTab('accounting');
  };

  const handleStartDailyQuiz = () => {
    setAccountingSection('daily');
    setExamAutoStart('daily');
    setActiveTab('accounting');
  };

  const handleRetryMistakes = () => {
    setAccountingSection('daily');
    setExamAutoStart('retry');
    setActiveTab('accounting');
  };

  const handleStartFlashcards = () => {
    setAccountingSection('flashcards');
    setExamAutoStart('flashcards');
    setActiveTab('accounting');
  };

  const handleStartTopicQuiz = (topicId) => {
    setAccountingSection('daily');
    setExamAutoStart(`topic:${topicId}`);
    setActiveTab('accounting');
  };

  const handleOpenDiscover = (sub = 'music') => {
    setDiscoverSubTab(sub);
    setActiveTab('discover');
  };

  const isExamMode = activeTab === 'accounting' && accountingSection !== 'lessons';

  return (
    <>
      <HudChrome
        activeTab={activeTab}
        isExamMode={isExamMode}
        animeTheme={animeTheme}
        onToggleAnimeTheme={handleToggleAnimeTheme}
        onTabChange={setActiveTab}
        streak={os.state.profile.streak}
        sfxEnabled={os.state.sfxEnabled}
        onToggleSfx={os.toggleSfx}
        onOpenCheatSheet={() => setCheatOpen(true)}
        dueCount={os.dueQueue.length}
        mistakeCount={os.state.mistakeBank.length}
      >
        {activeTab === 'home' && (
          <HomeTab
            animeTheme={animeTheme}
            profile={os.state.profile}
            overallAccuracy={os.overallAccuracy}
            topWeakness={os.topWeakness}
            weaknessRanking={os.weaknessRanking}
            learningTopics={os.state.learningTopics}
            dueQueue={os.dueQueue}
            mistakeCount={os.state.mistakeBank.length}
            quizBankCount={os.state.quizBank.length}
            flashcardCount={os.state.flashcards.length}
            onStartDailyQuiz={handleStartDailyQuiz}
            onStartTopicQuiz={handleStartTopicQuiz}
            onRetryMistakes={handleRetryMistakes}
            onStartFlashcards={handleStartFlashcards}
            onReviewTopic={os.reviewTopic}
            onGoAccounting={() => handleOpenAccounting('lessons')}
            onGoStack={() => handleOpenAccounting('lessons')}
            onGoFinance={() => setActiveTab('finance')}
            onGoDataStack={() => setActiveTab('datastack')}
            onGoVault={() => setActiveTab('vault')}
            onGoDiscoverMusic={() => handleOpenDiscover('music')}
            onGoDiscoverSkills={() => handleOpenDiscover('skills')}
            onOpenCheatSheet={() => setCheatOpen(true)}
          />
        )}

        {activeTab === 'accounting' && (
          <AccountingHubTab
            animeTheme={animeTheme}
            section={accountingSection}
            onSectionChange={setAccountingSection}
            autoStartMode={examAutoStart}
            onClearAutoStart={() => setExamAutoStart(null)}
            onOpenCheatSheet={() => setCheatOpen(true)}
            skills={os.state.skills}
            activityLog={os.state.activityLog}
            learningTopics={os.state.learningTopics}
            weaknessRanking={os.weaknessRanking}
            dueCount={os.dueQueue.length}
            onReviewTopic={os.reviewTopic}
            onUpdateTopic={os.updateTopic}
            onMarkVideoWatched={os.markTopicVideoWatched}
            onAddTopic={os.addLearningTopic}
            onDeleteTopic={os.deleteLearningTopic}
            onOpenRecommendedSkills={() => handleOpenDiscover('skills')}
            onStartTopicQuiz={handleStartTopicQuiz}
            quizBank={os.state.quizBank}
            mistakeBank={os.state.mistakeBank}
            flashcards={os.state.flashcards}
            flashcardProgress={os.state.flashcardProgress}
            onRecordAnswer={os.recordQuizAnswer}
            onFinishSession={os.finishQuizSession}
            onAddCustomQuestion={os.addCustomQuestion}
            onImportQuestionsJSON={os.importQuestionsJSON}
            onMarkFlashcard={os.markFlashcard}
          />
        )}

        {activeTab === 'finance' && <FinanceTab animeTheme={animeTheme} />}

        {activeTab === 'datastack' && <DataStackTab />}

        {activeTab === 'discover' && (
          <DiscoverTab
            initialSubTab={discoverSubTab}
            learningTopics={os.state.learningTopics}
            onAddRecommendedSkill={os.addLearningTopic}
            onGoStack={() => handleOpenAccounting('lessons')}
          />
        )}

        {activeTab === 'vault' && (
          <VaultTab
            profile={os.state.profile}
            vaultNotes={os.state.vaultNotes}
            onAddNote={os.addVaultNote}
            onDeleteNote={os.deleteVaultNote}
            onUpdateProfile={os.updateProfile}
            onExportJSON={os.exportJSON}
            onImportJSON={os.importStateJSON}
            onResetSystem={os.resetSystem}
          />
        )}
      </HudChrome>

      <CheatSheetModal open={cheatOpen} onClose={() => setCheatOpen(false)} />
    </>
  );
}
