import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft, FiExternalLink, FiTrash2 } from "react-icons/fi";

import ConfirmForm from "@/features/admin/components/ConfirmForm";
import QaStatusBadge from "@/features/admin/components/QaStatusBadge";
import QuestionForm from "@/features/admin/components/QuestionForm";
import { deleteQuestionAction } from "@/features/admin/actions";
import { getAdminQuestion } from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { formatAdminDateTime } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { formatAdminMessage } from "@/features/admin/lib/messages";
import type { QaQuestion } from "@/features/qa/lib/qa-data";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.qa") };
}

interface EditQuestionPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    created?: string | string[];
    updated?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function EditQuestionPage({
  params,
  searchParams,
}: EditQuestionPageProps) {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  const { id } = await params;
  const query = await searchParams;
  const created = firstValue(query.created);
  const updated = firstValue(query.updated);

  let question: QaQuestion | null = null;
  let loadFailed = false;

  try {
    question = await getAdminQuestion(id);
  } catch {
    loadFailed = true;
  }

  if (!question) {
    return (
      <div className="admin-page">
        <Link href="/admin/qa" className="admin-back-link">
          <FiArrowLeft aria-hidden="true" />
          {t("qa.back")}
        </Link>

        {loadFailed ? (
          <p className="admin-alert admin-alert-warning" role="alert">
            {t("qa.loadError")}
          </p>
        ) : (
          <div className="admin-empty" role="alert">
            <p>{t("qa.notFound")}</p>
            <p className="admin-hint">{t("qa.notFoundHint")}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="admin-page">
      <Link href="/admin/qa" className="admin-back-link">
        <FiArrowLeft aria-hidden="true" />
        {t("qa.back")}
      </Link>

      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("qa.kicker")}</p>
          <h1>{t("qa.editTitle")}</h1>
          <p className="admin-lede">{t("qa.editLede")}</p>
        </div>
        <div className="admin-actions">
          <QaStatusBadge status={question.status} locale={locale} />
          {question.status === "published" ? (
            <Link
              href={`/qa/${question.id}`}
              className="admin-icon-btn"
              target="_blank"
              rel="noreferrer"
              aria-label={formatAdminMessage(t("qa.viewAria"), {
                title: question.title,
              })}
              title={t("qa.view")}
            >
              <FiExternalLink aria-hidden="true" />
            </Link>
          ) : null}
        </div>
      </header>

      {created ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("qa.created")}
        </p>
      ) : null}

      {updated ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("qa.updated")}
        </p>
      ) : null}

      <section className="admin-card" aria-labelledby="admin-question-form-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("qa.form.kicker")}</p>
            <h2 id="admin-question-form-title">{t("qa.editTitle")}</h2>
          </div>
          <span className="admin-hint">
            {t("qa.meta.created")}:{" "}
            {formatAdminDateTime(question.createdAt, locale)}
            {question.updatedAt !== question.createdAt ? (
              <>
                {" "}
                · {t("qa.meta.updated")}:{" "}
                {formatAdminDateTime(question.updatedAt, locale)}
              </>
            ) : null}
          </span>
        </div>

        <QuestionForm
          locale={locale}
          mode="edit"
          question={question}
        />
      </section>

      <section className="admin-card" aria-labelledby="admin-question-delete-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("qa.danger.kicker")}</p>
            <h2 id="admin-question-delete-title">
              {t("qa.danger.title")}
            </h2>
          </div>
        </div>

        <p className="admin-hint">{t("qa.danger.hint")}</p>

        <ConfirmForm
          action={deleteQuestionAction}
          message={formatAdminMessage(t("qa.deleteConfirm"), {
            title: question.title,
          })}
        >
          <input type="hidden" name="id" value={question.id} />
          <button type="submit" className="btn admin-danger">
            <FiTrash2 aria-hidden="true" />
            {t("qa.delete")}
          </button>
        </ConfirmForm>
      </section>
    </div>
  );
}
