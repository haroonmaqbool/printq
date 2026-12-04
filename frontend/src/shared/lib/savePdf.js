/*
 * Viva: Downloads a protected PDF through the authenticated request function.
 * It briefly creates a browser object URL from the returned Blob and revokes it after starting the download.
 */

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
