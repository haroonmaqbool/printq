/*
 * Viva: Provides a consistent page heading with optional description, back link and actions.
 * It keeps the main task and its controls in the same place across student and shop screens.
 */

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
