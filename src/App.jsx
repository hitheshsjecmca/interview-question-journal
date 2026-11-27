import { useState, useEffect } from "react";

import { supabase } from "./lib/supabaseClient";

import Login from "./components/Login";
import Companies from "./components/Companies";
import Questions from "./components/Questions";
import Dashboard from "./components/Dashboard";
import ResetPassword from "./components/ResetPassword";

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

  if (loading) {
    return <h2>Loading...</h2>;
  }

  return (
    <div className="container">

      <h1>Interview Question Journal</h1>

      {recovery ? (

        session ? (

          <ResetPassword
            onComplete={handlePasswordComplete}
          />

        ) : (

          <div className="card">
            <p>
              Recovery session unavailable.
              Request a new reset link.
            </p>

            <button onClick={clearRecovery}>
              Back to Login
            </button>
          </div>

        )

      ) : !session ? (

        <Login />

      ) : (

        <>

          <div className="user-header">

            <p>Welcome: {session.user.email}</p>

            <button onClick={logout}>
              Logout
            </button>

          </div>

          <p role="status">{message}</p>

          <div className="navbar">

            <button onClick={() => setPage("dashboard")}>
              Dashboard
            </button>

            <button onClick={() => setPage("companies")}>
              Companies
            </button>

            <button onClick={() => setPage("questions")}>
              Questions
            </button>

          </div>

          {page === "dashboard" && (
            <Dashboard key={session.user.id} />
          )}

          {page === "companies" && (
            <Companies key={session.user.id} />
          )}

          {page === "questions" && (
            <Questions key={session.user.id} />
          )}

        </>

      )}

    </div>
  );
}

export default App;