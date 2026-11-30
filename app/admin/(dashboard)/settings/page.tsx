import type { Metadata } from "next";

import StatusRow from "@/features/admin/components/StatusRow";
import { requireAdmin } from "@/features/admin/lib/auth";
import { adminConfigStatus } from "@/features/admin/lib/config";
import { formatAdminDate } from "@/features/admin/lib/format";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { formatPhoneIL, telHrefIL } from "@/lib/format";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.settings") };
}

export default async function AdminSettingsPage() {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();
  const config = adminConfigStatus();

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("settings.kicker")}</p>
          <h1>{t("settings.title")}</h1>
          <p className="admin-lede">{t("settings.lede")}</p>
        </div>
        <span className="admin-count">{t("settings.readOnly")}</span>
      </header>

      <div className="admin-grid-two">
        <section
          className="admin-card"
          aria-labelledby="admin-site-details-title"
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("settings.site.kicker")}
              </p>
              <h2 id="admin-site-details-title">
                {t("settings.site.title")}
              </h2>
            </div>
          </div>

          <dl className="admin-detail-list">
            <div>
              <dt>{t("settings.site.name")}</dt>
              <dd>
                {site.name} · {site.nameHe}
              </dd>
            </div>
            <div>
              <dt>{t("settings.site.email")}</dt>
              <dd>
                <a href={`mailto:${site.email}`}>
                  <bdi dir="ltr">{site.email}</bdi>
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("settings.site.accessibility")}</dt>
              <dd>
                <a href={`mailto:${site.accessibilityEmail}`}>
                  <bdi dir="ltr">{site.accessibilityEmail}</bdi>
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("settings.site.phone")}</dt>
              <dd>
                <a href={telHrefIL(site.phoneRaw)}>
                  <bdi dir="ltr">{formatPhoneIL(site.phoneRaw)}</bdi>
                </a>
              </dd>
            </div>
            <div>
              <dt>{t("settings.site.address")}</dt>
              <dd>{site.address}</dd>
            </div>
            <div>
              <dt>{t("settings.site.updated")}</dt>
              <dd>{formatAdminDate(site.lastUpdated, locale)}</dd>
            </div>
          </dl>

          <p className="admin-hint">{t("settings.site.editHint")}</p>
        </section>

        <section
          className="admin-card"
          aria-labelledby="admin-env-title"
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("settings.env.kicker")}
              </p>
              <h2 id="admin-env-title">{t("settings.env.title")}</h2>
            </div>
          </div>

          <div className="admin-status-list">
            <StatusRow
              label="Supabase URL + public key"
              hint={t("settings.env.supabaseHint")}
              state={
                config.supabase
                  ? t("status.configured")
                  : t("status.missing")
              }
              tone={config.supabase ? "ok" : "warn"}
            />
            <StatusRow
              label="Service role"
              hint={t("settings.env.serviceRoleHint")}
              state={
                config.serviceRole
                  ? t("status.configured")
                  : t("status.missing")
              }
              tone={config.serviceRole ? "ok" : "warn"}
            />
            <StatusRow
              label="Session secret"
              hint={t("settings.env.sessionHint")}
              state={
                config.sessionSecret
                  ? t("status.configured")
                  : t("status.missing")
              }
              tone={config.sessionSecret ? "ok" : "warn"}
            />
            <StatusRow
              label="NEXT_PUBLIC_SITE_URL"
              hint={t("settings.env.siteUrlHint")}
              state={
                config.siteUrl
                  ? t("status.configured")
                  : t("status.default")
              }
              tone="info"
            />
          </div>

          <p className="admin-hint">{t("settings.env.hidden")}</p>
        </section>
      </div>

      <section className="admin-card" aria-labelledby="admin-settings-next-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">
              {t("settings.next.kicker")}
            </p>
            <h2 id="admin-settings-next-title">
              {t("settings.next.title")}
            </h2>
          </div>
        </div>

        <ul className="admin-check-list">
          <li>{t("settings.next.one")}</li>
          <li>{t("settings.next.two")}</li>
          <li>{t("settings.next.three")}</li>
          <li>{t("settings.next.four")}</li>
        </ul>
      </section>
    </div>
  );
}
