# Design, responsive behavior, and accessibility

## Visual direction

Use the Pressline references for PrintQ FCCU’s campus-service styling. Keep forms visually clear, with a strong primary action and restrained motion.

On sign-in, keep the full form in the first column and move the campus story below it on narrow screens. Use the existing portraits, blur only the rear layer by 3–6px, and keep the foreground and opaque dialogue bubbles clear. The dialogue is decorative. Keep equivalent printing and pickup guidance in accessible page copy and disable the brief entrance effect for reduced motion.

- Primary forest emerald: `#00603D`; supporting emerald: `#1F7A52`.
- Warm amber/cream status surface: `#F8E8B8` with dark readable text.
- Canvas: `#F2FCF5`; cards: `#FFFFFF`; ink: `#151D1A`.
- Error: `#BA1A1A`; use text/icon support, never color alone.
- Use low-contrast borders and restrained shadows. Avoid glassmorphism, heavy gradients, looping motion, and decorative effects that obscure status.
- Headings may use a serif such as Gelasio; UI copy uses a legible sans serif such as Lato; tokens and numeric queue data may use a mono face. Provide robust fallbacks and do not make webfont availability a functional dependency.
- Use an 8px-oriented spacing rhythm, 12-16px card radii, 8px controls, and a centered desktop content width near 1200px.

Put tokens in CSS custom properties. Reuse existing product tokens before adding variants. Keep animation near 120-220ms, honor `prefers-reduced-motion`, and never animate continuously.

## Responsive requirements

Design mobile first. Verify around 390px, a tablet width, and a laptop/desktop width; also test content between breakpoints. The expected breakpoints are approximately 600px and 1000px, but layout needs determine the exact query.

- Use a single fluid column and 16px page margins on phones.
- Turn dense shop tables into labeled cards or another semantically clear narrow layout.
- Keep tap targets at least 44 by 44 CSS pixels where practical.
- Avoid horizontal scrolling for ordinary content; allow deliberate overflow only for content that cannot meaningfully reflow.
- Keep primary actions reachable without hiding essential context.

## Accessibility baseline

- Use landmarks, a visible skip link, one meaningful page-level heading, and a logical heading hierarchy.
- Every input has a programmatic label, relevant hint, and linked error via `aria-describedby`; mark invalid fields with `aria-invalid`.
- Focus moves to the error summary or meaningful result after failed submission and route transitions where appropriate.
- Dialogs/popovers need correct focus behavior and Escape handling. Prefer non-modal inline disclosure for simple notification lists.
- Status updates use a restrained `aria-live` region. Do not announce every polling refresh.
- Icon-only controls require accessible names; decorative images use empty alt text; informative images receive concise alt text.
- Keyboard focus is always visible. Do not remove outlines without a strong replacement.
- Charts include a text/table equivalent and do not depend on color alone.
- Dates and times are readable in the user's locale while preserving the `Asia/Karachi` business meaning supplied by the API.

## Content language

Use calm, direct sentence case. Prefer explicit labels such as “Upload PDF”, “Order my copy”, and “Mark as printing”. Keep the domain vocabulary consistent: order, handout, queue, pickup token, need-by time, printing, ready, and collected. Do not expose internal exception text.
