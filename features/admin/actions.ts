"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { consumeRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import {
  isQaStatus,
  parseTagInput,
  type QaQuestionInput,
} from "@/features/qa/lib/qa-data";
import {
  isVideoCategory,
  validateVideoId,
} from "@/features/videos/lib/video-data";

import {
  addAdminQuestion,
  addAdminVideo,
  deleteAdminQuestion,
  deleteAdminVideo,
  deleteContactMessage,
  updateAdminQuestion,
  updateContactMessageStatus,
} from "./lib/admin-data";
import { isAdminEmail } from "./lib/admin-users";
import { requireAdmin } from "./lib/auth";
import { isAdminDevBypassEnabled } from "./lib/dev-bypass";
import { getAdminI18n } from "./lib/i18n";
import { formatAdminMessage } from "./lib/messages";
import { clearAdminSession, setAdminSession } from "./lib/session";
import { signInWithEmail } from "./lib/supabase-auth";
import type { ContactStatus } from "./lib/types";

export interface LoginState {
  error: string;
}

export interface VideoFormState {
  status: "idle" | "success" | "error";
  message: string;
}

export interface QuestionFormState {
  error: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_STATUSES: ContactStatus[] = ["new", "read", "archived"];
const MAX_QUESTION_ANSWER = 8000;

type QuestionFieldError =
  | "title"
  | "details"
  | "email"
  | "answer"
  | "status";

const QUESTION_ERROR_KEYS = {
  title: "qa.form.error.title",
  details: "qa.form.error.details",
  email: "qa.form.error.email",
  answer: "qa.form.error.answer",
  status: "qa.form.error.status",
} as const;

type ParsedQuestion =
  | { ok: true; input: QaQuestionInput }
  | { ok: false; error: QuestionFieldError };

function parseQuestionForm(formData: FormData): ParsedQuestion {
  const title = String(formData.get("title") ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
  const details = String(formData.get("details") ?? "")
    .trim()
    .slice(0, 4000);
  const askerName = String(formData.get("askerName") ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  const askerEmail = String(formData.get("askerEmail") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 254);
  const tags = parseTagInput(String(formData.get("tags") ?? ""));
  const answer = String(formData.get("answer") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (title.length < 3) return { ok: false, error: "title" };
  if (details.length < 10) return { ok: false, error: "details" };

  if (askerEmail && !EMAIL_PATTERN.test(askerEmail)) {
    return { ok: false, error: "email" };
  }

  if (answer.length > MAX_QUESTION_ANSWER) {
    return { ok: false, error: "answer" };
  }

  if (!isQaStatus(status)) return { ok: false, error: "status" };

  return {
    ok: true,
    input: {
      title,
      details,
      askerName,
      askerEmail,
      tags,
      answer,
      status,
    },
  };
}

export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const { t } = await getAdminI18n();

  const ip = await getClientIp();
  const rate = consumeRateLimit(
    `admin-login:${ip}`,
    RATE_LIMITS.adminLogin,
  );
  if (!rate.allowed) {
    return { error: t("login.error.rateLimited") };
  }

  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: t("login.error.required") };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { error: t("login.error.invalidEmail") };
  }

  let result: Awaited<ReturnType<typeof signInWithEmail>>;
  try {
    result = await signInWithEmail(email, password);
  } catch {
    return {
      error: t("login.error.network"),
    };
  }

  if (!result.ok) {
    if (result.reason === "not-configured") {
      return {
        error: t("login.error.notConfigured"),
      };
    }

    return { error: t("login.error.credentials") };
  }

  if (!(await isAdminEmail(result.user.email))) {
    return { error: t("login.error.forbidden") };
  }

  try {
    await setAdminSession(result.user);
  } catch {
    return {
      error: t("login.error.session"),
    };
  }

  redirect("/admin");
}

export async function logoutAction() {
  await clearAdminSession();

  // In bypass mode /admin/login redirects straight back, so logout should
  // leave the dashboard instead of looping.
  if (isAdminDevBypassEnabled()) redirect("/");

  redirect("/admin/login");
}

export async function addVideoAction(
  _previous: VideoFormState,
  formData: FormData,
): Promise<VideoFormState> {
  await requireAdmin();
  const { t } = await getAdminI18n();

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 140);
  const speaker = String(formData.get("speaker") ?? "")
    .trim()
    .slice(0, 80);
  const category = String(formData.get("category") ?? "").trim();

