import type { Metadata } from "next";
import Link from "next/link";

import { requireAdmin } from "@/features/admin/lib/auth";
import { getAdminI18n } from "@/features/admin/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.qa") };
}

export default async function AdminQaPage() {
  await requireAdmin();
  const { t } = await getAdminI18n();

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("qa.kicker")}</p>
          <h1>{t("qa.title")}</h1>
          <p className="admin-lede">{t("qa.lede")}</p>
        </div>
        <span className="admin-count">{t("qa.badge")}</span>
      </header>

      <div className="admin-grid-two">
        <section className="admin-card" aria-labelledby="admin-qa-now-title">
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">
                {t("qa.current.kicker")}
              </p>
              <h2 id="admin-qa-now-title">
                {t("qa.current.title")}
              </h2>
            </div>
          </div>

          <ul className="admin-check-list">
            <li>{t("qa.current.one")}</li>
            <li>{t("qa.current.two")}</li>
            <li>{t("qa.current.three")}</li>
          </ul>
        </section>

        <section
          className="admin-card"
          aria-labelledby="admin-qa-next-title"
        >
          <div className="admin-card-head">
            <div>
              <p className="admin-kicker">{t("qa.next.kicker")}</p>
              <h2 id="admin-qa-next-title">
                {t("qa.next.title")}
              </h2>
            </div>
          </div>

          <ul className="admin-check-list">
            <li>{t("qa.next.one")}</li>
            <li>{t("qa.next.two")}</li>
            <li>{t("qa.next.three")}</li>
            <li>{t("qa.next.four")}</li>
          </ul>
        </section>
      </div>

      <section className="admin-card" aria-labelledby="admin-qa-link-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("qa.public.kicker")}</p>
            <h2 id="admin-qa-link-title">
              {t("qa.public.title")}
            </h2>
          </div>
          <Link href="/qa" className="admin-text-link">
            {t("qa.public.open")}
          </Link>
        </div>
        <p className="admin-hint">{t("qa.public.hint")}</p>
      </section>
    </div>
  );
}
