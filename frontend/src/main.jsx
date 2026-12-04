/*
 * Viva: Starts the React application in the #root element from index.html.
 * BrowserRouter handles navigation, AuthProvider shares the session, and StrictMode helps expose unsafe effects in development.
 */

// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
// Written by: Haroon Maqbool

import "./shared/styles/theme.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App.jsx";
import { AuthProvider } from "./shared/session/AuthProvider.jsx";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing application root");
}

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
