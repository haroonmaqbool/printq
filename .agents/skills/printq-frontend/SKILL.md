---
name: printq-frontend
description: Build, change, or review the PrintQ React frontend, including student and shop routes, forms, API integration, polling, responsive UI, accessibility, and frontend verification. Use for frontend work in this repository.
---

# PrintQ FCCU frontend

Build a clear, responsive interface for the campus print queue while preserving the product rules enforced by the Django API.

## Establish context

Use `README.md`, the Django URLconf, and serializers for the current cash-at-pickup release. If available, read `PROJECT.md` for original course and product context. The approved frontend plan adds the public `/welcome` route and the PrintQ FCCU name. Verify the actual endpoint methods, permissions, payloads, and responses before wiring each UI.

Use React JavaScript/JSX, Vite, React Router, Fetch API, and CSS3. Keep API integration in the shared fetch helper and session state in the auth provider. Do not add TypeScript, Tailwind, Bootstrap, Axios, Redux, chart libraries, or component kits.

Use **PrintQ FCCU** in user-facing copy. Preserve historical asset filenames and treat the Pressline files as visual references.

## Work by user journey

1. Map the route and component to its Django app and verify the endpoint exists. Deliver against real APIs. Protected shells may indicate unavailable workflows while APIs are pending.
2. Keep server-owned facts server-owned: price, payment state, token, permissions, status progression, page count validation, and ready-time prediction are never trusted from browser state.
3. Implement every observable state: initial, loading, success, empty, field error, API error, network failure, forbidden, unauthenticated, and retry where useful.
4. Keep forms accessible and validate early for usability, while assuming the server will repeat authoritative validation.
5. Preserve responsive behavior at phone, tablet, and desktop widths. Prefer semantic HTML and shared CSS variables/components over page-specific duplication.
6. Build one component at a time. Run its relevant audit checks, fix failures, and advance once the gate passes.

## Non-negotiable behavior

- Send `Authorization: Token <token>` after login through one fetch helper.
- Use JSON for ordinary requests and `FormData` for PDF uploads; never set a multipart `Content-Type` manually.
- On `401`, clear stale authentication and return the user to `/login`. Represent `403`, `404`, validation, and network errors distinctly.
- Student routes cannot expose shop actions. Shop routes require `is_staff`; hiding a button is not authorization.
- Live quotes are previews only. Display the price returned by the server and expect create/edit responses to be authoritative.
- Status actions only move `pending -> printing -> ready -> collected`.
- Poll notifications and the shop queue every five seconds only while their authenticated view is active; clean up timers and avoid overlapping requests.
- Payment is cash at pickup. Django marks the order paid when shop staff record collection.
- PDFs are limited to 10 MB and must ultimately be validated by the backend. The UI supports either an uploaded file or a handout, never both.
- Never render uploaded PDFs through a public media URL; use authenticated download endpoints.

## Read the relevant reference

- For routes, roles, journeys, and page states, read [references/routes-and-journeys.md](references/routes-and-journeys.md).
- For API calls, authentication, uploads, and polling, read [references/api-integration.md](references/api-integration.md).
- For visual language, responsive behavior, content, and accessibility, read [references/design-and-accessibility.md](references/design-and-accessibility.md).
- For validation, test coverage, build checks, and completion criteria, read [references/verification.md](references/verification.md).
- For backend dependencies and a requested pre-commit reset, read [references/delivery.md](references/delivery.md).

## Completion gate

Do not call frontend work complete until the affected route works for the correct role, keyboard and narrow-screen use remain viable, API failures produce useful feedback, timers/requests are cleaned up, and the production build succeeds. If the repository lacks automated tests, say so and document the manual flows actually checked.
