import { useState, useEffect } from "react";

import { supabase } from "./lib/supabaseClient";

import Login from "./components/Login";
import Companies from "./components/Companies";
import Questions from "./components/Questions";
import Dashboard from "./components/Dashboard";
import ResetPassword from "./components/ResetPassword";
import { Brand, IrisLogo } from "./components/Hud";
import AppLayout from "./components/AppLayout";

function App() {

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [message, setMessage] = useState("");

  const [recovery, setRecovery] = useState(() => {
    return new URLSearchParams(
      window.location.search
    ).get("recovery") === "true";
  });

  useEffect(() => {

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(
        (event, currentSession) => {

          if (event === "PASSWORD_RECOVERY") {
            setRecovery(true);
          }

          if (event === "SIGNED_OUT") {
            setRecovery(false);
            setPage("dashboard");
          }

          setSession(currentSession);
          setLoading(false);
        }
      );

    return () => subscription.unsubscribe();

  }, []);

  function clearRecovery() {

    setRecovery(false);

    window.history.replaceState(
      {},
      "",
      window.location.pathname
    );
  }

  function handlePasswordComplete() {

    clearRecovery();
    setMessage("Password updated successfully");
    setPage("dashboard");
  }

  async function logout() {

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      clearRecovery();
      setMessage("");
      setPage("dashboard");
    }
  }

  if (loading || recovery || !session) {
    return (
      <main className="access-terminal">
        <div className="terminal-visual">
          <Brand />
          <div className="terminal-reactor"><IrisLogo /></div>
          <p className="eyebrow">Secure access terminal</p>
          <p className="brand-tagline">Analyze. Adapt. Advance.</p>
        </div>
        <div className="terminal-content">
          {loading ? (
            <p role="status">Initializing secure session...</p>
          ) : recovery ? (
            session ? <ResetPassword onComplete={handlePasswordComplete} /> : (
              <div className="card auth-card">
                <h1>Recovery session unavailable</h1>
                <p role="status">Request a new password reset link.</p>
                <button onClick={clearRecovery}>Back to authorize access</button>
              </div>
            )
          ) : <Login />}
        </div>
      </main>
    );
  }

  return (
    <AppLayout key={session.user.id} page={page} onNavigate={setPage}
      email={session.user.email} onEndSession={logout} message={message}>
      {page === "dashboard" ? <Dashboard key={session.user.id} /> :
        page === "companies" ? <Companies key={session.user.id} /> :
        <Questions key={session.user.id} intelligenceOnly={page === "intelligence"} />}
    </AppLayout>
  );
}

export default App;
