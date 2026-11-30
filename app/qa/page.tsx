import QaBoard from "@/features/qa/components/QaBoard";
import { listPublishedQuestions } from "@/features/qa/lib/qa-service";

// Published questions change from the admin dashboard, so always read the
// current Supabase data instead of prerendering an empty list at build time.
export const dynamic = "force-dynamic";

export default async function QaPage() {
  const questions = await listPublishedQuestions();

  return (
    <QaBoard
      questions={questions ?? []}
      unavailable={questions === null}
    />
  );
}
