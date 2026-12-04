// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Page title with an optional back link and buttons.

import { Link } from "react-router-dom";

export function PageHeading({ title, description, actions, back }) {
  return (
    <header className="workspace-heading">
      <div>
        {back && <Link to={back[0]} className="workspace-back">← {back[1]}</Link>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="workspace-actions">{actions}</div>}
    </header>
  );
}
