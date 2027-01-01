
import { useState } from "react";

import Header from "../Components/Header.jsx";
import Footer from "../Components/Footer";
import SpinWheel from "../Components/SpinWheel";
import Congratulations from "../Components/Congratulations";
import Login from "../Components/Login";

import { rewards, rareRewards } from "../data/rewards";
import "./Home.css";

export default function Home() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showCongrats, setShowCongrats] = useState(false);
  const [page, setPage] = useState("home");

  const [selectedProvider, setSelectedProvider] = useState("");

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

  function selectProvider(provider) {
    setSelectedProvider(provider);
    setPage("login");
  }

  function handleGoHome() {
    setWinner(null);
    setShowCongrats(false);
    setSelectedProvider("");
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
                setPage("provider");
              }}
              onClose={() => setShowCongrats(false)}
            />
          )}

        </main>
      )}

      {/* PROVIDER SELECTION */}
      {page === "provider" && (
        <section className="login-page">
          <div className="login-card">

            <p className="login-kicker">ACCOUNT ACCESS</p>
            <h1>CONTINUE</h1>

            <p className="login-description">
              Choose your preferred account provider.
            </p>

            <button
              type="button"
              className="social-button google"
              onClick={() => selectProvider("google")}
            >
              <img src="/google.png" alt="" />
              Continue with Google
            </button>

            <button
              type="button"
              className="social-button facebook"
              onClick={() => selectProvider("facebook")}
            >
              <img src="/facebook.png" alt="" />
              Continue with Facebook
            </button>

            <p className="login-safety">
              These options only select a provider preference.
              They do not sign you into Google or Facebook.
              Enter only your FFI Spin account details on the next screen.
            </p>

            <button
              className="login-back"
              onClick={() => setPage("home")}
            >
              ← Back
            </button>

          </div>
        </section>
      )}

      {/* LOGIN / CLAIM FORM */}
      {page === "login" && (
        <Login
          provider={selectedProvider}
          onBack={() => setPage("provider")}
          onGoHome={handleGoHome}
        />
      )}

      <Footer />
    </>
  );
}
