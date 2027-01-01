
import { useState } from "react";
import "./Login.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Login({
  provider,
  onBack,
  onGoHome
}) {
  const [uid, setUid] = useState("");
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
      const response = await fetch(
        `${API_URL}/api/auth/claim`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            uid,
            id,
            password,
            provider
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Gift claim failed."
        );
      }

      setSuccess(true);

    } catch (err) {
      console.error("Gift Claim Error:", err);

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

          <p className="login-kicker">FFI SPIN REWARDS</p>

          <h1>SUCCESS!</h1>

          <p className="login-description">
            Your gift claim has been submitted successfully.
          </p>

          <button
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

        <h1>LOGIN</h1>

        <p className="login-description">
          Enter your FFI Spin account details.
        </p>

        <div className="selected-provider">
          Selected option:{" "}
          <strong>
            {provider === "google" ? "Google" : "Facebook"}
          </strong>
        </div>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Free Fire UID"
            value={uid}
            onChange={e =>
              setUid(
                e.target.value.replace(/\D/g, "").slice(0, 10)
              )
            }
            inputMode="numeric"
            maxLength={10}
            required
          />

          <input
            type="email"
            placeholder="Enter your FFI Spin account ID"
            value={id}
            onChange={e => setId(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter your FFI Spin password"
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
            {loading ? "PLEASE WAIT..." : "SUBMIT CLAIM"}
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
