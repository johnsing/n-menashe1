"use client";

import { usePathname } from "next/navigation";

import { useLocale } from "@/components/providers/LocaleProvider";

export default function SkipLink() {
  const { t } = useLocale();
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  return (
    <a href="#main-content" className="skip-link">
      {isAdmin ? "דלג לתוכן הניהול" : t("skip")}
    </a>
  );
}
