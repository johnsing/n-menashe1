import type { Metadata } from "next";
import Link from "next/link";
import { FiHelpCircle, FiMail, FiVideo } from "react-icons/fi";

import StatusBadge from "@/features/admin/components/StatusBadge";
import StatusRow from "@/features/admin/components/StatusRow";
import { getAdminStats, listContactMessages } from "@/features/admin/lib/admin-data";
import { requireAdmin } from "@/features/admin/lib/auth";
import { adminConfigStatus } from "@/features/admin/lib/config";
import { formatAdminDateTime } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.overview") };
}

export default async function AdminOverviewPage() {
  const [admin, { locale, t }] = await Promise.all([
    requireAdmin(),
    getAdminI18n(),
  ]);
  const config = adminConfigStatus();

  const [stats, recent] = await Promise.all([
    getAdminStats().catch(() => null),
    listContactMessages(undefined, 4).catch(() => null),
  ]);

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("overview.kicker")}</p>
          <h1>
            {t("overview.greeting")}{" "}
            <bdi dir="auto">{admin.email.split("@")[0]}</bdi>
          </h1>
          <p className="admin-lede">{t("overview.lede")}</p>
        </div>
        <Link href="/admin/videos" className="btn btn-primary">
          {t("overview.addVideo")}
        </Link>
      </header>

      {!stats ? (
        <p className="admin-alert admin-alert-warning" role="alert">
          {t("overview.dataWarning")}
        </p>
      ) : null}

      <div className="admin-stat-grid">
        <Link href="/admin/videos" className="admin-stat-card">
          <span className="admin-stat-icon" aria-hidden="true">
            <FiVideo />
          </span>
          <span className="admin-stat-label">
            {t("overview.stat.videos")}
          </span>
          <strong>{stats ? stats.videos : "—"}</strong>
        </Link>

        <Link href="/admin/qa" className="admin-stat-card">
          <span className="admin-stat-icon" aria-hidden="true">
            <FiHelpCircle />
          </span>
          <span className="admin-stat-label">
            {t("overview.stat.questions")}
          </span>
          <strong>{stats ? stats.questions : "—"}</strong>
        </Link>

        <Link href="/admin/messages" className="admin-stat-card">
          <span className="admin-stat-icon" aria-hidden="true">
            <FiMail />
          </span>
          <span className="admin-stat-label">
            {t("overview.stat.messages")}
          </span>
          <strong>{stats ? stats.messages : "—"}</strong>
        </Link>

        <Link href="/admin/messages?status=new" className="admin-stat-card">
          <span className="admin-stat-icon is-accent" aria-hidden="true">
            <FiMail />
          </span>
          <span className="admin-stat-label">
            {t("overview.stat.newMessages")}
          </span>
          <strong>{stats ? stats.newMessages : "—"}</strong>
        </Link>
      </div>

      <div className="admin-grid-two">
        <section className="admin-card" aria-labelledby="admin-recent-title">
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("overview.recent.kicker")}
              </p>
              <h2 id="admin-recent-title">
                {t("overview.recent.title")}
              </h2>
            </div>
            <Link href="/admin/messages" className="admin-text-link">
              {t("overview.recent.all")}
            </Link>
          </div>

          {recent && recent.length > 0 ? (
            <ul className="admin-recent-list">
              {recent.map((message) => (
                <li key={message.id}>
                  <Link
                    href={`/admin/messages/${message.id}`}
                    className="admin-recent-item"
                  >
                    <span className="admin-recent-copy">
                      <span className="admin-recent-name">
                        {message.name}
                      </span>
                      <span className="admin-recent-excerpt">
                        {message.message.slice(0, 96)}
                      </span>
                    </span>
                    <span className="admin-recent-meta">
                      <StatusBadge
                        status={message.status}
                        locale={locale}
                      />
                      <span className="admin-hint">
                        {formatAdminDateTime(
                          message.createdAt,
                          locale,
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-empty">
              {recent
                ? t("overview.recent.empty")
                : t("overview.recent.error")}
            </p>
          )}
        </section>

        <section className="admin-card" aria-labelledby="admin-system-title">
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("overview.system.kicker")}
              </p>
              <h2 id="admin-system-title">
                {t("overview.system.title")}
              </h2>
            </div>
          </div>

          <div className="admin-status-list">
            <StatusRow
              label={t("overview.system.supabase")}
              hint={t("overview.system.supabaseHint")}
              state={
                config.supabase
                  ? t("status.ready")
                  : t("status.missing")
              }
              tone={config.supabase ? "ok" : "warn"}
            />
            <StatusRow
              label={t("overview.system.serviceRole")}
              hint={t("overview.system.serviceRoleHint")}
              state={
                config.serviceRole
                  ? t("status.ready")
                  : t("status.missing")
              }
              tone={config.serviceRole ? "ok" : "warn"}
            />
            <StatusRow
              label={t("overview.system.session")}
              hint={t("overview.system.sessionHint")}
              state={
                config.sessionSecret
                  ? t("status.ready")
                  : t("status.missing")
              }
              tone={config.sessionSecret ? "ok" : "warn"}
            />
            <StatusRow
              label={t("overview.system.siteUrl")}
              hint={t("overview.system.siteUrlHint")}
              state={
                config.siteUrl
                  ? t("status.configured")
                  : t("status.default")
              }
              tone="info"
            />
          </div>
        </section>
      </div>

      <section
        className="admin-card"
        aria-labelledby="admin-content-status-title"
      >
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">
              {t("overview.content.kicker")}
            </p>
            <h2 id="admin-content-status-title">
              {t("overview.content.title")}
            </h2>
          </div>
        </div>

        <div className="admin-status-list">
          <StatusRow
            label={t("overview.content.videos")}
            hint={t("overview.content.videosHint")}
            state={t("status.active")}
            tone="ok"
          />
          <StatusRow
            label={t("overview.content.messages")}
            hint={t("overview.content.messagesHint")}
            state={t("status.active")}
            tone="ok"
          />
          <StatusRow
            label={t("overview.content.qa")}
            hint={t("overview.content.qaHint")}
            state={t("status.active")}
            tone="ok"
          />
          <StatusRow
            label={t("overview.content.site")}
            hint={t("overview.content.siteHint")}
            state={t("status.inCode")}
            tone="info"
          />
        </div>
      </section>
    </div>
  );
}
