import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Modal } from "./UI";

export type Photo = { src: string; title: string };
export default function PhotoViewer({
  photos,
  initialIndex,
  onClose,
}: {
  photos: Photo[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(initialIndex);
  const [shown, setShown] = useState(photos[initialIndex]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    const loader = new Image();
    loader.onload = () => {
      if (!cancelled) {
        setShown(photos[index]);
        setStatus("ready");
      }
    };
    loader.onerror = () => {
      if (!cancelled) setStatus("error");
    };
    loader.src = photos[index].src;
    return () => {
      cancelled = true;
    };
  }, [index, photos, attempt]);
  function move(direction: number) {
    setIndex(
      (current) => (current + direction + photos.length) % photos.length,
    );
  }
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex(
          (current) =>
            (current + (event.key === "ArrowRight" ? 1 : -1) + photos.length) %
            photos.length,
        );
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [photos.length]);
  const photo = photos[index];
  return (
    <Modal title={photo.title} onClose={onClose} wide className="photo-viewer">
      <div className="gallery-stage" aria-busy={status === "loading"}>
        {status !== "error" && (
          <img
            key={shown.src}
            className="lightbox-image"
            src={shown.src}
            alt={shown.title}
          />
        )}
        {status === "loading" && (
          <p className="gallery-notice" role="status">
            Загружаем фотографию…
          </p>
        )}
        {status === "error" && (
          <div className="gallery-notice" role="alert">
            <p>Не удалось загрузить фотографию</p>
            <button
              className="button secondary"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Повторить загрузку фото
            </button>
          </div>
        )}
      </div>
      <div className="photo-viewer-controls">
        <button
          className="icon-button"
          aria-label="Предыдущее фото"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <p role="status">
          {index + 1} / {photos.length}
        </p>
        <button
          className="icon-button"
          aria-label="Следующее фото"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
    </Modal>
  );
}
