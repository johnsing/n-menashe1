import Link from "next/link";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiMessageSquare,
} from "react-icons/fi";

import {
  initials,
  relTime,
} from "@/features/qa/lib/qa-data";
import { getPublishedQuestion } from "@/features/qa/lib/qa-service";

export const dynamic = "force-dynamic";

interface QuestionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function QuestionDetailPage({
  params,
}: QuestionDetailPageProps) {
  const { id } = await params;
  const question = await getPublishedQuestion(id);

  if (!question) {
    return (
      <div className="container qa qa-page qa-detail" lang="en" dir="ltr">
        <nav className="qa-detail-nav" aria-label="Breadcrumb">
          <Link href="/qa" className="qa-detail-back">
            <FiArrowLeft aria-hidden="true" />
            Back to Q&amp;A
          </Link>
        </nav>

        <div className="card qa-empty">
          <span className="qa-empty-icon" aria-hidden="true">
            <FiMessageSquare />
          </span>
          <h1>Question not found</h1>
          <p className="muted">
            It may have been removed, or it is still awaiting review.
          </p>
          <Link href="/qa" className="btn qa-empty-reset">
            Back to all questions
          </Link>
        </div>
      </div>
    );
  }

  const isAnswered = question.answer.trim().length > 0;
  const author = question.askerName || "Anonymous";

  return (
    <div className="container qa qa-page qa-detail" lang="en" dir="ltr">
      <nav className="qa-detail-nav" aria-label="Breadcrumb">
        <Link href="/qa" className="qa-detail-back">
          <FiArrowLeft aria-hidden="true" />
          Back to Q&amp;A
        </Link>
      </nav>

      <article className="card qa-detail-q qa-card-question">
        <div className="qa-card-body qa-detail-body">
          <div className="qa-detail-flags">
            <span className="qa-kicker">Question</span>
            {isAnswered ? (
              <span className="qa-resolved">
                <FiCheckCircle aria-hidden="true" /> Answered
              </span>
            ) : (
              <span className="qa-open">
                <FiClock aria-hidden="true" /> Awaiting answer
              </span>
            )}
          </div>

          <h1 className="qa-detail-title">{question.title}</h1>
          <p className="qa-card-excerpt qa-detail-excerpt">
            {question.details}
          </p>

          {question.tags.length > 0 && (
            <div className="qa-card-tags">
              {question.tags.map((tag) => (
                <span key={tag} className="qa-chip">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="qa-card-meta qa-detail-meta">
            <span className="qa-avatar" aria-hidden="true">
              {initials(author)}
            </span>
            <span className="qa-byline" suppressHydrationWarning>
              {author} · {relTime(question.createdAt)}
            </span>
          </div>
        </div>
      </article>

      <section className="qa-answers" aria-labelledby="qa-answer-title">
        <header className="qa-answers-head">
          <div>
            <p className="qa-kicker">Discussion</p>
            <h2 id="qa-answer-title" className="qa-answers-title">
              {isAnswered ? "Answer" : "No Answer Yet"}
            </h2>
          </div>
          <p className="qa-answers-note" aria-live="polite">
            {isAnswered ? "Reviewed by the site team" : "In review"}
          </p>
        </header>

        {isAnswered ? (
          <article className="card qa-answer">
            <span
              className="qa-avatar qa-answer-avatar"
              aria-hidden="true"
            >
              NM
            </span>
            <div className="qa-answer-body">
              <div className="qa-answer-meta">
                <strong>N-MENASHE Team</strong>
                <span className="muted" suppressHydrationWarning>
                  · updated {relTime(question.updatedAt)}
                </span>
              </div>
              <p className="qa-answer-text">{question.answer}</p>
            </div>
          </article>
        ) : (
          <div className="card qa-empty qa-answers-empty">
            <span className="qa-empty-icon" aria-hidden="true">
              <FiMessageSquare />
            </span>
            <h3>This question is waiting for an answer</h3>
            <p className="muted">
              The site team reviews questions before answering them publicly.
            </p>
          </div>
        )}

        <p className="qa-answer-form-note">
          Have another question?{" "}
          <Link href="/qa" className="qa-inline-link">
            Ask the community
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
