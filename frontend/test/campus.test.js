/*
 * Viva: Tests date conversion at campus midnight, PKR precision and order display helpers.
 * These are small regression checks for details that can be easy to miss in manual browser testing.
 */

import assert from "node:assert/strict";
import test from "node:test";
import { campusDate, campusInput, campusTimestamp, money } from "../src/shared/lib/campus.js";
import { orderTitle, tokenLabel } from "../src/features/orders/orderPresentation.js";

test("preserves the campus calendar date and wall time at midnight", () => {
  const stored = "2026-12-04T19:15:00Z";
  assert.equal(campusDate(stored), "5 Dec 2026");
  assert.equal(campusInput(stored), "2026-12-05T00:15");
  assert.equal(new Date(campusTimestamp(campusInput(stored))).toISOString(), "2026-12-04T19:15:00.000Z");
});

test("formats PKR, pickup tokens, and file titles consistently", () => {
  assert.match(money("42.50"), /^PKR\s42\.50$/);
  assert.equal(tokenLabel(7), "007");
  assert.equal(tokenLabel(1234), "1234");
  assert.equal(orderTitle({ handout_title: "Lab Manual", file_name: "private/order.pdf" }), "Lab Manual");
  assert.equal(orderTitle({ file_name: "private/order.pdf" }), "order.pdf");
});
