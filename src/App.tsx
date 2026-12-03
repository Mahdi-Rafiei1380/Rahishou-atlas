import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AtlasProvider, useAtlas } from './context/AtlasContext';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomeHero } from './components/home/HomeHero';
import { QuickStats } from './components/home/QuickStats';
import { MacroGrid } from './components/home/MacroGrid';
import { TreeExplorer } from './components/tree/TreeExplorer';
import { MatrixView } from './components/matrix/MatrixView';
import { IdeaSubmitView } from './components/submit/IdeaSubmitView';
import { FeedbackModal } from './components/modal/FeedbackModal';
import { Toast } from './components/modal/Toast';

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] as const },
};

const MainContent: React.FC = () => {
  const { viewMode } = useAtlas();

  return (
    <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-2">
      <AnimatePresence mode="wait">
        {viewMode === 'home' && (
          <motion.div key="home" {...pageTransition} className="space-y-6">
            <HomeHero />
            <QuickStats />
            <MacroGrid />
          </motion.div>
        )}

        {viewMode === 'tree' && (
          <motion.div key="tree" {...pageTransition}>
            <TreeExplorer />
          </motion.div>
        )}

        {viewMode === 'matrix' && (
          <motion.div key="matrix" {...pageTransition}>
            <MatrixView />
          </motion.div>
        )}

        {viewMode === 'submit' && (
          <motion.div key="submit" {...pageTransition}>
            <IdeaSubmitView />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AtlasProvider>
        <div className="min-h-screen flex flex-col relative font-vazir">
          <AmbientBackground />
          <Header />
          <MainContent />
          <Footer />
          <FeedbackModal />
          <Toast />
        </div>
      </AtlasProvider>
    </MotionConfig>
  );
};

export default App;
