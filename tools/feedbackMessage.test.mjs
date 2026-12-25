import assert from "node:assert/strict";
import test from "node:test";
import {
  applyFeedbackMessage,
  FEEDBACK_LIMIT_REACHED,
  FEEDBACK_LIMIT_TRUNCATED,
  FEEDBACK_MESSAGE_MAX,
  feedbackCountAccessibilityLabel,
  feedbackCountLabel,
  feedbackLimitNotice,
  pasteFeedbackText,
  typeFeedbackCharacters,
} from "../client/src/feedbackMessage.ts";

function typed(length) {
  return "k".repeat(length);
}

test("keyboard input at 999, 1000 and 1001 characters", () => {
  const at999 = typeFeedbackCharacters("", typed(999));
  assert.equal(at999.value.length, 999);
  assert.equal(at999.truncated, false);
  assert.equal(at999.atLimit, false);
  assert.equal(feedbackLimitNotice(at999.value.length, at999.truncated), "");
  assert.equal(feedbackCountLabel(at999.value.length), "999 / 1,000");

  const at1000 = typeFeedbackCharacters(at999.value, "k");
  assert.equal(at1000.value.length, FEEDBACK_MESSAGE_MAX);
  assert.equal(at1000.truncated, false);
  assert.equal(at1000.atLimit, true);
  assert.equal(feedbackLimitNotice(at1000.value.length, at1000.truncated), FEEDBACK_LIMIT_REACHED);
  assert.equal(feedbackCountLabel(at1000.value.length), "1,000 / 1,000");
  assert.equal(feedbackCountAccessibilityLabel(at1000.value.length), "1,000 of 1,000 characters");

  const at1001 = typeFeedbackCharacters(at1000.value, "k");
  assert.equal(at1001.value.length, FEEDBACK_MESSAGE_MAX);
  assert.equal(at1001.value, at1000.value);
  assert.equal(at1001.truncated, true);
  assert.equal(feedbackLimitNotice(at1001.value.length, at1001.truncated), FEEDBACK_LIMIT_TRUNCATED);
});

test("paste at 999, 1000 and 1001 characters", () => {
  const paste999 = pasteFeedbackText("", typed(999));
  assert.equal(paste999.value.length, 999);
  assert.equal(paste999.truncated, false);
  assert.equal(feedbackLimitNotice(paste999.value.length, paste999.truncated), "");

  const paste1000 = pasteFeedbackText("", typed(1000));
  assert.equal(paste1000.value.length, 1000);
  assert.equal(paste1000.truncated, false);
  assert.equal(paste1000.atLimit, true);
  assert.equal(feedbackLimitNotice(paste1000.value.length, paste1000.truncated), FEEDBACK_LIMIT_REACHED);

  const paste1001 = pasteFeedbackText("", typed(1001));
  assert.equal(paste1001.value, typed(1000));
  assert.equal(paste1001.truncated, true);
  assert.equal(feedbackLimitNotice(paste1001.value.length, paste1001.truncated), FEEDBACK_LIMIT_TRUNCATED);

  const pasteOntoExisting = pasteFeedbackText(typed(999), "xy");
  assert.equal(pasteOntoExisting.value, typed(999) + "x");
  assert.equal(pasteOntoExisting.truncated, true);
  assert.equal(applyFeedbackMessage(typed(1001)).value.length, 1000);
});
