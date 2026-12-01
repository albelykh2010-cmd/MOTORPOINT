import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function StripControls({
  target,
  label,
}: {
  target: string;
  label: string;
}) {
  const [edges, setEdges] = useState({ first: true, last: false });
  const requested = useRef<number | null>(null);
  useEffect(() => {
    const strip = document.getElementById(target);
    if (!strip) return;
    const update = () =>
      setEdges({
        first: strip.scrollLeft <= 2,
        last: strip.scrollLeft >= strip.scrollWidth - strip.clientWidth - 2,
      });
    const settled = () => {
      requested.current = null;
      update();
    };
    strip.addEventListener("scroll", update, { passive: true });
    strip.addEventListener("scrollend", settled);
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    update();
    return () => {
      strip.removeEventListener("scroll", update);
      strip.removeEventListener("scrollend", settled);
      observer.disconnect();
    };
  }, [target]);
  const move = (direction: number) => {
    const strip = document.getElementById(target);
    if (!strip) return;
    const cards = Array.from(strip.children) as HTMLElement[];
    const positions = cards.map(
      (card) =>
        card.getBoundingClientRect().left -
        strip.getBoundingClientRect().left +
        strip.scrollLeft +
        card.offsetWidth / 2 -
        strip.clientWidth / 2,
    );
    if (!positions.length) return;
    const nearest = positions.reduce(
      (best, x, i) =>
        Math.abs(x - strip.scrollLeft) <
        Math.abs(positions[best] - strip.scrollLeft)
          ? i
          : best,
      0,
    );
    const next = Math.max(
      0,
      Math.min(cards.length - 1, (requested.current ?? nearest) + direction),
    );
    requested.current = next;
    strip.scrollTo({
      left: Math.max(
        0,
        Math.min(strip.scrollWidth - strip.clientWidth, positions[next]),
      ),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  return (
    <div className="strip-controls" aria-label={label}>
      <button
        className="icon-button"
        aria-label={`Назад: ${label}`}
        aria-controls={target}
        disabled={edges.first}
        onClick={() => move(-1)}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        className="icon-button"
        aria-label={`Далее: ${label}`}
        aria-controls={target}
        disabled={edges.last}
        onClick={() => move(1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
