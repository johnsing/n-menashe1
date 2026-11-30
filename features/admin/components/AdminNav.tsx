"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiGrid,
  FiMail,
  FiMessageSquare,
  FiSettings,
  FiVideo,
} from "react-icons/fi";

import type { Locale } from "@/lib/i18n";

import { adminMessages, type AdminMessageKey } from "../lib/messages";

const items: {
  href: string;
  labelKey: AdminMessageKey;
  Icon: typeof FiGrid;
  exact: boolean;
}[] = [
  {
    href: "/admin",
    labelKey: "nav.overview",
    Icon: FiGrid,
    exact: true,
  },
  {
    href: "/admin/videos",
    labelKey: "nav.videos",
    Icon: FiVideo,
    exact: false,
  },
  {
    href: "/admin/messages",
    labelKey: "nav.messages",
    Icon: FiMail,
    exact: false,
  },
  {
    href: "/admin/qa",
    labelKey: "nav.qa",
    Icon: FiMessageSquare,
    exact: false,
  },
  {
    href: "/admin/settings",
    labelKey: "nav.settings",
    Icon: FiSettings,
    exact: false,
  },
];

export default function AdminNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const copy = adminMessages[locale];

  return (
    <nav className="admin-nav" aria-label={copy["nav.aria"]}>
      {items.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              isActive ? "admin-nav-link is-active" : "admin-nav-link"
            }
            aria-current={isActive ? "page" : undefined}
          >
            <item.Icon aria-hidden="true" />
            <span>{copy[item.labelKey]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
