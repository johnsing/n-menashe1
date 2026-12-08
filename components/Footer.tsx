"use client";

import Link from "next/link";

import { useLocale } from "@/components/providers/LocaleProvider";
import { OPEN_COOKIE_SETTINGS_EVENT } from "@/lib/consent";
import { site } from "@/lib/site";

export default function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  const legalLinks = [
    { href: "/accessibility", label: t("footer.accessibility") },
    { href: "/privacy", label: t("footer.privacy") },
    { href: "/terms", label: t("footer.terms") },
  ];

  return (
    <footer className="site-footer">
      <div className="site-footer-bottom">
        <p className="footer-copyright">
          © {year} {site.name}. {t("footer.rights")}
        </p>

        <nav
          className="footer-legal"
          aria-labelledby="footer-legal-title"
        >
          <h2
            id="footer-legal-title"
            className="footer-heading footer-legal-title"
          >
            {t("footer.legal")}
          </h2>
          <ul className="footer-legal-list">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="footer-link">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                className="footer-link footer-button"
                data-cookie-settings
                onClick={() =>
                  window.dispatchEvent(
                    new Event(OPEN_COOKIE_SETTINGS_EVENT),
                  )
                }
              >
                {t("footer.cookieSettings")}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
