import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useThemeStore } from './store/themeStore';
import { Navbar } from './components/Navbar';
import { TickerBar } from './components/TickerBar';
import { Footer } from './components/Footer';
import { AMM } from './pages/AMM';
import { Pool } from './pages/Pool';
import { Prediction } from './pages/Prediction';
import { Wallet } from './pages/Wallet';
import { News } from './pages/News';

function App() {
  const { theme } = useThemeStore();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-dark', 'theme-light', 'theme-gold');
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <TickerBar />
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<AMM />} />
            <Route path="/amm" element={<AMM />} />
            <Route path="/pool" element={<Pool />} />
            <Route path="/prediction" element={<Prediction />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/news" element={<News />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;