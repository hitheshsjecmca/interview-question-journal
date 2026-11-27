import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

function Login() {
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function changeMode(newMode) {
    setMode(newMode);
    setPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (mode === "register") {
      if (password.length < 8) {
        setMessage("Minimum 8 characters required");
        return;
      }

      if (password !== confirmPassword) {
        setMessage("Passwords do not match");
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === "login") {

        const { error } = await supabase.auth
          .signInWithPassword({
            email: email.trim(),
            password
          });

        if (error) throw error;

      } else if (mode === "register") {

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin + "/"
          }
        });

        if (error) throw error;

        if (!data.session) {
          changeMode("login");
          setMessage("Check your email for verification.");
        }

      } else if (mode === "forgot") {

        const { error } = await supabase.auth
          .resetPasswordForEmail(email.trim(), {
            redirectTo:
              window.location.origin + "/?recovery=true"
          });

        if (error) throw error;

        setMessage(
          "If an account exists, a reset link will be sent."
        );
      }

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">

      <h2>
        {mode === "login"
          ? "Login"
          : mode === "register"
          ? "Register"
          : "Forgot Password"}
      </h2>

      <form onSubmit={handleSubmit}>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        {mode !== "forgot" && (
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              mode === "register"
                ? "new-password"
                : "current-password"
            }
            required
          />
        )}

        {mode === "register" && (
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
            autoComplete="new-password"
            required
          />
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Login"
            : mode === "register"
            ? "Register"
            : "Send Reset Link"}
        </button>

      </form>

      <p role="status">{message}</p>

      {mode === "login" ? (
        <>
          <button
            onClick={() => changeMode("register")}
            disabled={loading}
          >
            Create Account
          </button>

          <button
            onClick={() => changeMode("forgot")}
            disabled={loading}
          >
            Forgot Password
          </button>
        </>
      ) : (
        <button
          onClick={() => changeMode("login")}
          disabled={loading}
        >
          Back to Login
        </button>
      )}

    </div>
  );
}

export default Login;