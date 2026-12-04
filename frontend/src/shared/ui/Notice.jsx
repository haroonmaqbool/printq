/*
 * Viva: Provides a reusable notice for states such as an empty list or an inaccessible item.
 * The page supplies the title, guidance and an optional recovery action.
 */

export function Notice({ title, children, action }) {
  return <section className="workspace-notice"><h2>{title}</h2>{children && <p>{children}</p>}{action}</section>;
}
