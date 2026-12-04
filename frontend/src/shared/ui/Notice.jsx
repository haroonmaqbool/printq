// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Message box for empty lists and similar cases.

export function Notice({ title, children, action }) {
  return <section className="workspace-notice"><h2>{title}</h2>{children && <p>{children}</p>}{action}</section>;
}
