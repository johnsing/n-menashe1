import { describe, expect, it } from "vitest";

import { getReaderPosition } from "./reader-progress";

const base = {
  textHeight: 2400,
  textTop: 500,
  viewportHeight: 800,
  topInset: 120,
};

describe("getReaderPosition", () => {
  it("starts on page one before the text reaches the toolbar", () => {
    const position = getReaderPosition({ ...base, scrollTop: 0 });

    expect(position.current).toBe(1);
    expect(position.total).toBe(4);
    expect(position.progress).toBe(0);
  });

  it("ends on the last page when the text has been read", () => {
    const endScroll =
      base.textTop + base.textHeight - base.viewportHeight + 120;
    const position = getReaderPosition({
      ...base,
      scrollTop: endScroll,
    });

    expect(position.current).toBe(position.total);
    expect(position.progress).toBe(1);
  });

  it("advances monotonically through the text", () => {
    const endScroll =
      base.textTop + base.textHeight - base.viewportHeight + 120;
    const startScroll = base.textTop - base.topInset;

    const quarter = getReaderPosition({
      ...base,
      scrollTop: startScroll + (endScroll - startScroll) * 0.25,
    });
    const half = getReaderPosition({
      ...base,
      scrollTop: startScroll + (endScroll - startScroll) * 0.5,
    });
    const threeQuarters = getReaderPosition({
      ...base,
      scrollTop: startScroll + (endScroll - startScroll) * 0.75,
    });

    expect(quarter.current).toBeGreaterThanOrEqual(1);
    expect(half.current).toBeGreaterThan(quarter.current);
    expect(threeQuarters.current).toBeGreaterThan(half.current);
    expect(threeQuarters.current).toBeLessThanOrEqual(threeQuarters.total);
  });

  it("clamps scroll offsets outside the text", () => {
    const before = getReaderPosition({ ...base, scrollTop: -500 });
    const after = getReaderPosition({ ...base, scrollTop: 100_000 });

    expect(before.current).toBe(1);
    expect(before.progress).toBe(0);
    expect(after.current).toBe(after.total);
    expect(after.progress).toBe(1);
  });

  it("reports a single page when the prayer fits on screen", () => {
    const position = getReaderPosition({
      ...base,
      textHeight: 320,
      scrollTop: 0,
    });

    expect(position).toEqual({ current: 1, total: 1, progress: 1 });
  });

  it("does not divide by zero for missing text", () => {
    const position = getReaderPosition({
      ...base,
      textHeight: 0,
      scrollTop: 0,
    });

    expect(position).toEqual({ current: 1, total: 1, progress: 1 });
  });
});
