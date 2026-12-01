// Adapted from Tree Nav by Arihant Jain / Spectrum UI.
// https://ui.spectrumhq.in/r/tree-nav.json
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export const pageSections = [
  { label: "Главная", href: "#hero" },
  { label: "Услуги и цены", href: "#services" },
  { label: "Мастерская", href: "#about" },
  { label: "Команда", href: "#team" },
  { label: "Отзывы", href: "#reviews" },
  { label: "Перед визитом", href: "#faq" },
  { label: "Контакты", href: "#contacts" },
];

export function TreeNav({
  activeHref,
  onSelect,
}: {
  activeHref: string;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const active = Math.max(
    0,
    pageSections.findIndex((item) => item.href === activeHref),
  );
  const index = hovered ?? active;
  const transition = reduced
    ? { duration: 0 }
    : { type: "spring" as const, visualDuration: 0.22, bounce: 0 };
  return (
    <nav
      className="tree-nav"
      aria-label="Разделы страницы"
      onPointerLeave={() => setHovered(null)}
    >
      <span className="tree-rail" aria-hidden="true" />
      <motion.span
        className="tree-run"
        aria-hidden="true"
        animate={{ height: 22 + index * 44 }}
        transition={transition}
      />
      <motion.span
        className="tree-marker"
        aria-hidden="true"
        animate={{ y: 18 + index * 44, rotate: 45 }}
        transition={transition}
      />
      <motion.span
        className="tree-highlight"
        aria-hidden="true"
        animate={{ y: index * 44 }}
        transition={transition}
      />
      <ul>
        {pageSections.map((item, i) => (
          <li key={item.href} onPointerEnter={() => setHovered(i)}>
            <a
              href={item.href}
              aria-current={i === active ? "location" : undefined}
              onClick={onSelect}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
