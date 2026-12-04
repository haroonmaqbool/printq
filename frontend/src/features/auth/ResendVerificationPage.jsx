/*
 * Viva: Connects the resend-verification route to the email-only mode of the shared form.
 * The response stays generic so the screen does not disclose whether an address has an account.
 */

import { AccountEmailForm } from "./AccountEmailForm.jsx";

export function ResendVerificationPage() {
  return <AccountEmailForm />;
}
