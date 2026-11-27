import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

function ResetPassword({ onComplete }) {

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset(e) {

    e.preventDefault();

    if (password.length < 8) {
      setMessage("Minimum 8 characters required");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.updateUser({
        password
      });

      if (error) throw error;

      onComplete();

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">

      <h1>Reset access credentials</h1>

      <form onSubmit={handleReset}>

        <label htmlFor="new-password">New password</label>
        <input id="new-password" type="password"
          value={password}
          autoComplete="new-password"
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label htmlFor="confirm-password">Confirm new password</label>
        <input id="confirm-password" type="password"
          value={confirmPassword}
          autoComplete="new-password"
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Updating..." : "Reset access credentials"}
        </button>

      </form>

      <p className="feedback" role="status">{message}</p>

    </div>
  );
}

export default ResetPassword;