import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import AdminLocaleToggle from "@/features/admin/components/AdminLocaleToggle";
import LoginForm from "@/features/admin/components/LoginForm";
import { isAdminEmail } from "@/features/admin/lib/admin-users";
import {
  isAdminAuthConfigured,
  missingAdminConfigLabels,
} from "@/features/admin/lib/config";
import { isAdminDevBypassEnabled } from "@/features/admin/lib/dev-bypass";
import { getAdminI18n } from "@/features/admin/lib/i18n";
import { readAdminSession } from "@/features/admin/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();
  return { title: t("meta.login") };
}

interface LoginPageProps {
  searchParams: Promise<{ error?: string | string[] }>;
}

export default async function AdminLoginPage({
  searchParams,
}: LoginPageProps) {
  const { error } = await searchParams;
  const errorParam = Array.isArray(error) ? error[0] : error;
  const { locale, dir, t } = await getAdminI18n();

  // With the local bypass on, skip the disabled login form entirely.
  if (isAdminDevBypassEnabled()) {
    redirect("/admin");
  }

  const session = await readAdminSession();
  if (session && (await isAdminEmail(session.email))) {
    redirect("/admin");
  }

  return (
    <div
      className="admin-shell admin-login-shell"
      dir={dir}
      lang={locale}
    >
      <section
        className="admin-login-panel"
        aria-labelledby="admin-login-title"
      >
        <div className="admin-login-top">
          <Link href="/" className="admin-login-brand">
            N-MENASHE <span>{t("login.brandSuffix")}</span>
          </Link>
          <AdminLocaleToggle locale={locale} />
        </div>

        <h1 id="admin-login-title">{t("login.title")}</h1>
        <p className="admin-login-lede">{t("login.lede")}</p>

        <LoginForm
          locale={locale}
          configured={isAdminAuthConfigured()}
          missing={missingAdminConfigLabels()}
          forbidden={errorParam === "forbidden"}
        />

        <Link href="/" className="admin-login-back">
          {t("login.back")}
        </Link>
      </section>
    </div>
  );
}
