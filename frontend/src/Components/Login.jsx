import "./Login.css";
export default function Login({ onBack }) {
  const info = provider => window.alert(`${provider} sign-in will be connected after backend OAuth setup. This demo never asks for social account passwords or OTPs.`);
  return <section className="login-page"><div className="login-card">
    <p className="login-kicker">ACCOUNT ACCESS</p><h1>CONTINUE</h1>
    <p className="login-description">Social sign-in will be connected to this website through official OAuth in the backend phase.</p>
    <button className="social-button google" onClick={() => info("Google")}>Continue with Google</button>
    <button className="social-button facebook" onClick={() => info("Facebook")}>Continue with Facebook</button>
    <p className="login-safety">Never share your Free Fire, Google or Facebook password or OTP to anyone.</p>
    <button className="login-back" onClick={onBack}>← Back</button>
  </div></section>;
}
