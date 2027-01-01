
import { useState } from "react";
import "./Login.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Login({ onBack, uid, onGoHome }) {
  const [mode, setMode] = useState("register");
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";

      const body =
        mode === "register"
          ? { uid, name, id, password }
          : { uid, id, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
      }

      setSuccess(true);

    } catch (err) {
      console.error("Authentication Error:", err);
      setError(
        err.message === "Failed to fetch"
          ? "Server connection failed. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <section className="login-page">
        <div className="login-card">
          <p className="login-kicker">ACCOUNT ACCESS</p>
          <h1>SUCCESS!</h1>
          <p className="login-description">
            Your account has been {mode === "register" ? "created" : "verified"} successfully.
          </p>

          <button className="auth-submit" onClick={onGoHome}>
            GO TO HOME
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <p className="login-kicker">ACCOUNT ACCESS</p>
        <h1>{mode === "register" ? "CREATE ACCOUNT" : "WELCOME BACK"}</h1>

        <p className="login-description">
          {mode === "register"
            ? "Create your account to continue."
            : "Login to continue with your reward claim."}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            CREATE ACCOUNT
          </button>

          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            LOGIN
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Enter your email ID"
            value={id}
            onChange={(e) => setId(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "PLEASE WAIT..."
              : mode === "register"
                ? "CREATE ACCOUNT"
                : "LOGIN"}
          </button>
        </form>

        <button className="login-back" onClick={onBack} disabled={loading}>
          ← Back
        </button>
      </div>
    </section>
  );
}
