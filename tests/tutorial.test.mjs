import test from "node:test";
import assert from "node:assert/strict";
import {
  getTutorialCompletionVersion,
  getTutorialCopy,
  getTutorialFaqs,
  getTutorialStorageKey,
  isTutorialAppRoute,
  TUTORIAL_VERSION,
} from "../lib/tutorial.ts";

const REQUIRED_STEPS = [
  "welcome",
  "home",
  "add",
  "history",
  "insights",
  "settings",
  "ready",
];

test("first-time tutorial recognizes native trailing-slash routes and web routes", () => {
  for (const route of ["/dashboard", "/add-shift", "/history", "/insights", "/settings", "/edit-shift", "/edit-shift/shift-123"]) {
    assert.equal(isTutorialAppRoute(route), true, route);
    assert.equal(isTutorialAppRoute(`${route}/`), true, `${route}/`);
  }
  for (const route of ["/", "/login/", "/signup/", "/auth/confirmed/", "/reset-password/", "/edit-shift-invalid"]) {
    assert.equal(isTutorialAppRoute(route), false, route);
  }
});

test("English and Spanish tutorials cover the same complete workflow", () => {
  const englishSteps = getTutorialCopy("en").steps.map((step) => step.id);
  const spanishSteps = getTutorialCopy("es").steps.map((step) => step.id);

  assert.deepEqual(englishSteps, REQUIRED_STEPS);
  assert.deepEqual(spanishSteps, REQUIRED_STEPS);
});

test("every tutorial step has useful bilingual content", () => {
  for (const language of ["en", "es"]) {
    for (const step of getTutorialCopy(language).steps) {
      assert.ok(step.title.length > 10);
      assert.ok(step.description.length > 30);
      assert.equal(step.bullets.length, 3);
    }

    const faqs = getTutorialFaqs(language);
    assert.ok(faqs.length >= 5);
    assert.ok(faqs.every((faq) => !faq.question.includes("Pro")));
  }
});

test("tutorial completion versions tolerate metadata and storage values", () => {
  assert.equal(getTutorialCompletionVersion(TUTORIAL_VERSION), 1);
  assert.equal(getTutorialCompletionVersion("1"), 1);
  assert.equal(getTutorialCompletionVersion(undefined), 0);
  assert.equal(getTutorialCompletionVersion("invalid"), 0);
  assert.equal(getTutorialStorageKey("user-123"), "wiwi:tutorial:user-123");
});
