import "server-only";

import { getServiceSupabase } from "@/lib/supabase/server";
import {
  QA_STATUSES,
  normalizeQaQuestion,
  type QaQuestion,
  type QaQuestionInput,
  type QaStatus,
} from "@/features/qa/lib/qa-data";
import {
  normalizeVideo,
  type Video,
} from "@/features/videos/lib/video-data";

import type {
  AdminStats,
  AdminVideo,
  ContactMessage,
  ContactStatus,
  ContactTopic,
  MessageCounts,
  QaCounts,
} from "./types";

const CONTACT_STATUSES: ContactStatus[] = ["new", "read", "archived"];
const CONTACT_TOPICS: ContactTopic[] = [
  "general",
  "accessibility",
  "content",
  "other",
];
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function getDatabase() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    throw new Error("Supabase service role is not configured.");
  }
  return supabase;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function isContactStatus(value: unknown): value is ContactStatus {
  return (
    typeof value === "string" &&
    (CONTACT_STATUSES as readonly string[]).includes(value)
  );
}

function isContactTopic(value: unknown): value is ContactTopic {
  return (
    typeof value === "string" &&
    (CONTACT_TOPICS as readonly string[]).includes(value)
  );
}

function toContactMessage(row: unknown): ContactMessage | null {
  if (!isRecord(row)) return null;

  const id = stringValue(row.id);
  const name = stringValue(row.name).trim();
  const email = stringValue(row.email).trim();
  const message = stringValue(row.message).trim();
  const createdAt = stringValue(row.created_at);

  if (!id || !name || !email || !message || !createdAt) return null;

  return {
    id,
    name,
    email,
    phone: stringValue(row.phone).trim(),
    topic: isContactTopic(row.topic) ? row.topic : "general",
    message,
    locale: row.locale === "en" ? "en" : "he",
    status: isContactStatus(row.status) ? row.status : "new",
    createdAt,
    updatedAt: stringValue(row.updated_at, createdAt),
  };
}

export async function listAdminVideos(): Promise<AdminVideo[]> {
  const supabase = getDatabase();
  const { data, error } = await supabase
    .from("videos")
    .select("id, title, speaker, category, created_at")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows: unknown[] = data ?? [];
  const videos: AdminVideo[] = [];

  for (const row of rows) {
    const video = normalizeVideo(row);
    if (!video) continue;

    const createdAt =
      isRecord(row) && typeof row.created_at === "string"
        ? row.created_at
        : "";

    videos.push({ ...video, createdAt });
  }

  return videos;
}

export async function addAdminVideo(
  video: Video,
): Promise<"added" | "duplicate"> {
  const supabase = getDatabase();
  const { error } = await supabase.from("videos").insert({
    id: video.id,
    title: video.title,
    speaker: video.speaker,
    category: video.category || null,
  });

  if (!error) return "added";

  // The YouTube ID is the primary key, so a duplicate returns 23505.
  if (error.code === "23505") return "duplicate";

  throw new Error(error.message);
}

