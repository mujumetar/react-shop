import { Component } from 'react';

// Errors that mean "the browser has old files from a previous deploy"
const STALE = /Loading chunk|dynamically imported module|Failed to fetch dynamically|Importing a module script failed|Unexpected token '<'/i;

/** Catches any crash so visitors never see a blank white page. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('Site error:', error);
    // Outdated files after a deploy → reload once to fetch the new version
    try {
      if (STALE.test(String(error?.message)) && !sessionStorage.getItem('dk-reloaded')) {
        sessionStorage.setItem('dk-reloaded', '1');
        window.location.reload();
      }
    } catch { /* storage blocked — show the fallback instead */ }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#FBF5EA', padding: 24, fontFamily: "'Mukta', system-ui, sans-serif", textAlign: 'center',
      }}>
        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 44, marginBottom: 8 }}>🪔</div>
          <h1 style={{ fontFamily: "'Rozha One', Georgia, serif", fontWeight: 400, fontSize: 30, color: '#2A1810', margin: '0 0 8px' }}>
            Something went wrong
          </h1>
          <p style={{ color: '#5C4636', fontSize: 16, lineHeight: 1.6, margin: '0 0 22px' }}>
            Sorry — the page didn't load properly. Please reload; it usually works right away.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => { try { sessionStorage.removeItem('dk-reloaded'); } catch {} window.location.reload(); }}
              style={{ background: '#8A1C1C', color: '#FFF7EA', border: 'none', borderRadius: 8, padding: '13px 26px', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
            >
              Reload page
            </button>
            <a href="https://wa.me/919723089786" style={{ background: '#2E5E3A', color: '#fff', borderRadius: 8, padding: '13px 22px', fontSize: 15, fontWeight: 600, textDecoration: 'none' }}>
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }
}
