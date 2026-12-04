// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Gets the error message for one form field.

export function fieldError(error, field) {
  const value = error?.fields?.[field];
  return Array.isArray(value) ? value.join(" ") : value;
}
