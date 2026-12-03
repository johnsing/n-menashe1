import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

import { prayerCountLabel, type SiddurNode } from "../schema";

export function SiddurNodeList({
  nusachSlug,
  nodes,
}: {
  nusachSlug: string;
  nodes: SiddurNode[];
}) {
  return (
    <ul className="siddur-toc-grid">
      {nodes.map((node) => {
        const key = node.path.join("/");
        const heading = node.heTitle || node.title;
        const meta = node.children.length
          ? prayerCountLabel(node.leafCount)
          : "תפילה";

        return (
          <li key={key}>
            <Link
              href={`/siddur/${nusachSlug}/${key}`}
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
