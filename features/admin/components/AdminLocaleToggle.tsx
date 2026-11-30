"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  LOCALE_CHANGED_EVENT,
  LOCALE_COOKIE,
  type Locale,
} from "@/lib/i18n";

import { adminMessages } from "../lib/messages";

// Writes the same `locale` cookie as the public site, then refreshes the
// server-rendered admin tree so every label and date format switches at once.
export default function AdminLocaleToggle({
  locale,
}: {
  locale: Locale;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const nextLocale: Locale = locale === "he" ? "en" : "he";
  const copy = adminMessages[locale];
  const label =
    nextLocale === "en"
      ? copy["locale.switchToEnglish"]
      : copy["locale.switchToHebrew"];
  const nextLabel =
    nextLocale === "en"
      ? copy["locale.english"]
      : copy["locale.hebrew"];

  function switchLocale() {
    const secure =
      window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    document.documentElement.lang = nextLocale;
    document.documentElement.dir = nextLocale === "he" ? "rtl" : "ltr";
    window.dispatchEvent(new Event(LOCALE_CHANGED_EVENT));
    startTransition(() => router.refresh());
  }

  return (
    <button
      type="button"
      className="locale-toggle admin-locale-toggle"
      onClick={switchLocale}
      title={label}
      disabled={pending}
    >
      <span
        lang={nextLocale}
        dir={nextLocale === "he" ? "rtl" : "ltr"}
      >
        {nextLabel}
      </span>
      <span className="sr-only">, {label}</span>
    </button>
  );
}
