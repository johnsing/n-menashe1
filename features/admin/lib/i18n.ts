import "server-only";

import { cookies } from "next/headers";

import { LOCALE_COOKIE, dirFor, type Locale } from "@/lib/i18n";

import {
  adminMessages,
  type AdminMessageKey,
} from "./messages";

export interface AdminI18n {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: (key: AdminMessageKey) => string;
}

function normalizeLocale(value: string | undefined): Locale {
  return value === "en" ? "en" : "he";
}

export async function getAdminLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export async function getAdminI18n(): Promise<AdminI18n> {
  const locale = await getAdminLocale();

  return {
    locale,
    dir: dirFor(locale),
    t: (key) => adminMessages[locale][key],
  };
}
