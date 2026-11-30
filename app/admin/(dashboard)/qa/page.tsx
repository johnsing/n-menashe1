import type { Metadata } from "next";
import Link from "next/link";
import {
  FiEdit2,
  FiExternalLink,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";

import ConfirmForm from "@/features/admin/components/ConfirmForm";
import QaStatusBadge from "@/features/admin/components/QaStatusBadge";
import { deleteQuestionAction } from "@/features/admin/actions";
import {
  getQaCounts,
  listAdminQuestions,
} from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { formatAdminDate } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { formatAdminMessage } from "@/features/admin/lib/messages";
import type { QaStatus } from "@/features/qa/lib/qa-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.qa") };
}

interface AdminQaPageProps {
  searchParams: Promise<{
    status?: string | string[];
    deleted?: string | string[];
    error?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminQaPage({
  searchParams,
}: AdminQaPageProps) {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  const params = await searchParams;
  const statusParam = firstValue(params.status);
  const status: QaStatus | undefined =
    statusParam === "new" ||
    statusParam === "published" ||
    statusParam === "archived"
      ? statusParam
      : undefined;

  const deleted = firstValue(params.deleted);
  const error = firstValue(params.error);

  const [questions, counts] = await Promise.all([
    listAdminQuestions(status).catch(() => null),
    getQaCounts().catch(() => null),
  ]);

  const countLabel = counts
    ? formatAdminMessage(
        t(counts.all === 1 ? "qa.countOne" : "qa.countMany"),
        { count: counts.all },
      )
    : t("common.notAvailable");

  const filters: {
    key: QaStatus | undefined;
    label: string;
    count: number | undefined;
  }[] = [
    { key: undefined, label: t("qa.filter.all"), count: counts?.all },
    { key: "new", label: t("qa.filter.new"), count: counts?.new },
    {
      key: "published",
      label: t("qa.filter.published"),
      count: counts?.published,
    },
    {
      key: "archived",
      label: t("qa.filter.archived"),
      count: counts?.archived,
    },
  ];

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("qa.kicker")}</p>
          <h1>{t("qa.title")}</h1>
          <p className="admin-lede">{t("qa.lede")}</p>
        </div>
        <div className="admin-actions">
          <span className="admin-count">{countLabel}</span>
          <Link href="/admin/qa/new" className="btn btn-primary">
            <FiPlus aria-hidden="true" />
            {t("qa.new")}
          </Link>
        </div>
      </header>

      {deleted ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("qa.deleted")}
        </p>
      ) : null}

      {error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {t("qa.error")}
        </p>
      ) : null}

      <div
        className="admin-filter-row"
        role="group"
        aria-label={t("qa.filter.aria")}
      >
        {filters.map((filter) => {
          const isActive = status === filter.key;
          const href = filter.key
            ? `/admin/qa?status=${filter.key}`
            : "/admin/qa";

          return (
            <Link
              key={filter.label}
              href={href}
              className={
                isActive ? "admin-filter is-active" : "admin-filter"
              }
              aria-current={isActive ? "page" : undefined}
            >
              {filter.label}
              {typeof filter.count === "number" ? (
                <span className="admin-filter-count">
                  {filter.count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>

      <section className="admin-card" aria-labelledby="admin-qa-list-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("qa.kicker")}</p>
            <h2 id="admin-qa-list-title">{t("qa.title")}</h2>
          </div>
          <Link href="/qa" className="admin-text-link">
            {t("qa.public")}
          </Link>
        </div>

        {!questions ? (
          <p className="admin-alert admin-alert-warning" role="alert">
            {t("qa.loadError")}
          </p>
        ) : questions.length === 0 ? (
          <p className="admin-empty">{t("qa.empty")}</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{t("qa.table.question")}</th>
                  <th scope="col">{t("qa.table.status")}</th>
                  <th scope="col">{t("qa.table.created")}</th>
                  <th scope="col">
                    <span className="sr-only">
                      {t("qa.table.actions")}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question) => (
                  <tr key={question.id}>
                    <td>
                      <div className="admin-question-cell">
                        <Link
                          href={`/admin/qa/${question.id}`}
                          className="admin-question-title"
                        >
                          {question.title}
                        </Link>
                        <p className="admin-hint">
                          {t("qa.by")}{" "}
                          {question.askerName || "Anonymous"}
                          {question.tags.length > 0
                            ? ` · ${question.tags.join(", ")}`
                            : ""}
                        </p>
                      </div>
                    </td>
                    <td>
                      <QaStatusBadge
                        status={question.status}
                        locale={locale}
                      />
                    </td>
                    <td>
                      {formatAdminDate(question.createdAt, locale)}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <Link
                          href={`/admin/qa/${question.id}`}
                          className="admin-icon-btn"
                          aria-label={formatAdminMessage(
                            t("qa.editAria"),
                            { title: question.title },
                          )}
                          title={t("qa.edit")}
                        >
                          <FiEdit2 aria-hidden="true" />
                        </Link>

                        {question.status === "published" ? (
                          <Link
                            href={`/qa/${question.id}`}
                            className="admin-icon-btn"
                            target="_blank"
                            rel="noreferrer"
                            aria-label={formatAdminMessage(
                              t("qa.viewAria"),
                              { title: question.title },
                            )}
                            title={t("qa.view")}
                          >
                            <FiExternalLink aria-hidden="true" />
                          </Link>
                        ) : null}

                        <ConfirmForm
                          action={deleteQuestionAction}
                          message={formatAdminMessage(
                            t("qa.deleteConfirm"),
                            { title: question.title },
                          )}
                        >
                          <input
                            type="hidden"
                            name="id"
                            value={question.id}
                          />
                          <button
                            type="submit"
                            className="admin-icon-btn admin-danger"
                            aria-label={formatAdminMessage(
                              t("qa.deleteAria"),
                              { title: question.title },
                            )}
                            title={t("qa.delete")}
                          >
                            <FiTrash2 aria-hidden="true" />
                          </button>
                        </ConfirmForm>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
