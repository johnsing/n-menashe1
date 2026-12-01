import "server-only";

import { getPublicSupabase } from "@/lib/supabase/public";

import {
  normalizeQaQuestion,
  type QaQuestion,
} from "./qa-data";

// Public reads must never request asker_email. A follow-up migration also
// revokes the column privilege from anon/authenticated, so a direct PostgREST
// query cannot bypass this list.
const QUESTION_COLUMNS =
  "id, title, details, asker_name, tags, answer, status, created_at, updated_at";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// `null` means the table or Supabase configuration is unavailable, so the page
// can show a setup message instead of pretending there are no questions.
export async function listPublishedQuestions(): Promise<
  QaQuestion[] | null
> {
  const supabase = getPublicSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("qa_questions")
    .select(QUESTION_COLUMNS)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Q&A list failed:", error.message);
    return null;
  }

  return (data ?? []).flatMap((row) => {
    const question = normalizeQaQuestion(row);
    return question ? [question] : [];
  });
}

export async function getPublishedQuestion(
  id: string,
): Promise<QaQuestion | null> {
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = getPublicSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("qa_questions")
    .select(QUESTION_COLUMNS)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Q&A question failed:", error.message);
    return null;
  }

  return normalizeQaQuestion(data);
}
