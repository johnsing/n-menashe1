import { describe, expect, it } from "vitest";

import { sanitizeSefariaHtml } from "./sefaria-html";

describe("sanitizeSefariaHtml", () => {
  it("keeps the inline formatting used by Sefaria", () => {
    expect(
      sanitizeSefariaHtml(
        "<b>בָּרוּךְ</b> <small>הערה</small> <big>כותרת</big>",
      ),
    ).toBe("<b>בָּרוּךְ</b> <small>הערה</small> <big>כותרת</big>");
  });

  it("keeps line breaks and nested small tags", () => {
    expect(sanitizeSefariaHtml("שורה<br><small><small>הערה</small></small>")).toBe(
      "שורה<br><small><small>הערה</small></small>",
    );
  });

  it("strips scripts, styles and unknown tags", () => {
    expect(
      sanitizeSefariaHtml(
        '<script>alert(1)</script><style>p{}</style><span class="x">טקסט</span><a href="/">קישור</a>',
      ),
    ).toBe("טקסטקישור");
  });

  it("strips attributes but keeps the allowed tag", () => {
    expect(sanitizeSefariaHtml('<b class="x">טקסט</b>')).toBe(
      "<b>טקסט</b>",
    );
  });
});
