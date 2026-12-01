"use client";

import { ChevronDown, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";

const PANEL_EASE = [0.16, 1, 0.3, 1] as const;
const EXPAND_SPRING = {
  type: "spring" as const,
  stiffness: 150,
  damping: 26,
  mass: 1.05,
};
const COLLAPSE_SPRING = {
  type: "spring" as const,
  stiffness: 190,
  damping: 30,
  mass: 1.1,
};
export type FaqProItem = { id: string; question: string; answer: string };
export type FaqProProps = {
  initialLimit?: number;
  className?: string;
  defaultOpenFirst?: boolean;
  items: FaqProItem[];
  searchPlaceholder?: string;
};
function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function highlightText(text: string, query: string) {
  const normalized = query.trim();
  if (!normalized) return text;
  return text
    .split(new RegExp(`(${escapeRegExp(normalized)})`, "gi"))
    .map((part, index) =>
      part.toLowerCase() === normalized.toLowerCase() ? (
        <mark key={index}>{part}</mark>
      ) : (
        <React.Fragment key={index}>{part}</React.Fragment>
      ),
    );
}
function itemMatchesQuery(item: FaqProItem, query: string) {
  const q = query.trim().toLowerCase();
  return (
    !q ||
    item.question.toLowerCase().includes(q) ||
    item.answer.toLowerCase().includes(q)
  );
}
function getDefaultOpenId(items: FaqProItem[], defaultOpenFirst: boolean) {
  return defaultOpenFirst ? (items[0]?.id ?? null) : null;
}

function FaqProRow({
  item,
  isOpen,
  onToggle,
  panelId,
  triggerId,
  query,
}: {
  item: FaqProItem;
  isOpen: boolean;
  onToggle: () => void;
  panelId: string;
  triggerId: string;
  query: string;
}) {
  const reduced = useReducedMotion();
  return (
    <div className="faq-pro-row overflow-hidden rounded-2xl">
      <h3>
        <button
          type="button"
          id={triggerId}
          aria-controls={panelId}
          aria-expanded={isOpen}
          onClick={onToggle}
          className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
        >
          <span>{highlightText(item.question, query)}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn("faq-pro-chevron shrink-0", isOpen && "rotate-180")}
            size={18}
          />
        </button>
      </h3>
      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        className="overflow-hidden"
        transition={
          reduced
            ? { duration: 0 }
            : { height: isOpen ? EXPAND_SPRING : COLLAPSE_SPRING }
        }
      >
        <motion.div
          className="faq-pro-answer px-5 pb-5"
          initial={false}
          animate={{ opacity: isOpen ? 1 : 0, y: isOpen || reduced ? 0 : -6 }}
          transition={
            reduced
              ? { duration: 0 }
              : {
                  opacity: {
                    duration: isOpen ? 0.38 : 0.2,
                    ease: PANEL_EASE,
                    delay: isOpen ? 0.06 : 0,
                  },
                  y: isOpen ? EXPAND_SPRING : COLLAPSE_SPRING,
                }
          }
        >
          {highlightText(item.answer, query)}
        </motion.div>
      </motion.div>
    </div>
  );
}

function FaqPro({
  initialLimit,
  className,
  defaultOpenFirst = false,
  items,
  searchPlaceholder = "Найти ответ на вопрос",
}: FaqProProps) {
  const listId = React.useId();
  const wasSearchingRef = React.useRef(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(() =>
    getDefaultOpenId(items, defaultOpenFirst),
  );
  const isSearching = query.trim().length > 0;
  const visibleItems = React.useMemo(
    () =>
      query.trim()
        ? items.filter((item) => itemMatchesQuery(item, query))
        : expanded || !initialLimit
          ? items
          : items.slice(0, initialLimit),
    [items, query, expanded, initialLimit],
  );
  React.useEffect(() => {
    if (isSearching) {
      wasSearchingRef.current = true;
      setOpenId((current) =>
        current && visibleItems.some((item) => item.id === current)
          ? current
          : (visibleItems[0]?.id ?? null),
      );
    } else if (wasSearchingRef.current) {
      wasSearchingRef.current = false;
      setOpenId(getDefaultOpenId(items, defaultOpenFirst));
    }
  }, [defaultOpenFirst, isSearching, items, visibleItems]);
  React.useEffect(() => {
    setOpenId((current) =>
      current && !items.some((item) => item.id === current) ? null : current,
    );
  }, [items]);
  return (
    <div
      className={cn("faq-pro mx-auto flex w-full flex-col gap-3", className)}
    >
      <div className="faq-pro-search relative">
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          aria-controls={`${listId}-results`}
          onChange={(event) => setQuery(event.target.value)}
        />
        {query && (
          <button
            className="faq-pro-clear"
            type="button"
            aria-label="Очистить поиск вопросов"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      <span className="sr-only" role="status">
        {isSearching
          ? `Найдено вопросов: ${visibleItems.length}`
          : `Всего вопросов: ${items.length}`}
      </span>
      <div id={`${listId}-results`} className="flex flex-col gap-2.5">
        <AnimatePresence initial={false} mode="popLayout">
          {visibleItems.length ? (
            visibleItems.map((item) => (
              <motion.div
                key={item.id}
                layout={reduced ? false : "position"}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, y: -4 }
                }
                transition={{ duration: reduced ? 0 : 0.2, ease: PANEL_EASE }}
              >
                <FaqProRow
                  item={item}
                  isOpen={openId === item.id}
                  onToggle={() =>
                    setOpenId((current) =>
                      current === item.id ? null : item.id,
                    )
                  }
                  panelId={`${listId}-${item.id}-panel`}
                  triggerId={`${listId}-${item.id}-trigger`}
                  query={query}
                />
              </motion.div>
            ))
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              className="faq-pro-empty"
            >
              Совпадений не найдено. Попробуйте другой запрос или{" "}
              <a href="#contacts">свяжитесь с нами</a>.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      {!isSearching && initialLimit && items.length > initialLimit ? (
        <button
          className="text-button accent faq-more"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Свернуть вопросы" : `Все вопросы (${items.length})`}
        </button>
      ) : null}
    </div>
  );
}
FaqPro.displayName = "FaqPro";
export { FaqPro };
