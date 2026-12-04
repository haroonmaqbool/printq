// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Home page that explains PrintQ.

import { Link } from "react-router-dom";
import mark from "../../assets/logo.webp";
import stationery from "../../assets/campus-stationery.webp";
import { Icon } from "../../shared/ui/Icon.jsx";
import { CampusCrowd } from "./CampusCrowd.jsx";
import { PrintPreview } from "./PrintPreview.jsx";
import { useAuth } from "../../shared/session/useAuth.js";
import "./landing.css";

const steps = [
  {
    icon: "upload",
    title: "Send your file",
    description: "Upload a PDF or find a class handout. Choose your pages, copies, and print options, then see the price.",
  },
  {
    icon: "bell",
    title: "Follow your order",
    description: "Check the estimated ready time and get notified when your prints are ready.",
  },
  {
    icon: "pickup",
    id: "pickup",
    title: "Pick up at the counter",
    description: "Show your pickup token at the campus print shop. If you chose cash, pay when you collect.",
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const destination = user?.is_staff ? "/shop" : user ? "/" : "/login";
  const action = user?.is_staff ? "Open shop queue" : user ? "My Orders" : "Sign in";

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header" id="top">
        <div className="page-width header-inner">
          <a className="wordmark" href="#top">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </a>
          <nav aria-label="Main" className="header-links">
            <a href="#how-it-works">How it works</a>
            <a href="#pickup">Pickup</a>
          </nav>
          <Link className="button button-outline header-action" to={destination}>{action} <Icon name="arrow" /></Link>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-heading">
          <div className="page-width hero-copy">
            <p className="hero-label">The campus print shop</p>
            <h1 id="hero-heading">Campus printing, <em>on your schedule.</em></h1>
            <p className="hero-description">
              Send a PDF or class handout ahead, follow your order, and head to the print shop when it’s ready.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to={destination}>{action} <Icon name="arrow" /></Link>
              <a className="button button-text" href="#print-preview">Try the demo</a>
            </div>
            <p className="hero-credits">
              Built by <a href="https://github.com/mbscodes">Muhammad Bin Saleem</a>
              {" and "}<a href="https://github.com/haroonmaqbool">Haroon Maqbool</a>.
            </p>
          </div>
          <CampusCrowd />
        </section>

        <div className="page-width demo-visual">
          <img className="demo-photo" src={stationery} alt="" width="1376" height="768" loading="lazy" />
          <PrintPreview />
        </div>

        <section className="how-section" id="how-it-works" aria-labelledby="how-heading">
          <div className="page-width">
            <h2 id="how-heading">From PDF to pickup</h2>
            <ol className="steps">
              {steps.map((step) => (
                <li key={step.title} id={"id" in step ? step.id : undefined}>
                  <span className="step-icon"><Icon name={step.icon} /></span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="page-width site-footer">
        <a href="#top" className="wordmark footer-brand">PrintQ FCCU</a>
        <span>Campus print queue</span>
      </footer>
    </>
  );
}
