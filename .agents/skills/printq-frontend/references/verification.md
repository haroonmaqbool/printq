# Frontend verification

## Validation matrix

- Register: required unique username, valid unique email, password at least eight characters, matching confirmation.
- Login: both fields required; distinguish invalid credentials from an unverified account.
- Resend: valid email; display the same completion message whether the account exists.
- Order: exactly one source, page range within total pages, copies 1-50, future need-by and valid binding. Disclose cash at pickup.
- Upload/handout: PDF selection, 10 MB client-side size hint, title at most 100 characters, course code shaped like letters-dash-numbers.
- Prices: positive numeric values with currency-aware display.

Client validation improves feedback but must not suppress or rewrite authoritative server errors.

## High-value behavior checks

1. Anonymous navigation to protected routes returns to login without flashing protected data.
2. A student cannot enter shop routes or see another student's action controls.
3. Registration, verification success/failure, login, logout, and session rehydration work after refresh.
4. Upload and handout order modes are mutually exclusive and submit correct payload types.
5. Quote responses cannot race and overwrite newer input.
6. Edit/delete disappear or fail clearly after an order becomes paid or leaves `pending`.
7. Orders display unpaid until Django records collection. There is no checkout dependency.
8. Polling starts/stops correctly and does not duplicate under React Strict Mode.
9. Queue order, batch counts, status controls, authenticated download, price editing, and chart text alternatives work for a shop user.
10. Empty, loading, offline, 400, 401, 403, 404, and server-error states are visible and actionable.

## Accessibility and responsive checks

Complete a keyboard-only pass through changed flows. Check visible focus, labels/errors, live messages, and route/page titles. Test at approximately 390px, 768px, and 1440px, at 200% zoom, with reduced motion, and with long content where relevant. Check console and network errors. Apply browser checks to mounted UI and exercise API helpers through their connected flows. Confirm status and chart meaning survives grayscale.

## Commands and evidence

Use scripts present in `frontend/package.json`; do not invent tooling solely to satisfy a checklist. At minimum run the production build (`npm run build`) after implementation. Run existing unit/integration/E2E checks when present and relevant. If there are no automated checks, report that gap and list the manual scenarios actually exercised.

Do not claim browser behavior from static inspection alone. When browser access is available, verify the changed flow against the running frontend and backend.
