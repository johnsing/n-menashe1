"use client";

import { useLocale } from "@/components/providers/LocaleProvider";

export default function SkipLink() {
  const { t } = useLocale();

  return (
    <a href="#main-content" className="skip-link">
      {t("skip")}
    </a>
  );
}
