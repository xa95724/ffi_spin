
import { useState } from "react";
import "./Login.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Login({ provider, onBack, onGoHome }) {
  const [mode, setMode] = useState("register");
  const [uid, setUid] = useState("");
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

      const body = {
        uid,
        id,
        password,
        provider
      };

      if (mode === "register") {
        body.name = name;
      }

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
      console.error("Account Error:", err);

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
        <div className="login-card success-card">
          <div className="success-icon">✓</div>

          <p className="login-kicker">ACCOUNT ACCESS</p>

          <h1>SUCCESS!</h1>

          <p className="login-description">
            {mode === "register"
              ? "Your account has been created successfully."
              : "You have logged in successfully."}
          </p>

          <button
            type="button"
            className="auth-submit"
            onClick={onGoHome}
          >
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

        <h1>
          {mode === "register" ? "CREATE ACCOUNT" : "WELCOME BACK"}
        </h1>

        <p className="login-description">
          {mode === "register"
            ? "Enter your details to create your FFI Spin account."
            : "Enter your account details to continue."}
        </p>

        <div className="selected-provider">
          Selected option:{" "}
          <strong>
            {provider === "google" ? "Google" : "Facebook"}
          </strong>
        </div>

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
          <input
            type="text"
            placeholder="Free Fire UID"
            value={uid}
            onChange={e =>
              setUid(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            inputMode="numeric"
            maxLength={10}
            required
          />

          {mode === "register" && (
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Enter your account ID (email)"
            value={id}
            onChange={e => setId(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your website password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            minLength={8}
            required
          />

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}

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

        <button
          type="button"
          className="login-back"
          onClick={onBack}
          disabled={loading}
        >
          ← Back
        </button>
      </div>
    </section>
  );
}
