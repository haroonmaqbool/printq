/*
 * Viva: Tests the shared Fetch client with controlled responses.
 * The cases cover authentication, JSON, PDF upload and download formats, Django validation errors and request cancellation without starting Django.
 */

import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, apiRequest } from "../src/shared/api/client.js";

test("encodes JSON requests and attaches the session token", async (t) => {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "http://localhost:8000/api/orders/quote/");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.get("Authorization"), "Token demo-token");
    assert.equal(options.headers.get("Content-Type"), "application/json");
    assert.deepEqual(JSON.parse(options.body), { copies: 2 });
    return Response.json({ price: "20.00" });
  });
  const result = await apiRequest("/orders/quote/", { method: "POST", token: "demo-token", body: { copies: 2 } });
  assert.deepEqual(result, { price: "20.00" });
});

test("lets the browser set the multipart boundary for PDF uploads", async (t) => {
  const body = new FormData();
  body.append("file", new Blob(["%PDF"]), "audit.pdf");
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    assert.equal(options.body, body);
    assert.equal(options.headers.has("Content-Type"), false);
    return Response.json({ total_pages: 1 });
  });
  assert.equal((await apiRequest("/orders/check-pdf/", { method: "POST", body })).total_pages, 1);
});

test("returns binary downloads and handles an empty delete response", async (t) => {
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    if (options.method === "DELETE") return new Response(null, { status: 204 });
    assert.equal(options.headers.get("Accept"), "*/*");
    return new Response("%PDF", {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="audit.pdf"' },
    });
  });
  const file = await apiRequest("/orders/1/file/", { download: true });
  assert.equal(await file.blob.text(), "%PDF");
  assert.match(file.disposition, /audit\.pdf/);
  assert.equal(await apiRequest("/orders/1/", { method: "DELETE" }), null);
});

test("surfaces DRF field errors without discarding their details", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ file: ["This file could not be read as a PDF."] }, { status: 400 }));
  await assert.rejects(apiRequest("/orders/check-pdf/"), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 400);
    assert.deepEqual(error.fields, { file: ["This file could not be read as a PDF."] });
    return true;
  });
});

test("reports the rejected token when a protected request returns 401", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ detail: "Invalid token." }, { status: 401 }));
  const onUnauthorized = t.mock.fn();
  await assert.rejects(apiRequest("/auth/me/", { token: "expired", onUnauthorized }), { status: 401 });
  assert.deepEqual(onUnauthorized.mock.calls[0].arguments, ["expired"]);
});

test("distinguishes stopped requests from network failures", async (t) => {
  const controller = new AbortController();
  controller.abort();
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    if (options.signal?.aborted) throw options.signal.reason;
    throw new TypeError("Connection refused");
  });
  await assert.rejects(apiRequest("/orders/", { signal: controller.signal }), { name: "AbortError" });
  await assert.rejects(apiRequest("/orders/"), { status: 0 });
});
