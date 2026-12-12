import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");

test("dates move in whole days, across months and a leap day", () => {
  assert.equal(S.addDays("2026-12-12", 1), "2026-12-13");
  assert.equal(S.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(S.addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(S.addDays("2026-02-28", 1), "2026-03-01");
  assert.equal(S.addDays("2026-12-12", 0), "2026-12-12");
  assert.throws(() => S.addDays("12-12-2026", 1), /YYYY-MM-DD/);
  assert.throws(() => S.addDays("2026-12-12", 1.5), /رقم صحيح/);
});

test("the ease factor moves by the answer", () => {
  assert.equal(S.nextEase(2.5, 5), 2.6);
  assert.equal(S.nextEase(2.5, 4), 2.5);
  assert.equal(S.nextEase(2.5, 3), 2.36);
  assert.equal(S.nextEase(2.5, 0), 1.7);
  assert.equal(S.nextEase(1.5, 0), 1.3, "never below the floor");
  assert.throws(() => S.nextEase(2.5, 6), /من 0 لـ 5/);
  assert.throws(() => S.nextEase(2.5, 2.5), /رقم صحيح/);
});

test("a new card, then the second and third review", () => {
  const first = S.review({}, 4, "2026-12-12");
  assert.equal(first.repetitions, 1);
  assert.equal(first.interval, 1);
  assert.equal(first.ease, 2.5);
  assert.equal(first.due, "2026-12-13");
  const second = S.review(first, 4, first.due);
  assert.equal(second.repetitions, 2);
  assert.equal(second.interval, 6);
  assert.equal(second.due, "2026-12-19");
  const third = S.review(second, 4, second.due);
  assert.equal(third.repetitions, 3);
  assert.equal(third.interval, 15, "six days times the ease of 2.5");
  assert.equal(third.due, "2027-01-03");
});

test("a failure resets the card to tomorrow", () => {
  const mature = { ease: 2.5, repetitions: 5, interval: 40 };
  const lapsed = S.review(mature, 2, "2026-12-12");
  assert.equal(lapsed.lapsed, true);
  assert.equal(lapsed.repetitions, 0);
  assert.equal(lapsed.interval, 1);
  assert.equal(lapsed.due, "2026-12-13");
  assert.ok(lapsed.ease < 2.5);
});

test("what is due on a day", () => {
  const deck = [
    { id: "a", due: "2026-12-10" },
    { id: "b", due: "2026-12-12" },
    { id: "c", due: "2026-12-20" },
    { id: "d" }
  ];
  const day = S.reviewDay(deck, "2026-12-12");
  assert.equal(day.dueCount, 3, "the two overdue, the one due today and the new card");
  assert.deepEqual(day.cards.map((c) => c.isDue), [true, true, false, true]);
  assert.throws(() => S.reviewDay([], "2026-12-12"), /مفيش كروت/);
});

test("how late a card is", () => {
  assert.equal(S.daysBetween("2026-12-12", "2026-12-15"), 3);
  assert.equal(S.daysBetween("2026-12-15", "2026-12-12"), -3);
  assert.equal(S.daysBetween("2026-02-28", "2026-03-01"), 1);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.SpacedRepetition, "object");
  assert.equal(context.SpacedRepetition.addDays("2026-12-31", 1), "2027-01-01");
});