  if (validateVideoId(id)) {
    return {
      status: "error",
      message: t("videoForm.error.id"),
    };
  }

  if (!title) {
    return { status: "error", message: t("videoForm.error.title") };
  }

  if (!isVideoCategory(category)) {
    return { status: "error", message: t("videoForm.error.category") };
  }

  try {
    const outcome = await addAdminVideo({
      id,
      title,
      speaker,
      category,
    });

    if (outcome === "duplicate") {
      return {
        status: "error",
        message: t("videoForm.error.duplicate"),
      };
    }
  } catch {
    return {
      status: "error",
      message: t("videoForm.error.save"),
    };
  }

  revalidatePath("/admin/videos");
  revalidatePath("/videos");

  return {
    status: "success",
    message: formatAdminMessage(t("videoForm.success"), { title }),
  };
}

export async function deleteVideoAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/videos?error=missing");

  try {
    await deleteAdminVideo(id);
  } catch {
    redirect("/admin/videos?error=delete");
  }

  revalidatePath("/admin/videos");
  revalidatePath("/videos");
  redirect("/admin/videos?deleted=1");
}

export async function updateMessageStatusAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (
    !id ||
    !(CONTACT_STATUSES as string[]).includes(status)
  ) {
    redirect("/admin/messages?error=status");
  }

  try {
    await updateContactMessageStatus(id, status as ContactStatus);
  } catch {
    redirect(`/admin/messages/${id}?error=status`);
  }

  revalidatePath("/admin/messages");
  revalidatePath(`/admin/messages/${id}`);
  redirect(`/admin/messages/${id}?updated=1`);
}

export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/messages?error=missing");

  try {
    await deleteContactMessage(id);
  } catch {
    redirect("/admin/messages?error=delete");
  }

  revalidatePath("/admin/messages");
  redirect("/admin/messages?deleted=1");
}

export async function createQuestionAction(
  _previous: QuestionFormState,
  formData: FormData,
): Promise<QuestionFormState> {
  await requireAdmin();
  const { t } = await getAdminI18n();

  const parsed = parseQuestionForm(formData);
  if (!parsed.ok) {
    return { error: t(QUESTION_ERROR_KEYS[parsed.error]) };
  }

  let id: string;
  try {
    id = await addAdminQuestion(parsed.input);
  } catch {
    return { error: t("qa.form.error.save") };
  }

  revalidatePath("/admin/qa");
  revalidatePath("/qa");
  redirect(`/admin/qa/${id}?created=1`);
}

export async function updateQuestionAction(
  _previous: QuestionFormState,
  formData: FormData,
): Promise<QuestionFormState> {
  await requireAdmin();
  const { t } = await getAdminI18n();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: t("qa.form.error.id") };

  const parsed = parseQuestionForm(formData);
  if (!parsed.ok) {
    return { error: t(QUESTION_ERROR_KEYS[parsed.error]) };
  }

  try {
    await updateAdminQuestion(id, parsed.input);
  } catch {
    return { error: t("qa.form.error.save") };
  }

  revalidatePath("/admin/qa");
  revalidatePath(`/admin/qa/${id}`);
  revalidatePath("/qa");
  revalidatePath(`/qa/${id}`);
  redirect(`/admin/qa/${id}?updated=1`);
}

export async function deleteQuestionAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) redirect("/admin/qa?error=missing");

  try {
    await deleteAdminQuestion(id);
  } catch {
    redirect("/admin/qa?error=delete");
  }

  revalidatePath("/admin/qa");
  revalidatePath("/qa");
  redirect("/admin/qa?deleted=1");
}
