/*
 * Viva: Reads a named validation error from the normalized API error.
 * Django can return a list of messages for one field. The helper combines those messages for the form.
 */

export function fieldError(error, field) {
  const value = error?.fields?.[field];
  return Array.isArray(value) ? value.join(" ") : value;
}
