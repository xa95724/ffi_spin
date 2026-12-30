import { useState } from "react";
import "./ClaimReward.css";
export default function ClaimReward({ reward, onBack, onLogin }) {
  const [uid, setUid] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const validUid = /^\d{6,12}$/.test(uid);
  function submit(e) { e.preventDefault(); if (validUid) setSubmitted(true); }
  return <section className="claim-page"><div className="claim-card">
    <p className="claim-kicker">REWARD CLAIM</p><h1>PLAYER DETAILS</h1>
    <div className="claim-reward-preview"><img src={reward.image} alt={reward.name} /><div><span>Selected reward</span><strong>{reward.name}</strong></div></div>
    {!submitted ? <form onSubmit={submit}><label htmlFor="player-uid">Free Fire Player UID</label>
      <input id="player-uid" inputMode="numeric" autoComplete="off" value={uid} onChange={e => setUid(e.target.value.replace(/\D/g, "").slice(0, 12))} placeholder="Enter your numeric UID" />
      <small>Enter max 10 digit UID for this reward.</small>
      <button className="claim-submit" disabled={!validUid}>CONTINUE</button>
    </form> : <div className="claim-success"><h2>REQUEST SAVED</h2><p>UID: {uid}</p><button className="claim-submit" onClick={onLogin}>LOGIN FF ACCOUNT TO CLAIM REWARD</button></div>}
    <button className="claim-back" onClick={onBack}>← Back to spin</button>
  </div></section>;
}
