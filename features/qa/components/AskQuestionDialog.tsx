"use client";

import { useActionState, useRef } from "react";
import { FiArrowUpCircle, FiCheckCircle, FiX } from "react-icons/fi";

import { useDialogFocus } from "@/components/useDialogFocus";

import {
  askQuestionAction,
  type AskQuestionState,
} from "../actions";

const INITIAL_STATE: AskQuestionState = { status: "idle", message: "" };

interface AskQuestionDialogProps {
  onClose: () => void;
}

export default function AskQuestionDialog({
  onClose,
}: AskQuestionDialogProps) {
  const [state, action, pending] = useActionState(
    askQuestionAction,
    INITIAL_STATE,
  );
  const titleRef = useRef<HTMLInputElement>(null);
  const dialogRef = useDialogFocus<HTMLDivElement>({
    open: true,
    onClose,
    initialFocus: titleRef,
  });

  return (
    <div
      className="qa-modal-backdrop"
      data-lenis-prevent="true"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="qa-modal"
        data-lenis-prevent="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="qa-modal-title"
        aria-describedby="qa-modal-desc"
      >
        <div className="qa-modal-head">
          <div>
            <p className="qa-kicker">New question</p>
            <h2 id="qa-modal-title">Ask the Community</h2>
          </div>
          <button
            type="button"
            className="qa-modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <FiX aria-hidden="true" />
          </button>
        </div>

        {state.status === "success" ? (
          <>
            <div className="qa-form-success" role="status">
              <FiCheckCircle aria-hidden="true" />
              <p>{state.message}</p>
            </div>
            <div className="qa-form-actions">
              <button type="button" className="btn qa-submit" onClick={onClose}>
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="qa-modal-desc" id="qa-modal-desc">
              Share enough context for the site team to understand your
              question. Questions are reviewed before they appear publicly.
            </p>

            <form action={action} className="qa-form">
              {state.status === "error" ? (
                <p className="qa-form-error" role="alert">
                  {state.message}
                </p>
              ) : null}

              <div className="form-honeypot" aria-hidden="true">
                <label htmlFor="qa-website">Website</label>
                <input
                  id="qa-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="qa-field">
                <label className="qa-label" htmlFor="qa-author">
                  Your name <span className="qa-optional">Optional</span>
                </label>
                <input
                  id="qa-author"
                  className="input"
                  type="text"
                  name="askerName"
                  placeholder="e.g. David L."
                  autoComplete="name"
                  maxLength={100}
                />
              </div>

              <div className="qa-field">
                <label className="qa-label" htmlFor="qa-email">
                  Email <span className="qa-optional">Optional</span>
                </label>
                <input
                  id="qa-email"
                  className="input"
                  type="email"
                  name="askerEmail"
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                />
              </div>

              <div className="qa-field">
                <label className="qa-label" htmlFor="qa-title">
                  Question title <span className="qa-required">Required</span>
                </label>
                <input
                  ref={titleRef}
                  id="qa-title"
                  className="input"
                  type="text"
                  name="title"
                  placeholder="e.g. What does 'chesed' mean in Genesis 24?"
                  required
                  minLength={3}
                  maxLength={180}
                />
              </div>

              <div className="qa-field">
                <label className="qa-label" htmlFor="qa-details">
                  Details <span className="qa-required">Required</span>
                </label>
                <textarea
                  id="qa-details"
                  className="input qa-textarea"
                  name="details"
                  placeholder="Give some context — sources, what you've read, where you're stuck…"
                  required
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                />
              </div>

              <div className="qa-field">
                <label className="qa-label" htmlFor="qa-tags">
                  Tags <span className="qa-optional">Comma separated</span>
                </label>
                <input
                  id="qa-tags"
                  className="input"
                  type="text"
                  name="tags"
                  placeholder="e.g. Torah, Parasha"
                  maxLength={120}
                />
              </div>

              <div className="qa-form-actions">
                <button
                  type="button"
                  className="btn qa-cancel"
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn qa-submit"
                  disabled={pending}
                  aria-busy={pending}
                >
                  <FiArrowUpCircle aria-hidden="true" />
                  {pending ? "Sending…" : "Send Question"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
