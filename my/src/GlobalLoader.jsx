// src/GlobalLoader.jsx
// Shows a slim progress bar while any fetch() is running.
// It never covers the page, so a slow server can't make the site look blank/white.
import React, { useEffect, useRef, useState } from "react";

const GlobalLoader = () => {
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const showTimer = useRef(null);

  useEffect(() => {
    const originalFetch = window.fetch;

    window.fetch = async (...args) => {
      setActive((n) => n + 1);
      try {
        return await originalFetch(...args);
      } finally {
        setActive((n) => Math.max(0, n - 1));
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // Only show for requests slower than 300ms — fast loads stay flicker-free
  useEffect(() => {
    clearTimeout(showTimer.current);
    if (active > 0) showTimer.current = setTimeout(() => setVisible(true), 300);
    else setVisible(false);
    return () => clearTimeout(showTimer.current);
  }, [active]);

  if (!visible) return null;

  return (
    <>
      <style>{`
        @keyframes dk-bar { 0% { left: -40%; width: 40%; } 50% { width: 55%; } 100% { left: 100%; width: 40%; } }
        .dk-loadbar { position: fixed; top: 0; left: 0; right: 0; height: 3px; z-index: 9999; pointer-events: none; overflow: hidden; background: rgba(201,138,27,.18); }
        .dk-loadbar::after { content: ''; position: absolute; top: 0; bottom: 0; left: -40%; width: 40%; border-radius: 3px;
          background: linear-gradient(90deg, #C98A1B, #8A1C1C, #C98A1B); animation: dk-bar 1.1s ease-in-out infinite; }
        .dk-loadpill { position: fixed; left: 50%; bottom: 22px; transform: translateX(-50%); z-index: 9999; pointer-events: none;
          display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 100px;
          background: rgba(42,24,16,.88); color: #FFF7EA; font: 600 13px/1 'Mukta', system-ui, sans-serif;
          box-shadow: 0 8px 24px rgba(0,0,0,.2); }
        .dk-loadpill i { width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(255,247,234,.3); border-top-color: #C98A1B; animation: dk-spin .7s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .dk-loadbar::after { animation: none; left: 0; width: 100%; } }
      `}</style>
      <div className="dk-loadbar" role="progressbar" aria-label="Loading" />
      <div className="dk-loadpill"><i />Loading…</div>
    </>
  );
};

export default GlobalLoader;
