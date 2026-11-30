"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FiPlus, FiSearch, FiX } from "react-icons/fi";

import type { QaQuestion } from "@/features/qa/lib/qa-data";

import AskQuestionDialog from "./AskQuestionDialog";
import QuestionCard from "./QuestionCard";

interface QaBoardProps {
  questions: QaQuestion[];
  unavailable: boolean;
}

function matchesQuery(question: QaQuestion, query: string) {
  return (
    question.title.toLowerCase().includes(query) ||
    question.details.toLowerCase().includes(query) ||
    question.tags.some((tag) => tag.toLowerCase().includes(query))
  );
}

function answered(question: QaQuestion) {
  return question.answer.trim().length > 0;
}

export default function QaBoard({ questions, unavailable }: QaBoardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [isAskOpen, setIsAskOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const tags = useMemo(() => {
    const seen = new Set<string>();
    const list = ["All"];

    for (const question of questions) {
      for (const tag of question.tags) {
        const key = tag.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        list.push(tag);
      }
    }

    return list;
  }, [questions]);

  const selectedTag = tags.includes(activeTag) ? activeTag : "All";

  const visibleQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return questions
      .filter(
        (question) =>
          selectedTag === "All" || question.tags.includes(selectedTag),
      )
      .filter((question) => !query || matchesQuery(question, query))
      .sort((a, b) =>
        sortBy === "newest"
          ? b.createdAt.localeCompare(a.createdAt)
          : a.createdAt.localeCompare(b.createdAt),
      );
  }, [questions, searchQuery, selectedTag, sortBy]);

  const stats = useMemo(() => {
    const answeredCount = questions.filter(answered).length;

    return {
      questions: questions.length,
      answered: answeredCount,
      open: questions.length - answeredCount,
    };
  }, [questions]);

  const hasFilters =
    searchQuery.trim() !== "" || selectedTag !== "All";

  function resetFilters() {
    setSearchQuery("");
    setActiveTag("All");
  }

  function clearSearch() {
    setSearchQuery("");
    searchInputRef.current?.focus();
  }

  return (
    <div className="container qa qa-page" lang="en" dir="ltr">
      <header className="qa-hero">
        <div className="qa-hero-copy">
          <p className="qa-kicker">Community study hall</p>
          <p className="qa-back">
            <Link href="/">← Back to Home</Link>
          </p>
          <h1>Q&amp;A Community</h1>
          <p className="qa-hero-sub">
            Ask a question about the sources, and read the answers reviewed by
            the N-MENASHE team.
          </p>

          <ul className="qa-stats" aria-label="Community activity">
            <li>
              <strong>{stats.questions}</strong>
              <span>Questions</span>
            </li>
            <li>
              <strong>{stats.answered}</strong>
              <span>Answered</span>
            </li>
            <li>
              <strong>{stats.open}</strong>
              <span>Open</span>
            </li>
          </ul>
        </div>

        {!unavailable && (
          <div className="qa-hero-actions">
            <button
              type="button"
              className="btn qa-ask"
              onClick={() => setIsAskOpen(true)}
            >
              <FiPlus aria-hidden="true" />
              Ask Question
            </button>
          </div>
        )}
      </header>

      {unavailable ? (
        <div className="card qa-empty" role="alert">
          <span className="qa-empty-icon" aria-hidden="true">
            <FiSearch />
          </span>
          <h2>Questions are unavailable right now</h2>
          <p className="muted">
            The community questions could not be loaded. Please try again
            later.
          </p>
        </div>
      ) : (
        <>
          <section
            className="qa-controls"
            aria-label="Search and filter questions"
          >
            <div className="qa-search">
              <label className="qa-sr-only" htmlFor="qa-search">
                Search questions
              </label>
              <FiSearch className="qa-search-icon" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="qa-search"
                className="input"
                type="search"
                placeholder="Search questions, topics, tags…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                autoComplete="off"
                aria-controls="qa-question-list"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="qa-search-clear"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  <FiX aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="qa-filter-row">
              {tags.length > 1 && (
                <div className="qa-filter-group">
                  <span className="qa-control-label" id="qa-topic-label">
                    Topics
                  </span>
                  <div
                    className="qa-tags"
                    role="group"
                    aria-labelledby="qa-topic-label"
                  >
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={`qa-tag${
                          selectedTag === tag ? " active" : ""
                        }`}
                        onClick={() => setActiveTag(tag)}
                        aria-pressed={selectedTag === tag}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="qa-sort-wrap">
                <span className="qa-control-label" id="qa-sort-label">
                  Sort
                </span>
                <div
                  className="qa-sort"
                  role="group"
                  aria-labelledby="qa-sort-label"
                >
                  <button
                    type="button"
                    className={`qa-sort-btn${
                      sortBy === "newest" ? " active" : ""
                    }`}
                    onClick={() => setSortBy("newest")}
                    aria-pressed={sortBy === "newest"}
                  >
                    Newest First
                  </button>
                  <button
                    type="button"
                    className={`qa-sort-btn${
                      sortBy === "oldest" ? " active" : ""
                    }`}
                    onClick={() => setSortBy("oldest")}
                    aria-pressed={sortBy === "oldest"}
                  >
                    Oldest First
                  </button>
                </div>
              </div>
            </div>
          </section>

          <div className="qa-results-bar">
            <p className="qa-results" aria-live="polite">
              <strong>{visibleQuestions.length}</strong>{" "}
              {visibleQuestions.length === 1 ? "question" : "questions"}
              {selectedTag !== "All" && (
                <>
                  {" "}
                  in <span className="qa-results-tag">{selectedTag}</span>
                </>
              )}
              {searchQuery.trim() && (
                <>
                  {" "}
                  matching{" "}
                  <span className="qa-results-query">
                    “{searchQuery.trim()}”
                  </span>
                </>
              )}
            </p>

            {hasFilters && (
              <button
                type="button"
                className="qa-reset"
                onClick={resetFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="qa-list" id="qa-question-list">
            {visibleQuestions.length === 0 ? (
              <div className="card qa-empty">
                <span className="qa-empty-icon" aria-hidden="true">
                  <FiSearch />
                </span>
                <h2>
                  {questions.length === 0
                    ? "No questions yet"
                    : "No questions found"}
                </h2>
                <p className="muted">
                  {questions.length === 0
                    ? "Be the first to ask the community."
                    : "Try a different search term or choose another topic."}
                </p>
                {hasFilters ? (
                  <button
                    type="button"
                    className="btn qa-empty-reset"
                    onClick={resetFilters}
                  >
                    Show all questions
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn qa-empty-reset"
                    onClick={() => setIsAskOpen(true)}
                  >
                    <FiPlus aria-hidden="true" />
                    Ask the first question
                  </button>
                )}
              </div>
            ) : (
              visibleQuestions.map((question) => (
                <QuestionCard key={question.id} question={question} />
              ))
            )}
          </div>
        </>
      )}

      {isAskOpen && (
        <AskQuestionDialog onClose={() => setIsAskOpen(false)} />
      )}
    </div>
  );
}
