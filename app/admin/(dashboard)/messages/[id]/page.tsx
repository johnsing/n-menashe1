import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ConfirmForm from "@/features/admin/components/ConfirmForm";
import StatusBadge from "@/features/admin/components/StatusBadge";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/features/admin/actions";
import { getContactMessage } from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { formatAdminDateTime } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { contactTopicLabel } from "@/features/admin/lib/labels";
import {
  ADMIN_STATUS_LABELS,
  formatAdminMessage,
} from "@/features/admin/lib/messages";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.message") };
}

interface AdminMessagePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    updated?: string | string[];
    error?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminMessagePage({
  params,
  searchParams,
}: AdminMessagePageProps) {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  const { id } = await params;
  const query = await searchParams;
  const updated = firstValue(query.updated);
  const error = firstValue(query.error);

  const message = await getContactMessage(id).catch(() => null);
  if (!message) notFound();

  const phoneHref = message.phone
    ? `tel:${message.phone.replace(/[^\d+]/g, "")}`
    : "";
  const statusLabels = ADMIN_STATUS_LABELS[locale];

  return (
    <div className="admin-page">
      <Link href="/admin/messages" className="admin-back-link">
        {t("message.back")}
      </Link>

      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("message.kicker")}</p>
          <h1>{message.name}</h1>
          <p className="admin-lede admin-message-heading-meta">
            <StatusBadge status={message.status} locale={locale} />
            <span>
              {formatAdminDateTime(message.createdAt, locale)}
            </span>
          </p>
        </div>
        <span className="admin-count">
          {contactTopicLabel(locale, message.topic)}
        </span>
      </header>

      {updated ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("message.updated")}
        </p>
      ) : null}

      {error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {t("message.error")}
        </p>
      ) : null}

      <div className="admin-grid-two">
        <section
          className="admin-card"
          aria-labelledby="admin-message-details-title"
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("message.details.kicker")}
              </p>
              <h2 id="admin-message-details-title">
                {t("message.details.title")}
              </h2>
            </div>
          </div>

          <dl className="admin-detail-list">
            <div>
              <dt>{t("message.name")}</dt>
              <dd>{message.name}</dd>
            </div>
            <div>
              <dt>{t("message.email")}</dt>
              <dd>
                <a href={`mailto:${message.email}`}>
                  <bdi dir="ltr">{message.email}</bdi>
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("message.phone")}</dt>
              <dd>
                {message.phone ? (
                  <a href={phoneHref}>
                    <bdi dir="ltr">{message.phone}</bdi>
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt>{t("message.topic")}</dt>
              <dd>{contactTopicLabel(locale, message.topic)}</dd>
            </div>
            <div>
              <dt>{t("message.locale")}</dt>
              <dd>
                {message.locale === "he"
                  ? t("message.locale.he")
                  : t("message.locale.en")}
              </dd>
            </div>
            <div>
              <dt>{t("message.received")}</dt>
              <dd>
                {formatAdminDateTime(message.createdAt, locale)}
              </dd>
            </div>
          </dl>
        </section>

        <section
          className="admin-card"
          aria-labelledby="admin-message-status-title"
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("message.treatment.kicker")}
              </p>
              <h2 id="admin-message-status-title">
                {t("message.treatment.title")}
              </h2>
            </div>
          </div>

          <form action={updateMessageStatusAction} className="admin-status-form">
            <input type="hidden" name="id" value={message.id} />
            <div className="admin-field">
              <label htmlFor="admin-message-status">
                {t("message.statusLabel")}
              </label>
              <select
                id="admin-message-status"
                className="select"
                name="status"
                defaultValue={message.status}
              >
                <option value="new">{statusLabels.new}</option>
                <option value="read">{statusLabels.read}</option>
                <option value="archived">{statusLabels.archived}</option>
              </select>
            </div>
            <button type="submit" className="btn">
              {t("message.update")}
            </button>
          </form>

          <ConfirmForm
            action={deleteMessageAction}
            message={formatAdminMessage(
              t("message.deleteConfirm"),
              { name: message.name },
            )}
            className="admin-delete-form"
          >
            <input type="hidden" name="id" value={message.id} />
            <button type="submit" className="btn admin-danger">
              {t("message.delete")}
            </button>
          </ConfirmForm>
        </section>
      </div>

      <section
        className="admin-card"
        aria-labelledby="admin-message-body-title"
      >
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">
              {t("message.content.kicker")}
            </p>
            <h2 id="admin-message-body-title">
              {t("message.content.title")}
            </h2>
          </div>
        </div>
        <p className="admin-message-body">{message.message}</p>
      </section>
    </div>
  );
}
