
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import "./Congratulations.css";

const introText = "CONGRATULATIONS";

export default function Congratulations({
  reward,
  onContinue,
  onClose
}) {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!reward || !rootRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Stage 1: Dark cinematic background
      tl.fromTo(
        ".congrats-backdrop",
        { opacity: 0 },
        { opacity: 1, duration: 0.5 }
      );

      // Stage 2: Golden banner pops up from center
      tl.fromTo(
        ".intro-title",
        {
          scale: 0.25,
          opacity: 0,
          y: 25,
          filter: "blur(12px)"
        },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.75,
          ease: "back.out(1.7)"
        }
      );

      // Letters appear from left to right
      tl.fromTo(
        ".congrats-letter",
        {
          opacity: 0,
          x: -14,
          y: 8,
          scale: 0.7
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.3,
          stagger: 0.045,
          ease: "power2.out"
        },
        "-=0.3"
      );

      // Lightning activation
      tl.to(
        ".lightning-layer",
        {
          opacity: 1,
          duration: 0.15
        },
        "-=0.45"
      );

      // Dramatic lightning flashes
      tl.to(
        ".lightning-bolt",
        {
          opacity: 1,
          strokeDashoffset: 0,
          duration: 0.35,
          stagger: 0.08,
          ease: "power2.out"
        },
        "<"
      );

      // Banner impact shake
      tl.to(
        ".intro-title",
        {
          x: 5,
          duration: 0.05,
          repeat: 7,
          yoyo: true,
          ease: "none"
        }
      );

      // Lightning disappears
      tl.to(".lightning-layer", {
        opacity: 0,
        duration: 0.35
      });

      // Stage 3: Banner moves up and shrinks
      tl.to(".intro-title", {
        scale: 0.45,
        y: -125,
        opacity: 0,
        filter: "blur(5px)",
        duration: 0.8,
        ease: "power3.inOut"
      });

      // Stage 4: Reward card entrance
      tl.fromTo(
        ".congrats-panel",
        {
          scale: 0.65,
          y: 55,
          opacity: 0
        },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "back.out(1.5)"
        },
        "-=0.3"
      );

      // Reward image reveal
      tl.fromTo(
        ".reward-image",
        {
          scale: 0,
          rotation: -25
        },
        {
          scale: 1,
          rotation: 0,
          duration: 0.9,
          ease: "elastic.out(1, 0.4)"
        },
        "-=0.35"
      );

      // Reward details
      tl.fromTo(
        ".reward-details",
        {
          opacity: 0,
          y: 15
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.4
        },
        "-=0.3"
      );

      // Continue button
      tl.fromTo(
        ".congrats-claim",
        {
          opacity: 0,
          y: 20
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: "power2.out"
        }
      );

      // Continuous reward glow
      gsap.to(".reward-glow", {
        scale: 1.3,
        opacity: 0.8,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });

      // Floating particles
      gsap.utils.toArray(".reward-particle").forEach(
        (particle, index) => {
          gsap.fromTo(
            particle,
            {
              y: 20,
              x: 0,
              opacity: 0,
              scale: 0
            },
            {
              y: -65 - (index % 4) * 12,
              x: Math.sin(index * 1.5) * 55,
              opacity: 1,
              scale: 1,
              duration: 1.5 + (index % 3) * 0.3,
              delay: 3.1 + index * 0.07,
              repeat: -1,
              yoyo: true,
              repeatDelay: 0.2,
              ease: "sine.inOut"
            }
          );
        }
      );

    }, rootRef);

    return () => ctx.revert();
  }, [reward]);

  if (!reward) return null;

  return (
    <div
      ref={rootRef}
      className="congrats-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="congrats-title"
    >
      {/* Opening Congratulations animation */}
      <div className="intro-stage">

        <div className="intro-title">
          <h1 id="congrats-title" className="intro-banner">
            {Array.from(introText).map((letter, index) => (
              <span
                className="congrats-letter"
                key={`${letter}-${index}`}
              >
                {letter}
              </span>
            ))}
          </h1>
        </div>

        {/* Yellow and purple lightning */}
        <svg
          className="lightning-layer"
          viewBox="0 0 400 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            className="lightning-bolt bolt-yellow"
            d="M70 20 L125 100 L95 125 L180 260"
          />

          <path
            className="lightning-bolt bolt-purple"
            d="M330 10 L270 95 L310 130 L220 270"
          />

          <path
            className="lightning-bolt bolt-yellow"
            d="M15 150 L105 165 L75 200 L150 280"
          />

          <path
            className="lightning-bolt bolt-purple"
            d="M385 140 L300 165 L330 200 L255 285"
          />
        </svg>

      </div>

      {/* Final reward card */}
      <div className="congrats-panel">

        <button
          className="congrats-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>

        <p className="congrats-kicker">
          ✦ YOUR SPIN RESULT ✦
        </p>

        <div className="card-heading">
          CONGRATULATIONS!
        </div>

        <div className="title-line" />

        <p className="congrats-subtitle">
          YOU HAVE UNLOCKED A SPECIAL REWARD
        </p>

        <div className="congrats-item">

          <div className="reward-glow" />

          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="reward-particle"
            />
          ))}

          <img
            className="reward-image"
            src={reward.image}
            alt={reward.name}
          />

          <div className="reward-details">
            <h3>{reward.name}</h3>

            <span className="reward-label">
              ★ LEGENDARY REWARD ★
            </span>
          </div>

        </div>

        <p className="congrats-copy">
          Your lucky spin has revealed its reward!
        </p>

        <button
          className="congrats-claim"
          onClick={onContinue}
        >
          CONTINUE <span>➜</span>
        </button>

      </div>
    </div>
  );
}
