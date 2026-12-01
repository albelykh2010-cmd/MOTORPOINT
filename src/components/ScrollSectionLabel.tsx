import { useEffect, useRef, useState } from "react";
import { ListTree } from "lucide-react";
import { TreeNav, pageSections } from "./ui/tree-nav";

export default function ScrollSectionLabel({ activeId }: { activeId: string }) {
  const [scrolling, setScrolling] = useState(false);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroll = () => {
      setScrolling(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setScrolling(false), 1100);
    };
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerdown", outside);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  const label =
    pageSections.find((item) => item.href === `#${activeId}`)?.label ??
    "Главная";
  return (
    <div
      ref={root}
      className={`section-navigator ${scrolling ? "is-scrolling" : ""} ${open ? "is-open" : ""}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={() => {
        if (!root.current?.contains(document.activeElement)) setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          trigger.current?.focus();
          setOpen(false);
        }
      }}
    >
      <span className="section-current" aria-hidden="true">
        {label}
      </span>
      <button
        ref={trigger}
        className="section-nav-trigger"
        aria-label="Показать разделы страницы"
        aria-expanded={open}
        aria-controls="page-tree-nav"
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
      >
        <ListTree size={18} aria-hidden="true" />
        <span className="section-nav-rail" aria-hidden="true" />
      </button>
      <div
        id="page-tree-nav"
        className="section-nav-panel"
        inert={!open ? true : undefined}
      >
        <TreeNav
          activeHref={`#${activeId}`}
          onSelect={() => {
            trigger.current?.focus();
            setOpen(false);
          }}
        />
      </div>
    </div>
  );
}
