import { useRef, useState } from "react";
import { Brand, Icon } from "./Hud";

const navigation = [
  ["dashboard", "Command Center"],
  ["companies", "Company Missions"],
  ["questions", "Question Vault"],
  ["intelligence", "I.R.I.S. Intelligence"]
];

export default function AppLayout({ page, onNavigate, email, onEndSession, message, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef(null);

  function navigate(id) {
    onNavigate(id);
    setMenuOpen(false);
    if (menuOpen) main.current?.focus();
  }

  const currentLabel = navigation.find(([id]) => id === page)[1];

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <aside className="sidebar">
        <div className="sidebar-top">
          <Brand />
          <button className="menu-toggle secondary" type="button" aria-label="Toggle navigation"
            aria-expanded={menuOpen} aria-controls="primary-navigation"
            onClick={() => setMenuOpen(open => !open)}>
            <Icon name="menu" />
          </button>
        </div>
        <div id="primary-navigation" className={menuOpen ? "sidebar-body is-open" : "sidebar-body"}>
          <nav aria-label="Primary navigation">
            {navigation.map(([id, label]) => (
              <button key={id} type="button" aria-current={page === id ? "page" : undefined}
                onClick={() => navigate(id)}>
                <Icon name={id} /> {label}
              </button>
            ))}
          </nav>
          <div className="sidebar-footer">
            <span title={email}>{email}</span>
            <button type="button" onClick={onEndSession}><Icon name="logout" /> End Session</button>
          </div>
        </div>
      </aside>

      <main className="workspace" id="main-content" tabIndex={-1} ref={main}>
        <header className="workspace-header">
          <span>{currentLabel}</span>
          <span className="system-status"><i /> Session active</span>
        </header>
        <div className="workspace-content">
          <p className="feedback" role="status">{message}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
