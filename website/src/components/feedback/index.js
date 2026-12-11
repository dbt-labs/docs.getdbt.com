import { useState } from "react";
import Link from "@docusaurus/Link";
import { ThumbsUp } from "./ThumbsUp";
import { ThumbsDown } from "./ThumbsDown";
import styles from "./styles.module.css";

const SOMETHING_ELSE = "Something else";
const UPDATE_THIS_DOC = "Update this doc";
// Reasons that open a prefilled GitHub issue as well as saving the vote
const ISSUE_OPTIONS = [SOMETHING_ELSE, UPDATE_THIS_DOC];
const GITHUB_NEW_ISSUE_URL =
  "https://github.com/dbt-labs/docs.getdbt.com/issues/new/choose";
const GITHUB_IMPROVE_DOCS_URL =
  "https://github.com/dbt-labs/docs.getdbt.com/issues/new";

// Opens the "Improve content" issue form with the page and feedback source filled in.
// The source line is how the feedback app links the issue back to the vote:
// "Docs feedback widget | negative | Update this doc"
const buildIssueUrl = (isPositive, option) => {
  const params = new URLSearchParams({
    template: "a-improve-docs.yml",
    page: window.location.href,
    source: `Docs feedback widget | ${isPositive ? "positive" : "negative"} | ${option}`,
  });
  return `${GITHUB_IMPROVE_DOCS_URL}?${params.toString()}`;
};

const HELPFUL_OPTIONS = [
  "It worked as expected",
  "It was easy to find the info I needed",
  "It was easy to understand the product and feature",
  "The docs are up to date",
  SOMETHING_ELSE,
];

const NOT_HELPFUL_OPTIONS = [
  "Help me get started faster",
  "Make it easier to find what I’m looking for",
  "Make it easier to understand the product and feature",
  UPDATE_THIS_DOC,
  SOMETHING_ELSE,
];

/**
 * Feedback component to handle visitor feedback for the current docs page.
 * Visitors pick a rating, then one predefined reason. "Something else"
 * and "Update this doc" also open a new GitHub issue instead of
 * collecting free text.
 * Rendered as a non-heading so it never shows up in the right-hand TOC.
 */
export const Feedback = () => {
  const [rating, setRating] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [status, setStatus] = useState(null); // null | loading | success | error

  const locked = status === "loading" || status === "success";
  const options = rating ? HELPFUL_OPTIONS : NOT_HELPFUL_OPTIONS;

  const handleRatingSelect = (value) => {
    if (locked) return;
    setRating(value);
    setSelectedOption(null);
    setStatus(null);
  };

  const submit = async (option) => {
    setStatus("loading");
    try {
      const token = await window.grecaptcha.execute(
        "6LdcbMEsAAAAAOMzfSqbwkS5beDLJBxqIedWFz6M",
        { action: "feedback_submission" }
      );

      const response = await fetch(
        "https://www.getdbt.com/api/submit-feedback",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            is_positive: rating,
            message: option,
            page_url: window.location.href,
            recaptcha_token: token,
          }),
        }
      );

      const data = await response.json();
      if (data?.error) throw new Error(data.error);

      setStatus("success");
    } catch (error) {
      setStatus("error");
    }
  };

  const handleOptionSelect = (option) => {
    if (locked) return;
    setSelectedOption(option);

    // Open the tab inside the click handler so popup blockers allow it
    if (ISSUE_OPTIONS.includes(option)) {
      window.open(
        buildIssueUrl(rating, option),
        "_blank",
        "noopener,noreferrer"
      );
    }

    submit(option);
  };

  return (
    <div className={styles.feedbackContainer} data-md-hide="true">
      <div className={styles.feedbackRow}>
        <p id="feedback-question" className={styles.feedbackQuestion}>
          Was this page helpful?
        </p>
        <div
          className={styles.feedbackButtons}
          role="group"
          aria-labelledby="feedback-question"
        >
          <button
            type="button"
            className={`${styles.feedbackButton} ${rating === true ? styles.feedbackButtonSelected : ""}`}
            onClick={() => handleRatingSelect(true)}
            aria-pressed={rating === true}
            disabled={locked}
          >
            <ThumbsUp />
            Yes
          </button>
          <button
            type="button"
            className={`${styles.feedbackButton} ${rating === false ? styles.feedbackButtonSelected : ""}`}
            onClick={() => handleRatingSelect(false)}
            aria-pressed={rating === false}
            disabled={locked}
          >
            <ThumbsDown />
            No
          </button>
        </div>
      </div>

      {rating !== null && status !== "success" && (
        <div className={styles.feedbackFollowUp}>
          <p id="feedback-followup" className={styles.feedbackPrompt}>
            {rating ? "What worked well?" : "How can we improve?"}
          </p>
          <ul
            className={styles.feedbackOptions}
            aria-labelledby="feedback-followup"
          >
            {options.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  className={`${styles.feedbackOption} ${selectedOption === option ? styles.feedbackOptionSelected : ""}`}
                  onClick={() => handleOptionSelect(option)}
                  aria-pressed={selectedOption === option}
                  disabled={locked}
                >
                  <span>{option}</span>
                  <span className={styles.feedbackOptionIcon} aria-hidden="true">
                    {ISSUE_OPTIONS.includes(option) ? "↗" : "→"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.feedbackStatus} role="status" aria-live="polite">
        {status === "loading" && "Sending…"}
        {status === "success" && "Thanks for the feedback!"}
        {status === "error" && "Couldn’t send feedback. Please try again."}
      </div>

      <div className={styles.feedbackFooter}>
        <div className={styles.feedbackLinks}>
          <Link
            href="https://www.getdbt.com/cloud/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy policy
          </Link>
          <Link
            href={GITHUB_NEW_ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Create a GitHub issue
          </Link>
        </div>
        <p className={styles.feedbackDisclaimer}>
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="https://policies.google.com/privacy">Privacy Policy</a> and{" "}
          <a href="https://policies.google.com/terms">Terms of Service</a>{" "}
          apply.
        </p>
      </div>
    </div>
  );
};
