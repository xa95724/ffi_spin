
import { rewards } from "../data/rewards";
import "./SpinWheel.css";

export default function SpinWheel({
  rotation,
  spinning,
  onSpin,
  hasWinner
}) {
  const slice = 360 / rewards.length;

  const colors = [
    "#9c27d5",
    "#24203b",
    "#d44b76",
    "#30214c",
    "#b87922",
    "#26223c",
    "#236b78"
  ];

  const background = `conic-gradient(
    ${rewards
      .map(
        (_, i) =>
          `${colors[i % colors.length]} ${i * slice}deg ${(i + 1) * slice}deg`
      )
      .join(",")}
  )`;

  return (
    <section className="spin-section" id="spin">

      <div className="section-kicker">
        SPECIAL REWARDS EVENT
      </div>

      <h2 className="section-title">
        LUCKY SPIN
      </h2>

      <p className="section-subtitle">
        Spin for a chance to see which featured reward is selected.
      </p>

      <div className="wheel-wrap">

        <div className="wheel-pointer" />

        <div className="wheel-rim">

          {/* Rotating Wheel */}
          <div
            className="spin-wheel"
            style={{
              background,
              transform: `rotate(${rotation}deg)`
            }}
          >

            {/* Rewards Rotate With Wheel */}
            {rewards.map((item, index) => {

              const angle = index * slice + slice / 2;

              return (
                <div
                  className="wheel-reward"
                  key={item.id}
                  style={{
                    transform: `
                      translate(-50%, -50%)
                      rotate(${angle}deg)
                      translateY(calc(-1 * var(--wheel-radius)))
                    `
                  }}
                >

                  {/* Counter Rotation Keeps Content Upright */}
                  <div
                    className="wheel-reward-inner"
                    style={{
                      transform: `rotate(${-angle}deg)`
                    }}
                  >

                    <img
                      src={item.image}
                      alt={item.name}
                      draggable="false"
                    />

                    <span>{item.name}</span>

                  </div>

                </div>
              );
            })}

          </div>

          {/* Stationary Center Hub */}
          <div className="wheel-hub">
            <span>SPIN</span>
          </div>

        </div>

      </div>

      <button
        className="spin-cta"
        onClick={onSpin}
        disabled={spinning || hasWinner}
      >
        {spinning
          ? "SPINNING..."
          : hasWinner
            ? "REWARD SELECTED"
            : "SPIN NOW"}
      </button>

    </section>
  );
}
