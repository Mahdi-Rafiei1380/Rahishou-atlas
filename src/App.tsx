import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AtlasProvider, useAtlas } from './context/AtlasContext';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HomeHero } from './components/home/HomeHero';
import { MacroGrid } from './components/home/MacroGrid';
import { TreeExplorer } from './components/tree/TreeExplorer';
import { IdeaSubmitView } from './components/submit/IdeaSubmitView';
import { FeedbackView } from './components/feedback/FeedbackView';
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
            <MacroGrid />
          </motion.div>
        )}

        {viewMode === 'tree' && (
          <motion.div key="tree" {...pageTransition}>
            <TreeExplorer />
          </motion.div>
        )}

        {viewMode === 'submit' && (
          <motion.div key="submit" {...pageTransition}>
            <IdeaSubmitView />
          </motion.div>
        )}

        {viewMode === 'feedback' && (
          <motion.div key="feedback" {...pageTransition}>
            <FeedbackView />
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
          <Toast />
        </div>
      </AtlasProvider>
    </MotionConfig>
  );
};

export default App;
