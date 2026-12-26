import React, { useState } from 'react';
import { useFrameOS } from './hooks/useFrameOS';
import { HudChrome } from './components/HudChrome';
import { HomeTab } from './components/HomeTab';
import { ExamTab } from './components/ExamTab';
import { StackTab } from './components/StackTab';
import { VaultTab } from './components/VaultTab';
import { FinanceTab } from './components/FinanceTab';
import { DataStackTab } from './components/DataStackTab';
import { DiscoverTab } from './components/DiscoverTab';
import { CheatSheetModal } from './components/CheatSheetModal';

export default function App() {
  const os = useFrameOS();
  const [activeTab, setActiveTab] = useState('home');
  const [examAutoStart, setExamAutoStart] = useState(null);
  const [discoverSubTab, setDiscoverSubTab] = useState('music');
  const [cheatOpen, setCheatOpen] = useState(false);

  const handleStartDailyQuiz = () => {
    setExamAutoStart('daily');
    setActiveTab('exam');
  };

  const handleRetryMistakes = () => {
    setExamAutoStart('retry');
    setActiveTab('exam');
  };

  const handleStartFlashcards = () => {
    setExamAutoStart('flashcards');
    setActiveTab('exam');
  };

  const handleStartTopicQuiz = (topicId) => {
    setExamAutoStart(`topic:${topicId}`);
    setActiveTab('exam');
  };

  const handleOpenDiscover = (sub = 'music') => {
    setDiscoverSubTab(sub);
    setActiveTab('discover');
  };

  return (
    <>
      <HudChrome
        activeTab={activeTab}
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
            onGoStack={() => setActiveTab('stack')}
            onGoFinance={() => setActiveTab('finance')}
            onGoDataStack={() => setActiveTab('datastack')}
            onGoVault={() => setActiveTab('vault')}
            onGoDiscoverMusic={() => handleOpenDiscover('music')}
            onGoDiscoverSkills={() => handleOpenDiscover('skills')}
            onOpenCheatSheet={() => setCheatOpen(true)}
          />
        )}

        {activeTab === 'exam' && (
          <ExamTab
            autoStartMode={examAutoStart}
            onClearAutoStart={() => setExamAutoStart(null)}
            quizBank={os.state.quizBank}
            weaknessRanking={os.weaknessRanking}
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

        {activeTab === 'stack' && (
          <StackTab
            skills={os.state.skills}
            activityLog={os.state.activityLog}
            learningTopics={os.state.learningTopics}
            weaknessRanking={os.weaknessRanking}
            onReviewTopic={os.reviewTopic}
            onUpdateTopic={os.updateTopic}
            onMarkVideoWatched={os.markTopicVideoWatched}
            onAddTopic={os.addLearningTopic}
            onDeleteTopic={os.deleteLearningTopic}
            onOpenRecommendedSkills={() => handleOpenDiscover('skills')}
            onStartTopicQuiz={handleStartTopicQuiz}
          />
        )}

        {activeTab === 'finance' && <FinanceTab />}

        {activeTab === 'datastack' && <DataStackTab />}

        {activeTab === 'discover' && (
          <DiscoverTab
            initialSubTab={discoverSubTab}
            learningTopics={os.state.learningTopics}
            onAddRecommendedSkill={os.addLearningTopic}
            onGoStack={() => setActiveTab('stack')}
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
