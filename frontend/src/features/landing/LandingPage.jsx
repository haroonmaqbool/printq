// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Welcome screen with the moving crowd, a sign in button and the how it works popup.

import { useRef } from "react";
import { Link } from "react-router-dom";
import mark from "../../assets/logo.webp";
import { Icon } from "../../shared/ui/Icon.jsx";
import { CampusCrowd } from "./CampusCrowd.jsx";
import { HowItWorks } from "./HowItWorks.jsx";
import { useAuth } from "../../shared/session/useAuth.js";
import "./landing.css";

export function LandingPage() {
  const { user } = useAuth();
  const howItWorks = useRef(null);
  const destination = user?.is_staff ? "/shop" : user ? "/" : "/login";
  const action = user?.is_staff ? "Open shop queue" : user ? "My Orders" : "Sign in";

  return (
    <div className="welcome-page">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="page-width header-inner">
          <a className="wordmark" href="#top">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </a>
          <nav className="header-links">
            <button type="button" onClick={() => howItWorks.current.showModal()}>How it works</button>
            <Link className="button button-outline" to={destination}>{action} <Icon name="arrow" /></Link>
          </nav>
        </div>
      </header>

      <main className="welcome-main" id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-heading">
          <div className="page-width hero-copy">
            <h1 id="hero-heading">Campus printing, on your schedule</h1>
            <p className="hero-description">
              Send a PDF or class handout ahead, follow your order, and head to the print shop when it’s ready.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to={destination}>{action} <Icon name="arrow" /></Link>
            </div>
            <p className="hero-credits">
              Built by <a href="https://github.com/haroonmaqbool">Haroon Maqbool</a>
              {" and "}<a href="https://github.com/mbscodes">Muhammad Bin Saleem</a>.
            </p>
          </div>
          <CampusCrowd />
        </section>
      </main>
      <HowItWorks dialogRef={howItWorks} />
    </div>
  );
}
