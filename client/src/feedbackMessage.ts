/** Matches the FastAPI feedback `message` field (`max_length=1000`). */
export const FEEDBACK_MESSAGE_MAX = 1000;

export const FEEDBACK_LIMIT_REACHED =
  "Character limit reached. You can enter up to 1,000 characters.";
export const FEEDBACK_LIMIT_TRUNCATED =
  "Message shortened to 1,000 characters. Extra text was not added.";

export type FeedbackMessageChange = {
  value: string;
  truncated: boolean;
  atLimit: boolean;
};

export function applyFeedbackMessage(
  next: string,
  max = FEEDBACK_MESSAGE_MAX,
): FeedbackMessageChange {
  const truncated = next.length > max;
  const value = truncated ? next.slice(0, max) : next;
  return { value, truncated, atLimit: value.length >= max };
}

export function feedbackCountLabel(length: number, max = FEEDBACK_MESSAGE_MAX): string {
  return `${length.toLocaleString("en-US")} / ${max.toLocaleString("en-US")}`;
}

export function feedbackCountAccessibilityLabel(
  length: number,
  max = FEEDBACK_MESSAGE_MAX,
): string {
  return `${length.toLocaleString("en-US")} of ${max.toLocaleString("en-US")} characters`;
}

export function feedbackLimitNotice(length: number, truncated: boolean, max = FEEDBACK_MESSAGE_MAX): string {
  if (truncated) return FEEDBACK_LIMIT_TRUNCATED;
  if (length >= max) return FEEDBACK_LIMIT_REACHED;
  return "";
}

/** Apply successive keyboard characters the way a controlled field would. */
export function typeFeedbackCharacters(current: string, typed: string, max = FEEDBACK_MESSAGE_MAX): FeedbackMessageChange {
  let value = current;
  let truncated = false;
  for (const character of typed) {
    const next = applyFeedbackMessage(value + character, max);
    value = next.value;
    truncated = next.truncated;
  }
  return { value, truncated, atLimit: value.length >= max };
}

/** Apply a paste at the caret, matching a textarea paste into the current value. */
export function pasteFeedbackText(
  current: string,
  pasted: string,
  selectionStart = current.length,
  selectionEnd = current.length,
  max = FEEDBACK_MESSAGE_MAX,
): FeedbackMessageChange {
  const start = Math.max(0, Math.min(selectionStart, current.length));
  const end = Math.max(start, Math.min(selectionEnd, current.length));
  return applyFeedbackMessage(current.slice(0, start) + pasted + current.slice(end), max);
}
