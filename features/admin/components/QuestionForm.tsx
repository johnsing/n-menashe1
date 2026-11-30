"use client";

import { useActionState } from "react";
import { FiPlus, FiSave } from "react-icons/fi";

import {
  QA_STATUSES,
  type QaQuestion,
} from "@/features/qa/lib/qa-data";
import type { Locale } from "@/lib/i18n";

import {
  createQuestionAction,
  updateQuestionAction,
  type QuestionFormState,
} from "../actions";
import {
  ADMIN_QA_STATUS_LABELS,
  adminMessages,
} from "../lib/messages";

const INITIAL_STATE: QuestionFormState = { error: "" };

interface QuestionFormProps {
  locale: Locale;
  mode: "create" | "edit";
  question?: QaQuestion;
}

export default function QuestionForm({
  locale,
  mode,
  question,
}: QuestionFormProps) {
  const [state, action, pending] = useActionState(
    mode === "edit" ? updateQuestionAction : createQuestionAction,
    INITIAL_STATE,
  );
  const copy = adminMessages[locale];
  const isEdit = mode === "edit";
  const submitLabel = isEdit
    ? pending
      ? copy["qa.form.updating"]
      : copy["qa.form.update"]
    : pending
      ? copy["qa.form.creating"]
      : copy["qa.form.create"];

  return (
    <form action={action} className="admin-form">
      {isEdit ? (
        <input type="hidden" name="id" value={question?.id ?? ""} />
      ) : null}

      {state.error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <div className="admin-field">
        <label htmlFor="admin-question-title">
          {copy["qa.form.title"]}
        </label>
        <input
          id="admin-question-title"
          className="input"
          type="text"
          name="title"
          defaultValue={question?.title ?? ""}
          placeholder={copy["qa.form.titlePlaceholder"]}
          required
          minLength={3}
          maxLength={180}
        />
      </div>

      <div className="admin-field">
        <label htmlFor="admin-question-details">
          {copy["qa.form.details"]}
        </label>
        <textarea
          id="admin-question-details"
          className="input admin-textarea"
          name="details"
          defaultValue={question?.details ?? ""}
          placeholder={copy["qa.form.detailsPlaceholder"]}
          required
          minLength={10}
          maxLength={4000}
          rows={6}
        />
      </div>

      <div className="admin-form-row">
        <div className="admin-field">
          <label htmlFor="admin-question-asker">
            {copy["qa.form.askerName"]}{" "}
            <span className="admin-optional">{copy["common.optional"]}</span>
          </label>
          <input
            id="admin-question-asker"
            className="input"
            type="text"
            name="askerName"
            defaultValue={question?.askerName ?? ""}
            placeholder={copy["qa.form.askerNamePlaceholder"]}
            maxLength={100}
          />
        </div>

        <div className="admin-field">
          <label htmlFor="admin-question-email">
            {copy["qa.form.askerEmail"]}{" "}
            <span className="admin-optional">{copy["common.optional"]}</span>
          </label>
          <input
            id="admin-question-email"
            className="input"
            type="email"
            name="askerEmail"
            defaultValue={question?.askerEmail ?? ""}
            dir="ltr"
            autoComplete="off"
            maxLength={254}
          />
          <p className="admin-hint">{copy["qa.form.emailHint"]}</p>
        </div>
      </div>

      <div className="admin-form-row">
        <div className="admin-field">
          <label htmlFor="admin-question-tags">
            {copy["qa.form.tags"]}{" "}
            <span className="admin-optional">{copy["common.optional"]}</span>
          </label>
          <input
            id="admin-question-tags"
            className="input"
            type="text"
            name="tags"
            defaultValue={question?.tags.join(", ") ?? ""}
            placeholder="Torah, Parasha"
            maxLength={180}
          />
          <p className="admin-hint">{copy["qa.form.tagsHint"]}</p>
        </div>

        <div className="admin-field">
          <label htmlFor="admin-question-status">
            {copy["qa.form.status"]}
          </label>
          <select
            id="admin-question-status"
            className="select"
            name="status"
            defaultValue={question?.status ?? "new"}
            required
          >
            {QA_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ADMIN_QA_STATUS_LABELS[locale][status]}
              </option>
            ))}
          </select>
          <p className="admin-hint">{copy["qa.form.statusHint"]}</p>
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="admin-question-answer">
          {copy["qa.form.answer"]}{" "}
          <span className="admin-optional">{copy["common.optional"]}</span>
        </label>
        <textarea
          id="admin-question-answer"
          className="input admin-textarea"
          name="answer"
          defaultValue={question?.answer ?? ""}
          placeholder={copy["qa.form.answerPlaceholder"]}
          maxLength={8000}
          rows={7}
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary admin-form-submit"
        disabled={pending}
        aria-busy={pending}
      >
        {isEdit ? (
          <FiSave aria-hidden="true" />
        ) : (
          <FiPlus aria-hidden="true" />
        )}
        {submitLabel}
      </button>
    </form>
  );
}
