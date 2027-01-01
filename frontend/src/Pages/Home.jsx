
import { useState } from "react";
import {
  signInWithPopup
} from "firebase/auth";

import {
  auth,
  googleProvider,
  facebookProvider
} from "../firebase";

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

  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  async function handleSocialLogin(provider) {
    if (loading) return;

    setLoading(true);
    setLoginError("");

    try {
      // Open official Google/Facebook login popup
      const result = await signInWithPopup(auth, provider);

      // Get Firebase ID token
      const token = await result.user.getIdToken();

      // Send token to our backend for verification
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Login failed. Please try again."
        );
      }

      // Login successful — return to reward claim page
      setPage("claim");

    } catch (error) {
      console.error("Social Login Error:", error);

      const messages = {
        "auth/popup-closed-by-user":
          "Login popup was closed. Please try again.",
        "auth/popup-blocked":
          "Popup blocked by browser. Please allow popups.",
        "auth/unauthorized-domain":
          "This website domain is not authorized in Firebase.",
        "auth/operation-not-allowed":
          "This login provider is not enabled yet.",
        "auth/account-exists-with-different-credential":
          "An account already exists with a different login method."
      };

      setLoginError(
        messages[error.code] ||
        error.message ||
        "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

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

  function reset() {
    setWinner(null);
    setShowCongrats(false);
    setPage("home");
    setRotation(0);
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
          onLogin={() => setPage("login")}
        />
      )}

      {page === "login" && (
        <Login
          onBack={() => {
            setLoginError("");
            setPage("claim");
          }}
          onGoogleLogin={() =>
            handleSocialLogin(googleProvider)
          }
          onFacebookLogin={() =>
            handleSocialLogin(facebookProvider)
          }
          loading={loading}
          error={loginError}
        />
      )}

      <Footer />
    </>
  );
}
