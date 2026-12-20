import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AI_NEWS_ENTRIES, type AINewsEntry } from "../data/aiNews";
import "./AINewsCalendar.css";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function isoOf(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function parseIso(iso: string): { year: number; month: number } {
  const [year, month] = iso.split("-").map(Number);
  return { year, month: month - 1 };
}

interface DayCell {
  day: number;
  inMonth: boolean;
  iso: string;
}

function buildMonthCells(year: number, month: number): DayCell[] {
  const startDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const cells: DayCell[] = [];

  for (let i = startDay - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    cells.push({
      day,
      inMonth: false,
      iso: isoOf(year, month - 1, day),
    });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ day, inMonth: true, iso: isoOf(year, month, day) });
  }
  const trailing = (7 - (cells.length % 7)) % 7;
  for (let day = 1; day <= trailing; day++) {
    cells.push({ day, inMonth: false, iso: isoOf(year, month + 1, day) });
  }
  return cells;
}

function EntryModal({
  entry,
  onClose,
}: {
  entry: AINewsEntry;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  useEffect(() => {
    previouslyFocused.current = document.activeElement;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      const el = previouslyFocused.current;
      if (el instanceof HTMLElement) {
        el.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      className="cal-overlay fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-6"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`AI News brief for ${entry.date}`}
        className="cal-panel relative w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] overflow-y-auto bg-card text-card-foreground rounded-t-[20px] sm:rounded-[20px] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close brief"
          className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/10 dark:bg-white/15 text-foreground backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-95"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>

        <div className="relative">
          <img
            src={entry.image}
            alt={entry.imageAlt}
            width={1920}
            height={1280}
            loading="lazy"
            decoding="async"
            className="w-full aspect-[3/2] object-cover sm:rounded-t-[20px]"
          />
        </div>

        <div className="p-6 sm:p-8">
          <time
            dateTime={entry.isoDate}
            className="font-mono text-xs tracking-[0.25em] text-accent-red uppercase"
          >
            {entry.date}
          </time>
          <h3 className="font-serif italic text-2xl sm:text-3xl text-card-foreground tracking-tighter leading-tight mt-3 mb-5">
            {entry.title}
          </h3>
          <div className="flex flex-col gap-4">
            {entry.body.map((sentence, i) => (
              <p
                key={i}
                className="text-sm sm:text-base leading-relaxed text-muted-foreground"
              >
                {sentence}
              </p>
            ))}
          </div>
          <footer className="mt-8 pt-4 border-t border-border">
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-2">
              Sources
            </p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {entry.sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-foreground/70 hover:text-accent-red hover:underline underline-offset-4 transition-colors"
                  >
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default function AINewsCalendar() {
  const entriesByDate = useMemo(() => {
    const map = new Map<string, AINewsEntry>();
    for (const entry of AI_NEWS_ENTRIES) {
      map.set(entry.isoDate, entry);
    }
    return map;
  }, []);

  const newest = AI_NEWS_ENTRIES[0];
  const newestMonth = newest ? parseIso(newest.isoDate) : { year: 2026, month: 11 };

  const [view, setView] = useState(newestMonth);
  const [direction, setDirection] = useState<"prev" | "next" | null>(null);
  const [selected, setSelected] = useState<AINewsEntry | null>(null);

  const shiftMonth = (delta: -1 | 1) => {
    setDirection(delta === 1 ? "next" : "prev");
    setView((current) => {
      const date = new Date(current.year, current.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
  };

  const goToLatest = () => {
    const latest = parseIso(AI_NEWS_ENTRIES[0].isoDate);
    setDirection(
      latest.year > view.year ||
        (latest.year === view.year && latest.month > view.month)
        ? "next"
        : "prev",
    );
    setView(latest);
  };

  const isLatestMonth =
    view.year === newestMonth.year && view.month === newestMonth.month;

  const cells = useMemo(() => buildMonthCells(view.year, view.month), [view]);
  const todayIso = useMemo(() => {
    const now = new Date();
    return isoOf(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const slideClass =
    direction === "next"
      ? "cal-slide-next"
      : direction === "prev"
        ? "cal-slide-prev"
        : "";

  return (
    <div className="ai-news-calendar mt-12">
      <div className="max-w-2xl mx-auto bg-card/60 border border-border rounded-[20px] p-4 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between px-1 sm:px-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 transition-all duration-200 hover:bg-foreground/5 hover:text-foreground active:scale-90"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2.5} />
          </button>
          <div className="flex flex-col items-center">
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-foreground">
              {MONTH_NAMES[view.month]} {view.year}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {AI_NEWS_ENTRIES.length} daily briefs — tap a marked day to read
              it
            </p>
          </div>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground/70 transition-all duration-200 hover:bg-foreground/5 hover:text-foreground active:scale-90"
          >
            <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>

        {!isLatestMonth && (
          <div className="flex justify-center mt-3">
            <button
              type="button"
              onClick={goToLatest}
              className="text-xs font-medium text-accent-red hover:underline underline-offset-4 transition-colors"
            >
              ← Back to latest briefs
            </button>
          </div>
        )}

        <div
          key={`${view.year}-${view.month}`}
          className={`mt-5 ${slideClass}`}
          aria-label={`${MONTH_NAMES[view.month]} ${view.year}`}
        >
          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[11px] font-semibold tracking-wider uppercase text-muted-foreground"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell) => {
              const entry = cell.inMonth
                ? entriesByDate.get(cell.iso)
                : undefined;
              const isToday = cell.iso === todayIso;

              if (!cell.inMonth) {
                return (
                  <span
                    key={cell.iso}
                    aria-hidden="true"
                    className="flex aspect-square items-center justify-center text-sm text-foreground/25"
                  >
                    {cell.day}
                  </span>
                );
              }

              if (!entry) {
                return (
                  <span
                    key={cell.iso}
                    aria-disabled="true"
                    title="No brief published this day"
                    className="flex aspect-square items-center justify-center rounded-full text-sm text-foreground/35 cursor-not-allowed select-none"
                  >
                    {cell.day}
                  </span>
                );
              }

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setSelected(entry)}
                  aria-label={`Read the AI News brief for ${entry.date}`}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-full text-sm font-semibold transition-all duration-200 hover:scale-110 active:scale-95 bg-accent-red text-white shadow-sm ${
                    isToday ? "ring-2 ring-offset-2 ring-accent-red ring-offset-card" : ""
                  }`}
                >
                  {cell.day}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 h-1 w-1 rounded-full bg-white/90"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-accent-red"
          />
          Red days have a brief — grey days don’t, and can’t be opened.
        </p>
      </div>

      {selected && (
        <EntryModal entry={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
