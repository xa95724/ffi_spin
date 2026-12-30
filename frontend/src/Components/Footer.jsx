
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">

        <div className="footer-brand">
          <img
            className="garena-logo"
            src="/garena_logo.png"
            alt="Garena Logo"
          />
          <span>Garena</span>
        </div>

        <div className="footer-right">
          <nav className="footer-links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#parents">For Parents FAQ</a>
            <a href="#terms">Terms of Service</a>
          </nav>

          <p className="footer-disclaimer">
            Copyright © Garena International. Trademarks belong
            to their respective owners. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}
