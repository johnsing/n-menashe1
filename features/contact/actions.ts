"use server";

import { consumeRateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";
import { getServiceSupabase } from "@/lib/supabase/server";

export interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  consent: boolean;
  locale: string;
  website?: string;
}

export type ContactSubmitResult =
  | { ok: true }
  | { ok: false; error: "validation" | "unavailable" | "rate-limited" };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOPICS = new Set(["general", "accessibility", "content", "other"]);

export async function submitContactMessage(
  input: ContactSubmission,
): Promise<ContactSubmitResult> {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "validation" };
  }

  // Hidden honeypot. Bots that fill every field get a silent success.
  if (typeof input.website === "string" && input.website.trim()) {
    return { ok: true };
  }

  const ip = await getClientIp();
  const rate = consumeRateLimit(
    `contact:${ip}`,
    RATE_LIMITS.contactMessage,
  );
  if (!rate.allowed) {
    return { ok: false, error: "rate-limited" };
  }

  const name = String(input.name ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  const email = String(input.email ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 254);
  const phone = String(input.phone ?? "").trim().slice(0, 40);
  const topic = String(input.topic ?? "general");
  const message = String(input.message ?? "").trim().slice(0, 4000);
  const locale = input.locale === "en" ? "en" : "he";

  if (input.consent !== true) {
    return { ok: false, error: "validation" };
  }

  if (name.length < 2 || !EMAIL_PATTERN.test(email) || message.length < 10) {
    return { ok: false, error: "validation" };
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return { ok: false, error: "unavailable" };
  }

  const { error } = await supabase.from("contact_messages").insert({
    name,
    email,
    phone,
    topic: TOPICS.has(topic) ? topic : "general",
    message,
    locale,
    status: "new",
  });

  if (error) {
    console.error("Contact message insert failed:", error.message);
    return { ok: false, error: "unavailable" };
  }

  return { ok: true };
}
