"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiChevronDown,
  FiMaximize2,
  FiMinimize2,
  FiX,
} from "react-icons/fi";

import { useDialogFocus } from "@/components/useDialogFocus";

import {
  getReaderPosition,
  type ReaderPosition,
} from "../reader-progress";
import type { SiddurContentEntry } from "../schema";

const SCALE_KEY = "siddur:text-scale";
const MIN_SCALE = 0.8;
const MAX_SCALE = 1.5;
const SCALE_STEP = 0.1;
const DEFAULT_SCALE = 1;
/** Rough height of the sticky toolbar, used to anchor the page indicator. */
const TOOLBAR_HEIGHT = 68;
const DEFAULT_HEADER_HEIGHT = 69;
const FOCUS_RATIO = 0.32;

type ImmersiveMode = "none" | "native" | "overlay";

/** Survives the remount that happens when another prayer is selected. */
let retainedReaderMode: ImmersiveMode = "none";
let retainedReaderService = "";
let retainOnNextMount = false;

function initialImmersiveMode(serviceTitle: string): ImmersiveMode {
  if (typeof window === "undefined") return "none";
  if (document.fullscreenElement === document.documentElement) {
    return "native";
  }
  if (
    retainedReaderMode === "overlay" &&
    retainedReaderService === serviceTitle
  ) {
    return "overlay";
  }
  return "none";
}

interface SiddurReaderProps {
  heading: string;
  englishTitle: string;
  lines: string[] | null;
  sefariaUrl: string;
  nusachSlug: string;
  currentPath: string;
  serviceTitle: string;
  serviceEnglishTitle?: string;
  contents: SiddurContentEntry[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const normalizeScale = (value: number) =>
  Math.round(clamp(value, MIN_SCALE, MAX_SCALE) * 100) / 100;

const SCALE_EVENT = "siddur:text-scale-change";
let fallbackScale = DEFAULT_SCALE;

function subscribeScale(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SCALE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SCALE_EVENT, onChange);
  };
}

function readScale() {
  try {
    const stored = window.localStorage.getItem(SCALE_KEY);
    if (stored != null) {
      const value = Number(stored);
      if (Number.isFinite(value)) return normalizeScale(value);
    }
  } catch {
    // Storage can be unavailable in private browsing contexts.
  }
  return fallbackScale;
}

const getServerScale = () => DEFAULT_SCALE;

