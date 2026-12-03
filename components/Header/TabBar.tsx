"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiBook,
  FiClock,
  FiHome,
  FiMessageSquare,
  FiVideo,
} from "react-icons/fi";
import { FaBookTanakh } from "react-icons/fa6";

import { useLocale } from "@/components/providers/LocaleProvider";
import type { MessageKey } from "@/lib/i18n";

const tabs: {
  href: string;
  label: MessageKey;
  Icon: typeof FiHome;
}[] = [
  { href: "/", label: "nav.home", Icon: FiHome },
  { href: "/library", label: "nav.library", Icon: FiBook },
  { href: "/videos", label: "nav.videos", Icon: FiVideo },
  { href: "/qa", label: "nav.qa", Icon: FiMessageSquare },
  { href: "/calendar", label: "nav.calendar", Icon: FiClock },
  { href: "/siddur", label: "nav.siddur", Icon: FaBookTanakh },
];

export default function TabBar() {
  const pathname = usePathname();
  const { t } = useLocale();

  return (
    <nav className="tabbar" aria-label={t("nav.main")}>
      {tabs.map((tab) => {
        const isActive =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href);
        const label = t(tab.label);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={isActive ? "tabbar-item is-active" : "tabbar-item"}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            title={label}
          >
            <span className="tabbar-icon" aria-hidden="true">
              <tab.Icon />
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
