import "./Congratulations.css";
export default function Congratulations({reward,onContinue,onClose}) {
  if(!reward)return null;
  return <div className="congrats-backdrop" role="dialog" aria-modal="true" aria-labelledby="congrats-title">
    <div className="congrats-panel"><button className="congrats-close" onClick={onClose} aria-label="Close">×</button>
      <div className="congrats-rays">✦　✧　✦</div><p className="congrats-kicker">YOUR SPIN RESULT</p>
      <h2 id="congrats-title">CONGRATULATIONS!</h2>
      <div className="congrats-item"><img src={reward.image} alt={reward.name}/><h3>{reward.name}</h3><span>FEATURED REWARD</span></div>
      <p className="congrats-copy">This is a preview of the Spin Wining reward.</p>
      <button className="congrats-claim" onClick={onContinue}>CONTINUE</button>
    </div>
  </div>;
}