export async function deleteAdminVideo(id: string) {
  const supabase = getDatabase();
  const { error } = await supabase.from("videos").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ---------------------------------------------------------------------------
// Q&A
// ---------------------------------------------------------------------------

const QA_COLUMNS =
  "id, title, details, asker_name, asker_email, tags, answer, status, created_at, updated_at";

export async function listAdminQuestions(
  status?: QaStatus,
  limit = 200,
): Promise<QaQuestion[]> {
  const supabase = getDatabase();
  let query = supabase
    .from("qa_questions")
    .select(QA_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows: unknown[] = data ?? [];
  return rows.flatMap((row) => {
    const question = normalizeQaQuestion(row);
    return question ? [question] : [];
  });
}

export async function getAdminQuestion(
  id: string,
): Promise<QaQuestion | null> {
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = getDatabase();
  const { data, error } = await supabase
    .from("qa_questions")
    .select(QA_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return normalizeQaQuestion(data);
}

export async function addAdminQuestion(
  question: QaQuestionInput,
): Promise<string> {
  const supabase = getDatabase();
  const { data, error } = await supabase
    .from("qa_questions")
    .insert({
      title: question.title,
      details: question.details,
      asker_name: question.askerName,
      asker_email: question.askerEmail,
      tags: question.tags,
      answer: question.answer,
      status: question.status,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const id = isRecord(data) ? stringValue(data.id) : "";
  if (!id) throw new Error("The question was created without an id.");

  return id;
}

export async function updateAdminQuestion(
  id: string,
  question: QaQuestionInput,
) {
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid question id.");

  const supabase = getDatabase();
  const { error } = await supabase
    .from("qa_questions")
    .update({
      title: question.title,
      details: question.details,
      asker_name: question.askerName,
      asker_email: question.askerEmail,
      tags: question.tags,
      answer: question.answer,
      status: question.status,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteAdminQuestion(id: string) {
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid question id.");

  const supabase = getDatabase();
  const { error } = await supabase
    .from("qa_questions")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function getQaCounts(): Promise<QaCounts> {
  const supabase = getDatabase();
  const results = await Promise.all(
    QA_STATUSES.map((status) =>
      supabase
        .from("qa_questions")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  const error = results.find((result) => result.error)?.error;
  if (error) throw new Error(error.message);

  const counts: QaCounts = {
    all: 0,
    new: 0,
    published: 0,
    archived: 0,
  };

  QA_STATUSES.forEach((status, index) => {
    const count = results[index]?.count ?? 0;
    counts[status] = count;
    counts.all += count;
  });

  return counts;
}

export async function listContactMessages(
  status?: ContactStatus,
  limit = 200,
): Promise<ContactMessage[]> {
  const supabase = getDatabase();
  let query = supabase
    .from("contact_messages")
    .select(
      "id, name, email, phone, topic, message, locale, status, created_at, updated_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows: unknown[] = data ?? [];
  return rows.flatMap((row) => {
    const message = toContactMessage(row);
    return message ? [message] : [];
  });
}

export async function getContactMessage(
  id: string,
): Promise<ContactMessage | null> {
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = getDatabase();
  const { data, error } = await supabase
    .from("contact_messages")
    .select(
      "id, name, email, phone, topic, message, locale, status, created_at, updated_at",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return toContactMessage(data);
}

export async function updateContactMessageStatus(
  id: string,
  status: ContactStatus,
) {
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid message id.");

  const supabase = getDatabase();
  const { error } = await supabase
    .from("contact_messages")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function deleteContactMessage(id: string) {
  if (!UUID_PATTERN.test(id)) throw new Error("Invalid message id.");

  const supabase = getDatabase();
  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
}

export async function getAdminStats(): Promise<AdminStats> {
  const supabase = getDatabase();
  const [videos, questions, messages, newMessages] = await Promise.all([
    supabase.from("videos").select("id", { count: "exact", head: true }),
    supabase
      .from("qa_questions")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  const error =
    videos.error ??
    questions.error ??
    messages.error ??
    newMessages.error;
  if (error) throw new Error(error.message);

  return {
    videos: videos.count ?? 0,
    questions: questions.count ?? 0,
    messages: messages.count ?? 0,
    newMessages: newMessages.count ?? 0,
  };
}

export async function getMessageCounts(): Promise<MessageCounts> {
  const supabase = getDatabase();
  const results = await Promise.all(
    CONTACT_STATUSES.map((status) =>
      supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  const error = results.find((result) => result.error)?.error;
  if (error) throw new Error(error.message);

  const counts: MessageCounts = {
    all: 0,
    new: 0,
    read: 0,
    archived: 0,
  };

  CONTACT_STATUSES.forEach((status, index) => {
    const count = results[index]?.count ?? 0;
    counts[status] = count;
    counts.all += count;
  });

  return counts;
}
