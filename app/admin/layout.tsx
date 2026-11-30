import type { Metadata } from "next";

import { getAdminI18n } from "@/features/admin/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminI18n();

  return {
    title: {
      default: t("meta.admin"),
      template: t("meta.template"),
    },
    robots: { index: false, follow: false },
  };
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-root">{children}</div>;
}
