
import "./Login.css";

export default function Login({
  onBack,
  onGoogleLogin,
  onFacebookLogin,
  loading = false,
  error = ""
}) {
  return (
    <section className="login-page">
      <div className="login-card">

        <p className="login-kicker">ACCOUNT ACCESS</p>

        <h1>CONTINUE</h1>

        <p className="login-description">
          Sign in to continue with your reward claim.
        </p>

        {error && (
          <p className="login-error">
            {error}
          </p>
        )}

        <button
          className="social-button google"
          onClick={onGoogleLogin}
          disabled={loading}
        >
          <img src="/google.png" alt="Google" />
          {loading ? "PLEASE WAIT..." : "Continue with Google"}
        </button>

        <button
          className="social-button facebook"
          onClick={onFacebookLogin}
          disabled={loading}
        >
          <img src="/facebook.png" alt="Facebook" />
          {loading ? "PLEASE WAIT..." : "Continue with Facebook"}
        </button>

        <p className="login-safety">
          Never share your Google or Facebook password or OTP.
        </p>

        <button
          className="login-back"
          onClick={onBack}
          disabled={loading}
        >
          ← Back
        </button>

      </div>
    </section>
  );
}