export function SiddurReader({
  heading,
  englishTitle,
  lines,
  sefariaUrl,
  nusachSlug,
  currentPath,
  serviceTitle,
  serviceEnglishTitle,
  contents,
}: SiddurReaderProps) {
  const scale = useSyncExternalStore(
    subscribeScale,
    readScale,
    getServerScale,
  );
  const [headerOffset, setHeaderOffset] = useState(DEFAULT_HEADER_HEIGHT);
  const [toolbarHeight, setToolbarHeight] = useState(TOOLBAR_HEIGHT);
  const [position, setPosition] = useState<ReaderPosition>({
    current: 1,
    total: 1,
    progress: 0,
  });
  const [mode, setMode] = useState<ImmersiveMode>(() =>
    initialImmersiveMode(serviceTitle),
  );
  const [contentsOpenAt, setContentsOpenAt] = useState<string | null>(null);
  const router = useRouter();

  const shellRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement | null>(null);
  const contentsButtonRef = useRef<HTMLButtonElement | null>(null);
  const contentsPanelRef = useRef<HTMLElement | null>(null);
  const anchorRef = useRef<number | null>(null);
  const lastAnchorRef = useRef<number | null>(null);
  const modeRef = useRef<ImmersiveMode>("none");
  const measureRef = useRef<() => void>(() => {});

  const hasText = Boolean(lines && lines.length > 0);
  const immersive = mode !== "none";
  const hasContents = contents.length > 0;
  const contentsOpen = contentsOpenAt === currentPath;
  const contentsId = "siddur-reader-contents";

  const fitContentsPanel = useCallback(() => {
    const panel = contentsPanelRef.current;
    const toolbar = toolbarRef.current;
    if (!panel || !toolbar) return;

    const rect = toolbar.getBoundingClientRect();
    const available = Math.max(180, window.innerHeight - rect.bottom - 12);
    panel.style.maxHeight = `${Math.round(available)}px`;
  }, []);

  const centerCurrentContents = useCallback(() => {
    const panel = contentsPanelRef.current;
    if (!panel) return;

    const list = panel.querySelector<HTMLElement>(".siddur-contents-list");
    const current = panel.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current) return;

    const listRect = list.getBoundingClientRect();
    const currentRect = current.getBoundingClientRect();
    list.scrollTop +=
      currentRect.top -
      listRect.top -
      (list.clientHeight - currentRect.height) / 2;
  }, []);

  const contentsPanelCallbackRef = useCallback(
    (node: HTMLElement | null) => {
      contentsPanelRef.current = node;
      if (node) {
        fitContentsPanel();
        centerCurrentContents();
      }
    },
    [centerCurrentContents, fitContentsPanel],
  );

  const captureAnchor = useCallback(() => {
    const text = textRef.current;
    const shell = shellRef.current;
    if (!text || !shell) return null;

    const rect = text.getBoundingClientRect();
    if (rect.height <= 0) return null;

    const shellRect = shell.getBoundingClientRect();
    const focusY =
      mode === "none"
        ? window.innerHeight * FOCUS_RATIO
        : shellRect.top + shell.clientHeight * FOCUS_RATIO;

    const ratio = clamp((focusY - rect.top) / rect.height, 0, 1);
    lastAnchorRef.current = ratio;
    return ratio;
  }, [mode]);

  const exitImmersive = useCallback(async () => {
    const shell = shellRef.current;
    if (!shell) return;

    const nativeFullscreen =
      document.fullscreenElement === document.documentElement;
    if (mode === "overlay" || nativeFullscreen) {
      anchorRef.current = captureAnchor();
    } else if (mode === "native" && anchorRef.current == null) {
      // Native fullscreen was already dismissed (for example with Escape)
      // before this handler ran; keep the anchor captured on that exit.
      anchorRef.current = lastAnchorRef.current;
    }

    if (nativeFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // The CSS overlay teardown below still closes the reading mode.
      }
    }

    setMode("none");
  }, [captureAnchor, mode]);

  const enterImmersive = useCallback(async () => {
    const shell = shellRef.current;
    if (!shell) return;

    anchorRef.current = captureAnchor();

    if (
      document.fullscreenEnabled &&
      typeof document.documentElement.requestFullscreen === "function"
    ) {
      try {
        await document.documentElement.requestFullscreen();
        setMode("native");
        return;
      } catch {
        // Fall through to the in-page overlay below.
      }
    }

    setMode("overlay");
  }, [captureAnchor]);

  const dialogRef = useDialogFocus<HTMLDivElement>({
    open: immersive,
    onClose: () => {
      void exitImmersive();
    },
    initialFocus: fullscreenButtonRef,
  });

  const shellCallbackRef = useCallback(
    (node: HTMLDivElement | null) => {
      shellRef.current = node;
      dialogRef.current = node;
    },
    [dialogRef],
  );

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".nav");
    if (!header) return;

    const update = () => {
      const next = Math.round(header.getBoundingClientRect().height);
      setHeaderOffset((previous) => (previous === next ? previous : next));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    window.addEventListener("resize", update);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;

    const update = () => {
      const next = Math.round(toolbar.getBoundingClientRect().height);
      setToolbarHeight((previous) => (previous === next ? previous : next));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(toolbar);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    retainOnNextMount = false;
    return () => {
      if (!retainOnNextMount) {
        retainedReaderMode = "none";
        retainedReaderService = "";
      }
    };
  }, []);

  useEffect(() => {
    modeRef.current = mode;
    retainedReaderMode = mode;
    retainedReaderService = serviceTitle;
  }, [mode, serviceTitle]);

  useEffect(() => {
    if (!contentsOpen) return;

    const close = () => setContentsOpenAt(null);

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (contentsPanelRef.current?.contains(target)) return;
      if (contentsButtonRef.current?.contains(target)) return;
      close();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // The immersive dialog also listens for Escape on the document. Close
      // the prayer picker first instead of leaving reading mode.
      event.preventDefault();
      event.stopPropagation();
      close();
      contentsButtonRef.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [contentsOpen]);

  useEffect(() => {
    if (!contentsOpen) return;

    fitContentsPanel();
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        fitContentsPanel();
      });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    shellRef.current?.addEventListener("scroll", schedule, {
      passive: true,
    });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      shellRef.current?.removeEventListener("scroll", schedule);
    };
  }, [contentsOpen, fitContentsPanel]);

  const measure = useCallback(() => {
    const text = textRef.current;
    const shell = shellRef.current;
    if (!text || !shell) return;

    const textRect = text.getBoundingClientRect();
    const shellRect = shell.getBoundingClientRect();
    const immersiveNow = mode !== "none";
    const scrollTop = immersiveNow ? shell.scrollTop : window.scrollY;
    const textTop = immersiveNow
      ? textRect.top - shellRect.top + scrollTop
      : textRect.top + scrollTop;
    const viewportHeight = immersiveNow
      ? shell.clientHeight
      : window.innerHeight;
    const topInset = immersiveNow
      ? toolbarHeight
      : headerOffset + toolbarHeight;

    const next = getReaderPosition({
      textHeight: textRect.height,
      textTop,
      viewportHeight,
      scrollTop,
      topInset,
    });

    if (textRect.height > 0) {
      const focusY = immersiveNow
        ? shellRect.top + shell.clientHeight * FOCUS_RATIO
        : window.innerHeight * FOCUS_RATIO;
      lastAnchorRef.current = clamp(
        (focusY - textRect.top) / textRect.height,
        0,
        1,
      );
    }

    setPosition((previous) =>
      previous.current === next.current &&
      previous.total === next.total &&
      Math.round(previous.progress * 100) ===
        Math.round(next.progress * 100)
        ? previous
        : next,
    );
  }, [headerOffset, mode, toolbarHeight]);

  useEffect(() => {
    measureRef.current = measure;
  }, [measure]);

  useEffect(() => {
    const shell = shellRef.current;
    let active = true;
    let frame = 0;

    const schedule = () => {
      if (!active || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    shell?.addEventListener("scroll", schedule, { passive: true });

    const observer = new ResizeObserver(schedule);
    if (shell) observer.observe(shell);
    if (textRef.current) observer.observe(textRef.current);
    void document.fonts.ready.then(schedule);

    return () => {
      active = false;
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      shell?.removeEventListener("scroll", schedule);
      observer.disconnect();
    };
  }, [measure]);

  useEffect(() => {
    const onChange = () => {
      if (document.fullscreenElement === document.documentElement) {
        setMode("native");
        return;
      }

      if (modeRef.current === "native") {
        // Escape leaves native fullscreen without going through exitImmersive.
        // Restore the last reading anchor once the normal page layout returns.
        anchorRef.current = lastAnchorRef.current;
      }
      setMode((current) => (current === "native" ? "none" : current));
    };

    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (anchorRef.current == null) return;

    let inner = 0;
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        const anchor = anchorRef.current;
        anchorRef.current = null;
        if (anchor == null) return;

        const shell = shellRef.current;
        const text = textRef.current;
        if (!shell || !text) return;

        const rect = text.getBoundingClientRect();
        if (mode === "none") {
          const textTop = rect.top + window.scrollY;
          const target =
            textTop + rect.height * anchor - window.innerHeight * FOCUS_RATIO;
          window.scrollTo(0, Math.max(0, target));
        } else {
          const shellRect = shell.getBoundingClientRect();
          const textTop = rect.top - shellRect.top + shell.scrollTop;
          shell.scrollTop = Math.max(
            0,
            textTop +
              rect.height * anchor -
              shell.clientHeight * FOCUS_RATIO,
          );
        }

        measureRef.current();
      });
    });

    return () => {
      window.cancelAnimationFrame(outer);
      if (inner) window.cancelAnimationFrame(inner);
    };
  }, [mode, scale]);

  const changeScale = useCallback(
    (next: (current: number) => number) => {
      const current = readScale();
      const value = normalizeScale(next(current));
      if (value === current) return;

      anchorRef.current = captureAnchor();
      fallbackScale = value;
      try {
        window.localStorage.setItem(SCALE_KEY, String(value));
      } catch {
        // Storage can be unavailable in private browsing contexts.
      }
      window.dispatchEvent(new Event(SCALE_EVENT));
    },
    [captureAnchor],
  );

  const toggleImmersive = () => {
    if (mode === "none") {
      void enterImmersive();
    } else {
      void exitImmersive();
    }
  };

  const shellStyle = {
    "--siddur-text-scale": scale,
    "--siddur-toolbar-top": `${headerOffset}px`,
  } as CSSProperties;

  const progressPercent = Math.round(position.progress * 100);
  const atMinScale = scale <= MIN_SCALE + 0.001;
  const atMaxScale = scale >= MAX_SCALE - 0.001;

  return (
    <div
      ref={shellCallbackRef}
      className={`siddur-reader-shell${mode === "overlay" ? " is-overlay" : ""}${mode === "native" ? " is-native" : ""}`}
      style={shellStyle}
      data-lenis-prevent={immersive ? "" : undefined}
      role={immersive ? "dialog" : undefined}
      aria-modal={immersive ? true : undefined}
      aria-label={immersive ? "מצב קריאה" : undefined}
    >
      <div className="siddur-reader-frame">
        {hasText && (
          <div
            ref={toolbarRef}
            className={`siddur-reader-toolbar${contentsOpen ? " is-contents-open" : ""}`}
          >
            <div className="siddur-toolbar-position">
              <span className="siddur-page-label">
                <span className="siddur-page-word">עמוד</span>
                <b>{position.current}</b>
                <span className="siddur-page-of">מתוך</span>
                <span className="siddur-page-slash" aria-hidden="true">
                  /
                </span>
                <span>{position.total}</span>
              </span>
              <div
                className="siddur-page-bar"
                role="progressbar"
                aria-label="התקדמות בקריאה"
                aria-valuemin={1}
                aria-valuemax={position.total}
                aria-valuenow={position.current}
                aria-valuetext={`עמוד ${position.current} מתוך ${position.total}`}
              >
                <span
                  className="siddur-page-bar-fill"
                  style={{ inlineSize: `${progressPercent}%` }}
                />
              </div>
            </div>

            {hasContents ? (
              <button
                ref={contentsButtonRef}
                type="button"
                className="siddur-toolbar-title siddur-contents-trigger"
                aria-expanded={contentsOpen}
                aria-controls={contentsId}
                aria-label={`בחירת תפילה מתוך ${serviceTitle}`}
                title="בחירת תפילה"
                onClick={() =>
                  setContentsOpenAt((open) =>
                    open === currentPath ? null : currentPath,
                  )
                }
              >
                <span
                  className="siddur-contents-trigger-label"
                  lang="he"
                >
                  {heading}
                </span>
                <FiChevronDown
                  className="siddur-contents-chevron"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <span
                className="siddur-toolbar-title"
                lang="he"
                aria-hidden="true"
              >
                {heading}
              </span>
            )}

            {hasContents && contentsOpen && (
              <nav
                ref={contentsPanelCallbackRef}
                id={contentsId}
                className="siddur-contents-panel"
                aria-label={`תוכן ${serviceTitle}`}
                lang="he"
              >
                <div className="siddur-contents-head">
                  <span className="siddur-contents-head-copy">
                    <span className="siddur-contents-head-title">
                      {serviceTitle}
                    </span>
                    {serviceEnglishTitle && (
                      <span
                        className="siddur-contents-head-en"
                        lang="en"
                        dir="ltr"
                      >
                        {serviceEnglishTitle}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    className="siddur-contents-close"
                    aria-label="סגירת בחירת תפילה"
                    onClick={() => {
                      setContentsOpenAt(null);
                      contentsButtonRef.current?.focus();
                    }}
                  >
                    <FiX aria-hidden="true" />
                  </button>
                </div>
                <ul className="siddur-contents-list">
                  {contents.map((entry) => {
                    const entryKey = entry.path.join("/");
                    const current = entryKey === currentPath;

                    return (
                      <li key={entryKey}>
                        <Link
                          href={`/siddur/${nusachSlug}/${entryKey}`}
                          prefetch={false}
                          className={`siddur-contents-link${entry.isGroup ? " is-group" : ""}`}
                          style={
                            {
                              "--siddur-contents-depth": entry.depth,
                            } as CSSProperties
                          }
                          aria-current={current ? "page" : undefined}
                          onClick={() => {
                            retainOnNextMount = mode !== "none";
                            setContentsOpenAt(null);
                          }}
                        >
                          <span className="siddur-contents-copy">
                            <span className="siddur-contents-he">
                              {entry.heTitle}
                            </span>
                            {entry.title !== entry.heTitle && (
                              <span
                                className="siddur-contents-en"
                                lang="en"
                                dir="ltr"
                              >
                                {entry.title}
                              </span>
                            )}
                          </span>
                          {current && (
                            <span className="siddur-contents-current">
                              כאן
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}

            <div
              className="siddur-toolbar-controls"
              role="toolbar"
              aria-label="כלי קריאה"
            >
              <button
                type="button"
                className="siddur-tool-btn siddur-tool-font"
                onClick={() => changeScale((current) => current - SCALE_STEP)}
                disabled={atMinScale}
                aria-label="הקטנת גודל הטקסט"
                title="הקטנת טקסט"
              >
                <span aria-hidden="true" dir="ltr">
                  A−
                </span>
              </button>
              <button
                type="button"
                className="siddur-tool-btn siddur-tool-scale"
                onClick={() => changeScale(() => DEFAULT_SCALE)}
                aria-label={`גודל הטקסט ${Math.round(scale * 100)} אחוז, איפוס ל־100 אחוז`}
                title="איפוס ל־100%"
              >
                {Math.round(scale * 100)}%
              </button>
              <button
                type="button"
                className="siddur-tool-btn siddur-tool-font"
                onClick={() => changeScale((current) => current + SCALE_STEP)}
                disabled={atMaxScale}
                aria-label="הגדלת גודל הטקסט"
                title="הגדלת טקסט"
              >
                <span aria-hidden="true" dir="ltr">
                  A+
                </span>
              </button>

              <span className="siddur-toolbar-sep" aria-hidden="true" />

              <button
                ref={fullscreenButtonRef}
                type="button"
                className={`siddur-tool-btn siddur-tool-fullscreen${immersive ? " is-active" : ""}`}
                onClick={toggleImmersive}
                aria-label={
                  immersive ? "יציאה ממצב קריאה" : "כניסה למצב קריאה מלא"
                }
                title={immersive ? "יציאה ממצב קריאה" : "מצב קריאה מלא"}
              >
                {immersive ? (
                  <FiMinimize2 aria-hidden="true" />
                ) : (
                  <FiMaximize2 aria-hidden="true" />
                )}
                <span className="siddur-tool-caption" aria-hidden="true">
                  {immersive ? "יציאה" : "מסך מלא"}
                </span>
              </button>
            </div>
          </div>
        )}

        <article className="siddur-reader" aria-labelledby="siddur-reading">
          <header className="siddur-reader-bar">
            <span className="siddur-reader-bar-he" lang="he">
              {heading}
            </span>
            <span className="siddur-reader-bar-en" lang="en" dir="ltr">
              {englishTitle}
            </span>
          </header>

          {hasText ? (
            <div className="siddur-text" ref={textRef} lang="he" dir="rtl">
              {lines?.map((line, lineIndex) => (
                <p
                  key={lineIndex}
                  className="siddur-line"
                  dangerouslySetInnerHTML={{ __html: line }}
                />
              ))}
            </div>
          ) : (
            <div className="siddur-empty">
              {lines === null ? (
                <>
                  <p>הטקסט לא נטען כרגע.</p>
                  <div className="siddur-empty-actions">
                    <button
                      type="button"
                      className="siddur-empty-retry"
                      onClick={() => router.refresh()}
                    >
                      נסו שוב
                    </button>
                    <a
                      href={sefariaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      פתחו בספריא <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <p>הטקסט לתפילה זו טרם הוזן לספריא.</p>
                  <div className="siddur-empty-actions">
                    <a
                      href={sefariaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      פתחו בספריא <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </>
              )}
            </div>
          )}

          <footer className="siddur-reader-foot">
            <a
              href={sefariaUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              המקור בספריא <span aria-hidden="true">↗</span>
            </a>
          </footer>
        </article>
      </div>
    </div>
  );
}
