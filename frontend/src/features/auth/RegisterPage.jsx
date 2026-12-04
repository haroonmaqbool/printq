/*
 * Viva: Connects the public registration route to the shared email form in registration mode.
 * Registration creates a student account. Access to ordering starts after the email is verified and the student signs in.
 */

import { AccountEmailForm } from "./AccountEmailForm.jsx";

export function RegisterPage() {
  return <AccountEmailForm isRegistration />;
}
