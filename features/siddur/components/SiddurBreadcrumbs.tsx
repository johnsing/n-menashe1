import { Fragment } from "react";
import Link from "next/link";

import type { Nusach } from "../data/nuschaot";
import type { SiddurNode } from "../schema";

export function SiddurBreadcrumbs({
  nusach,
  trail = [],
}: {
  nusach: Nusach;
  trail?: SiddurNode[];
}) {
  return (
    <nav className="book-breadcrumb siddur-crumbs" aria-label="פירורי לחם">
      <Link href="/siddur">סידור</Link>
      <span className="book-breadcrumb-sep" aria-hidden="true">
        /
      </span>

      {trail.length === 0 ? (
        <span className="book-breadcrumb-current" aria-current="page">
          {nusach.heTitle}
        </span>
      ) : (
        <>
          <Link href={`/siddur/${nusach.slug}`}>{nusach.heTitle}</Link>
          {trail.map((node, index) => {
            const isLast = index === trail.length - 1;
            const label = node.heTitle || node.title;
            return (
              <Fragment key={node.path.join("/")}>
                <span className="book-breadcrumb-sep" aria-hidden="true">
                  /
                </span>
                {isLast ? (
                  <span
                    className="book-breadcrumb-current"
                    aria-current="page"
                  >
                    {label}
                  </span>
                ) : (
                  <Link
                    href={`/siddur/${nusach.slug}/${node.path.join("/")}`}
                  >
                    {label}
                  </Link>
                )}
              </Fragment>
            );
          })}
        </>
      )}
    </nav>
  );
}
