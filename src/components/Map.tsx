import { useEffect, useState } from "react";
export default function ServiceMap({ onExternal }: { onExternal: () => void }) {
  const [phase, setPhase] = useState<"loading" | "slow" | "loaded" | "failed">(
    "loading",
  );
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const timer = setTimeout(
      () => setPhase((current) => (current === "loading" ? "slow" : current)),
      8000,
    );
    return () => clearTimeout(timer);
  }, [attempt]);
  return (
    <div className="map-wrap">
      <iframe
        key={attempt}
        className="embedded-map"
        title="Яндекс Карты — условная локация MOTORPOINT в Санкт-Петербурге"
        src="https://yandex.ru/map-widget/v1/?ll=30.3351%2C59.9343&z=14&pt=30.3351%2C59.9343%2Cpm2rdm&lang=ru_RU"
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setPhase("loaded")}
        onError={() => setPhase("failed")}
      />
      {phase !== "loaded" && (
        <div className="map-fallback" role="status">
          <p>
            {phase === "loading"
              ? "Загружаем Яндекс Карты…"
              : phase === "slow"
                ? "Карта загружается дольше обычного"
                : "Не удалось загрузить карту"}
          </p>
          {phase !== "loading" && (
            <button
              className="text-button"
              onClick={() => {
                setPhase("loading");
                setAttempt((n) => n + 1);
              }}
            >
              Повторить загрузку
            </button>
          )}
          <button className="button secondary" onClick={onExternal}>
            Открыть Яндекс Карты
          </button>
        </div>
      )}
    </div>
  );
}
