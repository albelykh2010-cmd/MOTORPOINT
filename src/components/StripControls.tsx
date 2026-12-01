import { ChevronLeft, ChevronRight } from "lucide-react";
export default function StripControls({
  target,
  label,
}: {
  target: string;
  label: string;
}) {
  const move = (direction: number) => {
    const strip = document.getElementById(target);
    strip?.scrollBy({
      left: direction * strip.clientWidth * 0.8,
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
        onClick={() => move(-1)}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        className="icon-button"
        aria-label={`Далее: ${label}`}
        aria-controls={target}
        onClick={() => move(1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
