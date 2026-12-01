"use server";

import { revalidatePath } from "next/cache";

import { consumeRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { getServiceSupabase } from "@/lib/supabase/server";

import { parseTagInput } from "./lib/qa-data";

export interface AskQuestionState {
  status: "idle" | "error" | "success";
  message: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Public visitors can only submit a question. Answers, publishing, and every
// edit happen in the admin dashboard.
export async function askQuestionAction(
  _previous: AskQuestionState,
  formData: FormData,
): Promise<AskQuestionState> {
  // Hidden honeypot: pretend the submission worked, but store nothing.
  if (String(formData.get("website") ?? "").trim()) {
    return {
      status: "success",
      message:
        "Thank you — your question was sent to the site team for review.",
    };
  }

  const ip = await getClientIp();
  const rate = consumeRateLimit(`qa:${ip}`, RATE_LIMITS.qaQuestion);
  if (!rate.allowed) {
    const minutes = Math.max(
      1,
      Math.ceil(rate.retryAfterSeconds / 60),
    );
    return {
      status: "error",
      message: `Too many questions were sent from this connection. Please try again in about ${minutes} minute(s).`,
    };
  }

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

  if (title.length < 3) {
    return {
      status: "error",
      message: "Please add a question title of at least 3 characters.",
    };
  }

  if (details.length < 10) {
    return {
      status: "error",
      message: "Please add at least 10 characters of detail.",
    };
  }

  if (askerEmail && !EMAIL_PATTERN.test(askerEmail)) {
    return {
      status: "error",
      message: "Please enter a valid email address, or leave it empty.",
    };
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return {
      status: "error",
      message:
        "Questions are not available right now. Please try again later.",
    };
  }

  const { error } = await supabase.from("qa_questions").insert({
    title,
    details,
    asker_name: askerName,
    asker_email: askerEmail,
    tags,
    answer: "",
    status: "new",
  });

  if (error) {
    console.error("Q&A insert failed:", error.message);
    return {
      status: "error",
      message:
        "Questions are not available right now. Please try again later.",
    };
  }

  revalidatePath("/qa");
  revalidatePath("/admin/qa");

  return {
    status: "success",
    message:
      "Thank you — your question was sent to the site team for review.",
  };
}
