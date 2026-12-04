/*
 * Viva: Provides the common branded frame for sign-in, registration and verification screens.
 * An optional aside lets the sign-in screen show its illustration without putting account logic in the layout.
 */

import { Link } from "react-router-dom";
import mark from "../../assets/pressline-mark.webp";
import "./accounts.css";

export function AccountLayout({ title, description, children, aside }) {
  return (
    <div className={aside ? "account-layout account-layout--story" : "account-layout"}>
      <main className="account-main">
        <header className="account-brand">
          <Link className="wordmark" to="/welcome">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </Link>
        </header>
        <div className="account-content">
          <h1>{title}</h1>
          {description && <p className="account-description">{description}</p>}
          {children}
        </div>
      </main>
      {aside}
    </div>
  );
}
