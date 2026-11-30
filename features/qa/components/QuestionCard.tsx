import Link from "next/link";
import { FiCheckCircle, FiMessageSquare } from "react-icons/fi";

import {
  initials,
  relTime,
  type QaQuestion,
} from "@/features/qa/lib/qa-data";

interface QuestionCardProps {
  question: QaQuestion;
}

export default function QuestionCard({ question }: QuestionCardProps) {
  const isAnswered = question.answer.trim().length > 0;
  const author = question.askerName || "Anonymous";
  const excerpt =
    question.details.length > 240
      ? `${question.details.slice(0, 237).trimEnd()}…`
      : question.details;

  return (
    <article className="card qa-card qa-card-question" id={`question-${question.id}`}>
      <Link href={`/qa/${question.id}`} className="qa-card-body">
        <h2 className="qa-card-title">
          <span className="qa-card-title-text">{question.title}</span>
          {isAnswered ? (
            <span className="qa-resolved">
              <FiCheckCircle aria-hidden="true" /> Answered
            </span>
          ) : (
            <span className="qa-open">
              <FiMessageSquare aria-hidden="true" /> Open
            </span>
          )}
        </h2>

        <p className="qa-card-excerpt">{excerpt}</p>

        {question.tags.length > 0 && (
          <div className="qa-card-tags">
            {question.tags.map((tag) => (
              <span key={tag} className="qa-chip">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="qa-card-meta">
          <span className="qa-avatar" aria-hidden="true">
            {initials(author)}
          </span>
          <span className="qa-byline" suppressHydrationWarning>
            {author} · {relTime(question.createdAt)}
          </span>
        </div>
      </Link>
    </article>
  );
}
