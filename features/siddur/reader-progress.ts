export interface ReaderPositionInput {
  /** Height of the prayer text, in pixels. */
  textHeight: number;
  /** Distance from the top of the scroll container's content to the text. */
  textTop: number;
  /** Visible height of the scroll container. */
  viewportHeight: number;
  /** Current scroll offset of the container. */
  scrollTop: number;
  /** Sticky header + toolbar height above the text. */
  topInset: number;
}

export interface ReaderPosition {
  current: number;
  total: number;
  progress: number;
}

/** Leave room for the sticky toolbar and some breathing space. */
const READER_CHROME_HEIGHT = 150;
const MIN_PAGE_HEIGHT = 240;
/** The pager and footer after the text still count as the end of the page. */
const END_TAIL = 120;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Turns a continuous scroll position into a PDF-style page count.
 *
 * The text is not actually paginated: each virtual page is roughly one
 * comfortable screenful. That keeps the text selectable and scrollable while
 * still giving the reader a familiar "page 3 of 7" anchor.
 */
export function getReaderPosition({
  textHeight,
  textTop,
  viewportHeight,
  scrollTop,
  topInset,
}: ReaderPositionInput): ReaderPosition {
  const height = Math.max(0, textHeight);
  const pageHeight = Math.max(
    MIN_PAGE_HEIGHT,
    viewportHeight - READER_CHROME_HEIGHT,
  );
  const total = Math.max(1, Math.ceil(height / pageHeight));

  if (total === 1) {
    return { current: 1, total: 1, progress: 1 };
  }

  const start = Math.max(0, textTop - topInset);
  const end = Math.max(
    start + 1,
    textTop + height - viewportHeight + END_TAIL,
  );
  const progress = clamp((scrollTop - start) / (end - start), 0, 1);
  const current = clamp(Math.floor(progress * total) + 1, 1, total);

  return { current, total, progress };
}
