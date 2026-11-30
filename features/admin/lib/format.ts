import type { Locale } from "@/lib/i18n";

const dateTimeFormatters: Record<Locale, Intl.DateTimeFormat> = {
  he: new Intl.DateTimeFormat("he-IL", {
    dateStyle: "short",
    timeStyle: "short",
  }),
  en: new Intl.DateTimeFormat("en-GB", {
    dateStyle: "short",
    timeStyle: "short",
  }),
};

const dateFormatters: Record<Locale, Intl.DateTimeFormat> = {
  he: new Intl.DateTimeFormat("he-IL", { dateStyle: "short" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "short" }),
};

function toDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatAdminDateTime(value: string, locale: Locale = "he") {
  const date = toDate(value);
  return date ? dateTimeFormatters[locale].format(date) : "—";
}

export function formatAdminDate(value: string, locale: Locale = "he") {
  const date = toDate(value);
  return date ? dateFormatters[locale].format(date) : "—";
}
