import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

import {
  firstPrayer,
  prayerCountLabel,
  type SiddurNode,
} from "../schema";

export function SiddurNodeList({
  nusachSlug,
  nodes,
  openFirstPrayer = false,
}: {
  nusachSlug: string;
  nodes: SiddurNode[];
  /** Skip a service's contents page and open its first prayer instead. */
  openFirstPrayer?: boolean;
}) {
  return (
    <ul className="siddur-toc-grid">
      {nodes.map((node) => {
        const key = node.path.join("/");
        const heading = node.heTitle || node.title;
        const meta = node.children.length
          ? prayerCountLabel(node.leafCount)
          : "תפילה";
        const target = openFirstPrayer
          ? (firstPrayer(node) ?? node)
          : node;

        return (
          <li key={key}>
            <Link
              href={`/siddur/${nusachSlug}/${target.path.join("/")}`}
              className="siddur-toc-card"
            >
              <span className="siddur-toc-copy">
                <span className="siddur-toc-he" lang="he">
                  {heading}
                </span>
                {node.title !== heading && (
                  <span className="siddur-toc-en" lang="en" dir="ltr">
                    {node.title}
                  </span>
                )}
                <span className="siddur-toc-meta">{meta}</span>
              </span>
              <span className="siddur-toc-arrow" aria-hidden="true">
                <FiArrowLeft />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
