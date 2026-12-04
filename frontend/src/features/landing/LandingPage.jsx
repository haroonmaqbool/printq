// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Welcome screen and entry points to the print-order walkthrough.

import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import mark from "../../assets/logo.webp";
import { Icon } from "../../shared/ui/Icon.jsx";
import { CampusCrowd } from "./CampusCrowd.jsx";
import { PrintPreview } from "./PrintPreview.jsx";
import { useAuth } from "../../shared/session/useAuth.js";
import "./landing.css";

export function LandingPage() {
  const { user } = useAuth();
  const dialog = useRef(null);
  const [demoStep, setDemoStep] = useState(null);
  const destination = user?.is_staff ? "/shop" : user ? "/" : "/login";
  const action = user?.is_staff ? "Open shop queue" : user ? "My Orders" : "Sign in";

  function openDemo(event, step) {
    event.currentTarget.focus();
    setDemoStep(step);
    dialog.current.showModal();
  }

  return (
    <div className="welcome-page">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="page-width header-inner">
          <a className="wordmark" href="#top">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </a>
          <nav aria-label="Main" className="header-links">
            <button type="button" aria-haspopup="dialog" onClick={(event) => openDemo(event, 0)}>How it works</button>
            <button type="button" aria-haspopup="dialog" onClick={(event) => openDemo(event, 2)}>Pickup</button>
          </nav>
          <Link className="button button-outline header-action" to={destination}>{action} <Icon name="arrow" /></Link>
        </div>
      </header>

      <main className="welcome-main" id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-heading">
          <div className="page-width hero-copy">
            <p className="hero-label">The campus print shop</p>
            <h1 id="hero-heading">Campus printing, <em>on your schedule.</em></h1>
            <p className="hero-description">
              Send a PDF or class handout ahead, follow your order, and head to the print shop when it’s ready.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to={destination}>{action} <Icon name="arrow" /></Link>
              <button className="button button-text" type="button" aria-haspopup="dialog" onClick={(event) => openDemo(event, 0)}>
                Try the demo
              </button>
            </div>
            <p className="hero-credits">
              Built by <a href="https://github.com/mbscodes">Muhammad Bin Saleem</a>
              {" and "}<a href="https://github.com/haroonmaqbool">Haroon Maqbool</a>.
            </p>
          </div>
          <CampusCrowd />
        </section>
      </main>
      <PrintPreview dialogRef={dialog} stepIndex={demoStep} onStepChange={setDemoStep} />
    </div>
  );
}
