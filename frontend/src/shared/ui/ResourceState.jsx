// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Shows loading or an error while a page loads its data.

import { Notice } from "./Notice.jsx";

export function ResourceState({ resource, children }) {
  if (resource.loading) return <p className="workspace-loading" role="status">Loading…</p>;
  if (resource.error && resource.data === null) {
    const missing = resource.error.status === 404;
    const forbidden = resource.error.status === 403;
    return <Notice title={missing ? "Not found" : forbidden ? "Access restricted" : "Could not load"}
      action={!missing && !forbidden && <button className="button button-outline" onClick={resource.reload}>Try again</button>}>
      {resource.error.detail}
    </Notice>;
  }
  return (
    <>
      {resource.error && <div className="workspace-live-error" role="status">
        <p>Could not refresh. Showing the last loaded results.</p>
        <button type="button" className="button button-outline" onClick={resource.reload}>Refresh</button>
      </div>}
      {children(resource.data)}
    </>
  );
}
