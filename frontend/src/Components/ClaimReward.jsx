
import { useState } from "react";
import "./ClaimReward.css";

// Local development: backend URL
// Render deploy hone ke baad yahan Render URL lagana.
const API_URL = "https://ffi-spin.onrender.com";

export default function ClaimReward({ reward, onBack, onLogin }) {
  const [uid, setUid] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const validUid = /^\d{6,12}$/.test(uid);

  async function submit(e) {
    e.preventDefault();

    if (!validUid || loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/uid`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uid }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "UID registration failed.");
      }

      setSubmitted(true);
    } catch (err) {
      console.error("UID API Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Backend se connection nahi ho pa raha. Please try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="claim-page">
      <div className="claim-card">
        <p className="claim-kicker">REWARD CLAIM</p>
        <h1>PLAYER DETAILS</h1>

        <div className="claim-reward-preview">
          <img src={reward.image} alt={reward.name} />
          <div>
            <span>Selected reward</span>
            <strong>{reward.name}</strong>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={submit}>
            <label htmlFor="player-uid">Free Fire Player UID</label>

            <input
              id="player-uid"
              inputMode="numeric"
              autoComplete="off"
              value={uid}
              onChange={(e) => {
                setUid(e.target.value.replace(/\D/g, "").slice(0, 12));
                setError("");
              }}
              placeholder="Enter your numeric UID"
            />

            <small>Enter your numeric Player UID (6–12 digits).</small>

            {error && <p className="claim-error">{error}</p>}

            <button
              className="claim-submit"
              type="submit"
              disabled={!validUid || loading}
            >
              {loading ? "SAVING UID..." : "CONTINUE"}
            </button>
          </form>
        ) : (
          <div className="claim-success">
            <h2>REQUEST SAVED</h2>
            <p>UID: {uid}</p>
            <button className="claim-submit" onClick={onLogin}>
              CONTINUE
            </button>
          </div>
        )}

        <button className="claim-back" onClick={onBack}>
          ← Back to spin
        </button>
      </div>
    </section>
  );
}
