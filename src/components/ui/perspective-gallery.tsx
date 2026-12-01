// Adapted from Perspective Gallery by Ashish Sharma / Caliper UI. MIT.
// https://21st.dev/@sarmaasis/components/perspective-gallery
import { useId, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import "./perspective-gallery.css";
import Reveal from "../Reveal";

type GalleryItem = {
  title: string;
  text: string;
  src: string;
  srcSet?: string;
};

export function PerspectiveGallery({
  items,
  onExpand,
}: {
  items: GalleryItem[];
  onExpand: (index: number) => void;
}) {
  const [active, setActive] = useState(0);
  const id = useId();
  const clamp = (n: number) => Math.max(0, Math.min(items.length - 1, n));
  if (!items.length) return null;
  return (
    <Reveal
      className="perspective-gallery"
      role="region"
      aria-roledescription="карусель"
      aria-label="Оснащение мастерской"
    >
      <div className="perspective-stage">
        {items.map((item, index) => {
          const distance = index - active;
          const depth = Math.min(Math.abs(distance), 3);
          return (
            <div
              className="perspective-card"
              key={item.title}
              style={
                {
                  "--distance": distance,
                  "--depth": depth,
                  "--angle": `${Math.max(-1, Math.min(1, -distance)) * Math.min(depth, 1.4) * 38}deg`,
                  opacity: 1 - Math.min(depth / 3.4, 0.85),
                  zIndex: 100 - depth * 10,
                } as CSSProperties
              }
            >
              <button
                type="button"
                className="equipment-photo perspective-photo"
                aria-label={`Увеличить фото: ${item.title}`}
                aria-current={index === active ? "true" : undefined}
                aria-describedby={`${id}-caption`}
                disabled={index !== active}
                onClick={() => {
                  if (index === active) onExpand(index);
                }}
              >
                <img
                  src={item.src}
                  srcSet={item.srcSet}
                  sizes="(max-width: 640px) 74vw, 480px"
                  alt={item.title}
                  width="1024"
                  height="768"
                  loading="lazy"
                  draggable={false}
                />
                <span className="perspective-photo-title" aria-hidden="true">
                  {item.title}
                </span>
                <span className="photo-expand" aria-hidden="true">
                  <Maximize2 size={19} />
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <div className="perspective-footer">
        <div
          className="perspective-caption"
          id={`${id}-caption`}
          aria-live="polite"
          aria-atomic="true"
        >
          <h3>{items[active].title}</h3>
          <p>{items[active].text}</p>
        </div>
        <div className="perspective-controls">
          <button
            type="button"
            aria-label="Предыдущее оборудование"
            disabled={active === 0}
            onClick={() => setActive(clamp(active - 1))}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span
            className="perspective-count"
            aria-label={`Фото ${active + 1} из ${items.length}`}
          >
            {String(active + 1).padStart(2, "0")}{" "}
            <span>/ {String(items.length).padStart(2, "0")}</span>
          </span>
          <button
            type="button"
            aria-label="Следующее оборудование"
            disabled={active === items.length - 1}
            onClick={() => setActive(clamp(active + 1))}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </Reveal>
  );
}
