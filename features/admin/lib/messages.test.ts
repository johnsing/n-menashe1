import { describe, expect, it } from "vitest";

import {
  adminMessages,
  formatAdminMessage,
} from "./messages";

describe("admin messages", () => {
  it("has a matching, non-empty translation for every key", () => {
    const heKeys = Object.keys(adminMessages.he).sort();
    const enKeys = Object.keys(adminMessages.en).sort();

    expect(enKeys).toEqual(heKeys);

    for (const key of heKeys) {
      expect(
        adminMessages.he[key as keyof typeof adminMessages.he].trim(),
      ).not.toBe("");
      expect(
        adminMessages.en[key as keyof typeof adminMessages.en].trim(),
      ).not.toBe("");
    }
  });

  it("interpolates named placeholders", () => {
    expect(
      formatAdminMessage("Delete “{title}”?", { title: "Sukkot" }),
    ).toBe("Delete “Sukkot”?");
  });

  it("leaves unknown placeholders untouched", () => {
    expect(formatAdminMessage("{title} / {name}", { title: "A" })).toBe(
      "A / {name}",
    );
  });
});
