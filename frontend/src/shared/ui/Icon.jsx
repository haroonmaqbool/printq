/*
 * Viva: Renders a named inline SVG icon from the shared icon set.
 * The SVGs are decorative when used beside controls. The surrounding text or button label supplies the accessible name.
 */

const paths = {
  arrow: <><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8m-8 4h5" /></>,
  pickup: <><path d="M5 7h14l2 14H3L5 7Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3m-6 6 2 2 4-4" /></>,
  play: <path d="m8 5 12 7-12 7Z" />,
  stop: <rect x="6" y="6" width="12" height="12" rx="1" />,
  upload: <><path d="M12 16V3m-5 5 5-5 5 5" /><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>,
};

export function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
