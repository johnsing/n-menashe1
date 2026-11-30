import type { Metadata } from "next";
import Link from "next/link";

import StatusBadge from "@/features/admin/components/StatusBadge";
import {
  getMessageCounts,
  listContactMessages,
} from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { formatAdminDateTime } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { contactTopicLabel } from "@/features/admin/lib/labels";
import { formatAdminMessage } from "@/features/admin/lib/messages";
import type { ContactStatus } from "@/features/admin/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.messages") };
}

interface AdminMessagesPageProps {
  searchParams: Promise<{
    status?: string | string[];
    updated?: string | string[];
    deleted?: string | string[];
    error?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminMessagesPage({
  searchParams,
}: AdminMessagesPageProps) {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  const params = await searchParams;
  const statusParam = firstValue(params.status);
  const status: ContactStatus | undefined =
    statusParam === "new" ||
    statusParam === "read" ||
    statusParam === "archived"
      ? statusParam
      : undefined;

  const updated = firstValue(params.updated);
  const deleted = firstValue(params.deleted);
  const error = firstValue(params.error);

  const [messages, counts] = await Promise.all([
    listContactMessages(status).catch(() => null),
    getMessageCounts().catch(() => null),
  ]);

  const countLabel = counts
    ? formatAdminMessage(
        t(
          counts.all === 1
            ? "messages.countOne"
            : "messages.countMany",
        ),
        { count: counts.all },
      )
    : t("common.notAvailable");

  const filters: {
    key: ContactStatus | undefined;
    label: string;
    count: number | undefined;
  }[] = [
    { key: undefined, label: t("messages.filter.all"), count: counts?.all },
    { key: "new", label: t("messages.filter.new"), count: counts?.new },
    { key: "read", label: t("messages.filter.read"), count: counts?.read },
    {
      key: "archived",
      label: t("messages.filter.archived"),
      count: counts?.archived,
    },
  ];

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("messages.kicker")}</p>
          <h1>{t("messages.title")}</h1>
          <p className="admin-lede">{t("messages.lede")}</p>
        </div>
        <span className="admin-count">{countLabel}</span>
      </header>

      {updated ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("messages.updated")}
        </p>
      ) : null}

      {deleted ? (
        <p className="admin-alert admin-alert-success" role="status">
          {t("messages.deleted")}
        </p>
      ) : null}

      {error ? (
        <p className="admin-alert admin-alert-error" role="alert">
          {t("messages.error")}
        </p>
      ) : null}

      <div
        className="admin-filter-row"
        role="group"
        aria-label={t("messages.filter.aria")}
      >
        {filters.map((filter) => {
          const isActive = status === filter.key;
          const href = filter.key
            ? `/admin/messages?status=${filter.key}`
            : "/admin/messages";

          return (
            <Link
              key={filter.label}
              href={href}
              className={
                isActive
                  ? "admin-filter is-active"
                  : "admin-filter"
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

      {!messages ? (
        <p className="admin-alert admin-alert-warning" role="alert">
          {t("messages.loadError")}
        </p>
      ) : messages.length === 0 ? (
        <p className="admin-empty">{t("messages.empty")}</p>
      ) : (
        <ul className="admin-message-list">
          {messages.map((message) => (
            <li key={message.id}>
              <Link
                href={`/admin/messages/${message.id}`}
                className="admin-message-card"
              >
                <span className="admin-message-main">
                  <span className="admin-message-head">
                    <span className="admin-message-name">
                      {message.name}
                    </span>
                    <StatusBadge
                      status={message.status}
                      locale={locale}
                    />
                  </span>
                  <span className="admin-message-subject">
                    {contactTopicLabel(locale, message.topic)} ·{" "}
                    <bdi dir="ltr">{message.email}</bdi>
                  </span>
                  <span className="admin-message-excerpt">
                    {message.message.slice(0, 160)}
                  </span>
                </span>
                <span className="admin-message-date">
                  {formatAdminDateTime(message.createdAt, locale)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
