import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import AsciiPlanktonBackdrop from './components/AsciiPlanktonBackdrop';
import PlanktonBackdrop from './components/PlanktonBackdrop';
import Home from './pages/Home';
import Post from './pages/Post';

const THEMES = ['ascii', 'microscope', 'dark'];
const THEME_LABELS = {
  ascii: 'ascii field',
  microscope: 'dark field',
  dark: 'original dark',
};

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('notes-theme-v3');
    if (THEMES.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'ascii';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('notes-theme-v3', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const cycleTheme = () => {
    setTheme((prev) => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);
  };

  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

  return (
    <>
      <AsciiPlanktonBackdrop active={theme === 'ascii'} />
      <PlanktonBackdrop active={theme === 'microscope'} />
      <div className="container">
        <header className="site-header">
          <Link to="/" className="site-title">Notes to Myself</Link>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/post/:slug" element={<Post />} />
          </Routes>
        </main>
        <footer className="site-footer">
          <div className="footer-meta">
            <span></span>
            <button
              type="button"
              className="theme-toggle"
              onClick={cycleTheme}
              aria-label={`Switch to ${THEME_LABELS[nextTheme]} theme`}
            >
              {THEME_LABELS[nextTheme]}
            </button>
          </div>
        </footer>
      </div>
    </>
  );
}

export default App;
