// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Shows "Loading…" or an error while a page waits for its data.
// When the data is ready it calls children(data) to draw the page.

import { Notice } from "./Notice.jsx";

export function ResourceState({ resource, children }) {
  if (resource.error && !resource.data) {
    return (
      <Notice title="Could not load"
        action={<button className="button button-outline" onClick={resource.reload}>Try again</button>}>
        {resource.error.detail}
      </Notice>
    );
  }
  if (!resource.data) {
    return <p className="workspace-loading" role="status">Loading…</p>;
  }
  return children(resource.data);
}
