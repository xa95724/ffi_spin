
import { useState } from "react";
import "./ClaimReward.css";

export default function ClaimReward({ reward, onBack, onLogin }) {
  const [uid, setUid] = useState("");
  const [error, setError] = useState("");

  function submit(e) {
    e.preventDefault();

    if (!/^\d{6,10}$/.test(uid)) {
      setError("Please enter a valid Free Fire UID.");
      return;
    }

    setError("");
    onLogin(uid);
  }

  return (
    <section className="claim-page">
      <div className="claim-card">
        <p className="claim-kicker">REWARD CLAIM</p>

        <h1>ENTER YOUR UID</h1>

        {reward && (
          <div className="claim-reward">
            <img src={reward.image} alt={reward.name} />
            <h2>{reward.name}</h2>
          </div>
        )}

        <form onSubmit={submit}>
          <input
            type="text"
            value={uid}
            onChange={(e) =>
              setUid(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="Enter Free Fire UID"
            inputMode="numeric"
            maxLength={10}
          />

          {error && <p className="claim-error">{error}</p>}

          <button type="submit" disabled={!uid}>
            CONTINUE
          </button>
        </form>

        <button className="claim-back" onClick={onBack}>
          ← Back
        </button>
      </div>
    </section>
  );
}
