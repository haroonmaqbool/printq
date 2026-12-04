// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Downloads a PDF from the API with the login token.

export async function savePdf(request, path, fallback, signal) {
  const { blob, disposition } = await request(path, { download: true, signal });
  if (signal?.aborted) return;
  const match = disposition?.match(/filename="?([^";]+)"?/i);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = (match?.[1] || fallback).split(/[\\/]/).pop();
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
