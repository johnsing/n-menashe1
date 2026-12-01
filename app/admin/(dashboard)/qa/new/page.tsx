import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

import QuestionForm from "@/features/admin/components/QuestionForm";
import { requireAdmin } from "@/features/admin/lib/auth";
import { getAdminI18n } from "@/features/admin/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.qa") };
}

export default async function NewQuestionPage() {
  await requireAdmin();
  const { locale, t } = await getAdminI18n();

  return (
    <div className="admin-page">
      <Link href="/admin/qa" className="admin-back-link">
        <FiArrowLeft aria-hidden="true" />
        {t("qa.back")}
      </Link>

      <header className="admin-page-head">
        <div>
          <p className="admin-kicker">{t("qa.kicker")}</p>
          <h1>{t("qa.newTitle")}</h1>
          <p className="admin-lede">{t("qa.createLede")}</p>
        </div>
      </header>

      <section className="admin-card" aria-labelledby="admin-new-question-title">
        <div className="admin-card-head">
          <div>
            <p className="admin-kicker">{t("qa.form.kicker")}</p>
            <h2 id="admin-new-question-title">{t("qa.newTitle")}</h2>
          </div>
        </div>

        <QuestionForm locale={locale} mode="create" />
      </section>
    </div>
  );
}
