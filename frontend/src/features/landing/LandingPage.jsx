// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Home page for visitors: what PrintQ does and links to sign in or register.

import { Link } from "react-router-dom";
import mark from "../../assets/logo.webp";
import { useAuth } from "../../shared/session/useAuth.js";
import "./landing.css";

const steps = [
  ["Upload", "Upload your PDF or pick a handout from your class. Choose pages, copies, colour and binding."],
  ["Get a token", "You see the price straight away and get a token number for your order."],
  ["Pick up", "You get a notification when it is printed. Show your token at the shop and pay in cash."],
];

export function LandingPage() {
  const { user } = useAuth();
  const home = user?.is_staff ? "/shop" : "/";

  return (
    <div className="landing">
      <header className="site-header">
        <div className="page-width landing-header">
          <Link className="wordmark" to="/welcome">
            <span className="brand-mark"><img src={mark} alt="" width="34" height="34" /></span>
            PrintQ FCCU
          </Link>
          {user ? (
            <Link className="button button-primary" to={home}>Go to my account</Link>
          ) : (
            <nav className="landing-links">
              <Link to="/login">Sign in</Link>
              <Link className="button button-primary" to="/register">Create account</Link>
            </nav>
          )}
        </div>
      </header>

      <main className="page-width">
        <section className="landing-hero">
          <h1>Skip the line at the print shop</h1>
          <p>
            Send your print order before you get to campus. The shop prints it in order of
            when you need it, and you just come and collect it.
          </p>
          {!user && (
            <div className="landing-actions">
              <Link className="button button-primary" to="/register">Create account</Link>
              <Link className="button button-outline" to="/login">Sign in</Link>
            </div>
          )}
        </section>

        <section className="landing-steps">
          <h2>How it works</h2>
          <ol>
            {steps.map(([title, text], index) => (
              <li key={title}>
                <span className="step-number">{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="page-width">
          CSCS342 Web Application Development project by Haroon Maqbool and Muhammad Bin Saleem
        </div>
      </footer>
    </div>
  );
}
