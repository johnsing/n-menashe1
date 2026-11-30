import Link from "next/link";

import AdminLocaleToggle from "@/features/admin/components/AdminLocaleToggle";
import AdminNav from "@/features/admin/components/AdminNav";
import { logoutAction } from "@/features/admin/actions";
import { requireAdmin } from "@/features/admin/lib/auth";
import { getAdminI18n } from "@/features/admin/lib/i18n";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [admin, { locale, dir, t }] = await Promise.all([
    requireAdmin(),
    getAdminI18n(),
  ]);

  return (
    <div className="admin-shell" dir={dir} lang={locale}>
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <span className="admin-brand-mark">N-MENASHE</span>
          <span className="admin-brand-sub">
            {t("shell.brandSub")}
          </span>
        </Link>

        <AdminNav locale={locale} />

        <div className="admin-sidebar-foot">
          <p className="admin-signed-in">{t("shell.signedIn")}</p>
          <p className="admin-user">
            <bdi dir="ltr">{admin.email}</bdi>
          </p>
          <AdminLocaleToggle locale={locale} />
          <form action={logoutAction}>
            <button type="submit" className="admin-logout">
              {t("shell.logout")}
            </button>
          </form>
          <Link href="/" className="admin-site-link">
            {t("shell.backToSite")}
          </Link>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <p className="admin-topbar-title">{t("shell.title")}</p>
          <Link href="/" className="admin-topbar-link">
            {t("shell.site")}
          </Link>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
