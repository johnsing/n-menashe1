"use client";

import Link from "next/link";
import {
  FiArrowUpRight,
  FiBook,
  FiBookOpen,
  FiCalendar,
  FiMail,
  FiMessageSquare,
  FiVideo,
} from "react-icons/fi";

import { useLocale } from "@/components/providers/LocaleProvider";
import type { MessageKey } from "@/lib/i18n";

const sections: {
  href: string;
  Icon: typeof FiCalendar;
  title: MessageKey;
  desc: MessageKey;
}[] = [
  {
    href: "/calendar",
    Icon: FiCalendar,
    title: "home.zmanim.title",
    desc: "home.zmanim.desc",
  },
  {
    href: "/library",
    Icon: FiBookOpen,
    title: "home.library.title",
    desc: "home.library.desc",
  },
  {
    href: "/siddur",
    Icon: FiBook,
    title: "home.siddur.title",
    desc: "home.siddur.desc",
  },
  {
    href: "/videos",
    Icon: FiVideo,
    title: "home.videos.title",
    desc: "home.videos.desc",
  },
  {
    href: "/qa",
    Icon: FiMessageSquare,
    title: "home.qa.title",
    desc: "home.qa.desc",
  },
  {
    href: "/contact",
    Icon: FiMail,
    title: "home.contact.title",
    desc: "home.contact.desc",
  },
];

const pillars: {
  title: MessageKey;
  desc: MessageKey;
}[] = [
  {
    title: "home.about.torah.title",
    desc: "home.about.torah.desc",
  },
  {
    title: "home.about.prayer.title",
    desc: "home.about.prayer.desc",
  },
  {
    title: "home.about.community.title",
    desc: "home.about.community.desc",
  },
];

export default function HomeContent() {
  const { t } = useLocale();

  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-art" aria-hidden="true" />
        <span className="home-hero-monogram" aria-hidden="true">
          נמ
        </span>

        <div className="home-hero-top">
          <p className="home-hero-place">
            <span className="home-hero-dot" aria-hidden="true" />
            {t("home.heroPlace")}
          </p>
          <p className="home-hero-values">{t("home.heroValues")}</p>
        </div>

        <div className="home-hero-inner">
          <p className="home-eyebrow">{t("home.eyebrow")}</p>
          <h1 id="home-title" className="home-title">
            {t("home.title")}
          </h1>

          <div className="home-hero-foot">
            <p className="home-lede">{t("home.lede")}</p>
            <div className="home-cta-row">
              <Link
                href="/library"
                className="btn home-cta home-cta-primary"
              >
                {t("home.ctaLibrary")}
                <FiArrowUpRight aria-hidden="true" />
              </Link>
              <Link
                href="/calendar"
                className="btn home-cta home-cta-secondary"
              >
                {t("home.ctaZmanim")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-about" aria-labelledby="home-about-title">
        <p className="home-section-tag">
          <span className="home-section-num" aria-hidden="true">
            01
          </span>
          <span>{t("home.about.kicker")}</span>
        </p>

        <div className="home-about-head">
          <h2 id="home-about-title" className="home-about-title">
            {t("home.about.title")}
          </h2>
          <p className="home-about-lede">{t("home.about.lede")}</p>
        </div>

        <div className="home-about-body">
          <p className="home-about-text">{t("home.about.body")}</p>

          <ul className="home-pillars">
            {pillars.map(({ title, desc }, index) => (
              <li key={title} className="home-pillar">
                <span className="home-pillar-num" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="home-pillar-title">{t(title)}</h3>
                  <p className="home-pillar-desc">{t(desc)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="home-explore"
        className="home-sections"
        aria-labelledby="home-sections-title"
      >
        <div className="home-sections-head">
          <div>
            <p className="home-section-tag">
              <span className="home-section-num" aria-hidden="true">
                02
              </span>
              <span>{t("home.ways")}</span>
            </p>
            <h2 id="home-sections-title" className="home-sections-title">
              {t("home.explore")}
            </h2>
          </div>
          <Link href="/library" className="home-sections-link">
            {t("home.ctaLibrary")}
            <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        <div className="home-grid">
          {sections.map(({ href, Icon, title, desc }, index) => (
            <Link key={href} href={href} className="home-card">
              <span className="home-card-top">
                <span className="home-card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <FiArrowUpRight
                  className="home-card-arrow"
                  aria-hidden="true"
                />
              </span>
              <span className="home-card-icon" aria-hidden="true">
                <Icon />
              </span>
              <h3 className="home-card-title">{t(title)}</h3>
              <p className="home-card-desc">{t(desc)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
