// Adapted from Feature 08 by Mohammad Shehadeh / Hirael (MIT).
// https://hirael.com/blocks/features/feature-08
import type { LucideIcon } from "lucide-react";
import type { PointerEvent } from "react";
import "./feature-08.css";

type Feature = { title: string; text: string; icon: LucideIcon };

function CrossDecor({ end = false }: { end?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`feature-08-cross${end ? " is-end" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
    >
      <path d="M5 12h14M12 5v14" />
    </svg>
  );
}

export default function Feature08({ items }: { items: Feature[] }) {
  const moveLight = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      `${event.clientX - rect.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--my",
      `${event.clientY - rect.top}px`,
    );
  };
  return (
    <div className="feature-08-grid">
      {items.map(({ title, text, icon: Icon }) => (
        <article
          className="feature-08-card"
          key={title}
          onPointerMove={moveLight}
        >
          <div className="feature-08-spotlight" aria-hidden="true" />
          <div className="feature-08-rail vertical start" aria-hidden="true" />
          <div className="feature-08-rail vertical end" aria-hidden="true" />
          <div
            className="feature-08-rail horizontal start"
            aria-hidden="true"
          />
          <div className="feature-08-rail horizontal end" aria-hidden="true" />
          <CrossDecor />
          <CrossDecor end />
          <div className="feature-08-content">
            <h3>
              <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
              <span>{title}</span>
            </h3>
            <p>{text}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
