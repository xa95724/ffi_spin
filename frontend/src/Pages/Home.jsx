
import { useState } from "react";

import Header from "../Components/Header.jsx";
import Footer from "../Components/Footer";
import SpinWheel from "../Components/SpinWheel";
import Congratulations from "../Components/Congratulations";
import ClaimReward from "../Components/ClaimReward";
import Login from "../Components/Login";

import { rewards, rareRewards } from "../data/rewards";
import "./Home.css";

export default function Home() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const [page, setPage] = useState("home");

  // Store Free Fire UID temporarily
  const [pendingUid, setPendingUid] = useState("");

  function spin() {
    if (spinning || winner) return;

    const selected =
      rareRewards[Math.floor(Math.random() * rareRewards.length)];

    const visualIndex = rewards.findIndex(
      item => item.id === selected.id
    );

    const slice = 360 / rewards.length;
    const center = visualIndex * slice + slice / 2;
    const stopAt = 360 * 6 + (360 - center);

    setSpinning(true);
    setRotation(current => current + stopAt);

    window.setTimeout(() => {
      setWinner(selected);
      setSpinning(false);
      setShowCongrats(true);

      if ("vibrate" in navigator) {
        navigator.vibrate([120, 60, 180, 60, 260]);
      }
    }, 5300);
  }

  function handleGoHome() {
    setWinner(null);
    setShowCongrats(false);
    setPendingUid("");
    setRotation(0);
    setPage("home");
  }

  return (
    <>
      <Header />

      {page === "home" && (
        <main className="home-main">
          <section className="home-hero">
            <p>FREE FIRE INDIA SPIN</p>

            <h1>
              SPIN <span>&</span> WIN
            </h1>

            <p>Explore the featured rewards wheel.</p>
          </section>

          <SpinWheel
            rotation={rotation}
            spinning={spinning}
            onSpin={spin}
            hasWinner={!!winner}
          />

          <section className="featured-rewards" id="rewards">
            <h2>FEATURED REWARDS</h2>
            <p>Only these five rare rewards can be selected.</p>

            <div className="reward-grid">
              {rareRewards.map(item => (
                <article className="reward-tile" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <h3>{item.name}</h3>
                  <span>FEATURED</span>
                </article>
              ))}
            </div>
          </section>

          {showCongrats && (
            <Congratulations
              reward={winner}
              onContinue={() => {
                setShowCongrats(false);
                setPage("claim");
              }}
              onClose={() => setShowCongrats(false)}
            />
          )}
        </main>
      )}

      {page === "claim" && winner && (
        <ClaimReward
          reward={winner}
          onBack={() => setPage("home")}
          onLogin={(uid) => {
            setPendingUid(uid);
            setPage("login");
          }}
        />
      )}

      {page === "login" && (
        <Login
          uid={pendingUid}
          onBack={() => setPage("claim")}
          onGoHome={handleGoHome}
        />
      )}

      <Footer />
    </>
  );
}
