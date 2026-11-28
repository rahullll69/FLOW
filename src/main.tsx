import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import LoginPage from './pages/LoginPage.tsx';
import QuizPage from './pages/QuizPage.tsx';
import LeaderboardPage from './pages/LeaderboardPage.tsx';
import CommunityPage from './pages/CommunityPage.tsx';
import AITutorPage from './pages/AITutorPage.tsx';
import LibraryPage from './pages/LibraryPage.tsx';
import StatsPage from './pages/StatsPage.tsx';
import UploadPage from './pages/UploadPage.tsx';
import SamplePaperPage from './pages/SamplePaperPage.tsx';
import { Navbar } from './components/Navbar.tsx';
import { HalftoneField } from './components/HalftoneField.tsx';
import './index.css';

function Root() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            <div className="min-h-screen bg-white text-[#0A0A0A] relative">
              <HalftoneField showClouds={false} fadeOnScroll={false} />
              <Navbar />
              <div className="relative z-10">
                <Routes>
                  <Route index element={<App />} />
                  <Route path="library" element={<LibraryPage />} />
                  <Route path="tutor" element={<AITutorPage />} />
                  <Route path="quiz" element={<QuizPage />} />
                  <Route path="leaderboard" element={<LeaderboardPage />} />
                  <Route path="community" element={<CommunityPage />} />
                  <Route path="stats" element={<StatsPage />} />
                  <Route path="upload" element={<UploadPage />} />
                  <Route path="sample-paper" element={<SamplePaperPage />} />
                </Routes>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')!).render(<Root />);
