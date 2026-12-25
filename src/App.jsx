import React, { useState } from 'react';
import { useFrameOS } from './hooks/useFrameOS';
import { HudChrome } from './components/HudChrome';
import { HomeTab } from './components/HomeTab';
import { ExamTab } from './components/ExamTab';
import { StackTab } from './components/StackTab';
import { VaultTab } from './components/VaultTab';
import { FinanceTab } from './components/FinanceTab';
import { CheatSheetModal } from './components/CheatSheetModal';

export default function App() {
  const os = useFrameOS();
  const [activeTab, setActiveTab] = useState('home');
  const [examAutoStart, setExamAutoStart] = useState(null);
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
            dueQueue={os.dueQueue}
            mistakeCount={os.state.mistakeBank.length}
            onStartDailyQuiz={handleStartDailyQuiz}
            onRetryMistakes={handleRetryMistakes}
            onStartFlashcards={handleStartFlashcards}
            onReviewTopic={os.reviewTopic}
            onGoStack={() => setActiveTab('stack')}
            onGoFinance={() => setActiveTab('finance')}
            onGoVault={() => setActiveTab('vault')}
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

        {activeTab === 'finance' && <FinanceTab />}
      </HudChrome>

      <CheatSheetModal open={cheatOpen} onClose={() => setCheatOpen(false)} />
    </>
  );
}
