"use client";

import { useActionState, useEffect, useRef } from "react";
import { FiPlus } from "react-icons/fi";

import {
  VIDEO_CATEGORIES,
  type VideoCategory,
} from "@/features/videos/lib/video-data";
import type { Locale } from "@/lib/i18n";

import { addVideoAction, type VideoFormState } from "../actions";
import { adminMessages } from "../lib/messages";

const INITIAL_STATE: VideoFormState = { status: "idle", message: "" };

export default function AddVideoForm({ locale }: { locale: Locale }) {
  const [state, action, pending] = useActionState(
    addVideoAction,
    INITIAL_STATE,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const copy = adminMessages[locale];

  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="admin-form">
      <div className="admin-form-row">
        <div className="admin-field">
          <label htmlFor="admin-video-id">
            {copy["videoForm.id"]}
          </label>
          <input
            id="admin-video-id"
            className="input"
            type="text"
            name="id"
            dir="ltr"
            placeholder="JHeBK-2JDz0"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={11}
            required
          />
          <p className="admin-hint">{copy["videoForm.idHint"]}</p>
        </div>

        <div className="admin-field">
          <label htmlFor="admin-video-category">
            {copy["videoForm.category"]}
          </label>
          <select
            id="admin-video-category"
            className="select"
            name="category"
            required
            defaultValue=""
          >
            <option value="" disabled>
              {copy["videoForm.chooseCategory"]}
            </option>
            {VIDEO_CATEGORIES.map((category: VideoCategory) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-field">
        <label htmlFor="admin-video-title">
          {copy["videoForm.title"]}
        </label>
        <input
          id="admin-video-title"
          className="input"
          type="text"
          name="title"
          maxLength={140}
          placeholder={copy["videoForm.titlePlaceholder"]}
          required
        />
      </div>

      <div className="admin-field">
        <label htmlFor="admin-video-speaker">
          {copy["videoForm.speaker"]}{" "}
          <span className="admin-optional">
            {copy["common.optional"]}
          </span>
        </label>
        <input
          id="admin-video-speaker"
          className="input"
          type="text"
          name="speaker"
          maxLength={80}
          placeholder={copy["videoForm.speakerPlaceholder"]}
        />
      </div>

      {state.message ? (
        <p
          className={
            state.status === "error"
              ? "admin-alert admin-alert-error"
              : "admin-alert admin-alert-success"
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn-primary admin-form-submit"
        disabled={pending}
        aria-busy={pending}
      >
        <FiPlus aria-hidden="true" />
        {pending
          ? copy["videoForm.submitting"]
          : copy["videoForm.submit"]}
      </button>
    </form>
  );
}
