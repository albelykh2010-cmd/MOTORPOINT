import { useState } from "react";
import { Check, X, Calculator, CalendarDays } from "lucide-react";
import {
  categories,
  estimate,
  filterServices,
  money,
  services,
  validVehicle,
} from "../domain.mjs";
import type { Vehicle } from "../types";
import { SearchField, SectionTitle, VehicleTag } from "./UI";

export function ServicePicker({
  ids,
  onChange,
  category,
  setCategory,
}: {
  ids: string[];
  onChange: (ids: string[]) => void;
  category: string;
  setCategory: (v: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const matches = filterServices(query, category);
  const list =
    expanded || query || category !== "Все услуги"
      ? matches
      : matches.slice(0, 8);
  return (
    <div className="service-picker">
      <div className="selected-services">
        <p role="status">Выбрано работ: {ids.length}</p>
        <ul>
          {services
            .filter((s) => ids.includes(s.id))
            .map((s) => (
              <li key={s.id}>
                <span>{s.name}</span>
                <button
                  className="icon-button"
                  aria-label={`Убрать: ${s.name}`}
                  onClick={() => onChange(ids.filter((id) => id !== s.id))}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
        </ul>
      </div>
      <div className="picker-toolbar">
        <label className="field">
          <span>Направление</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Все услуги</option>
            {categories.map((c) => (
              <option key={c.id}>{c.id}</option>
            ))}
          </select>
        </label>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Найти услугу"
        />
      </div>
      <div className="service-options" aria-label="Выберите услуги">
        {list.length ? (
          list.map((s) => (
            <label
              key={s.id}
              className={`service-option ${ids.includes(s.id) ? "is-selected" : ""}`}
            >
              <input
                type="checkbox"
                checked={ids.includes(s.id)}
                onChange={(e) =>
                  onChange(
                    e.target.checked
                      ? [...ids, s.id]
                      : ids.filter((id) => id !== s.id),
                  )
                }
              />
              <span>
                {s.name}
                {s.id === "maintenance" && (
                  <small>
                    Масло, масляный, воздушный и салонный фильтры: только работы
                  </small>
                )}
              </span>
              <b>
                {s.basePrice === null
                  ? "По запросу"
                  : `от ${money(s.basePrice)}`}
              </b>
            </label>
          ))
        ) : (
          <div className="empty-state">
            Ничего не нашли. Попробуйте другой запрос или запросите
            индивидуальный расчёт.
            <button
              className="text-button"
              onClick={() => {
                setQuery("");
                setCategory("Все услуги");
              }}
            >
              Сбросить фильтры
            </button>
            <a className="text-button" href="#contacts">
              Обсудить другую работу
            </a>
          </div>
        )}
      </div>
      {!query && category === "Все услуги" && matches.length > 8 && (
        <button
          className="text-button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? "Свернуть список работ"
            : `Показать остальные работы (${matches.length - 8})`}
        </button>
      )}
    </div>
  );
}
export function EstimateSummary({
  vehicle,
  ids,
  onBook,
  compact = false,
}: {
  vehicle: Vehicle;
  ids: string[];
  onBook?: () => void;
  compact?: boolean;
}) {
  const result = estimate(vehicle, ids);
  const ready = validVehicle(vehicle) && ids.length > 0;
  return (
    <aside
      id={compact ? undefined : "estimate-result"}
      tabIndex={compact ? undefined : -1}
      className={`estimate-summary ${compact ? "compact" : ""}`}
      aria-live="polite"
    >
      <div className="summary-title">
        <Calculator size={20} aria-hidden="true" />
        <h3>{compact ? "Детали записи" : "Ваш расчёт"}</h3>
      </div>
      {validVehicle(vehicle) ? (
        <VehicleTag vehicle={vehicle} />
      ) : (
        <p className="muted">
          Выберите марку, модель и год выпуска, чтобы начать расчёт
        </p>
      )}
      <div className="estimate-lines">
        {!ids.length && <p className="muted">Добавьте хотя бы одну услугу</p>}
        {result.entries.map((s) => (
          <div key={s.id}>
            <span>{s.name}</span>
            <b>
              {!validVehicle(vehicle)
                ? "—"
                : s.price === null
                  ? "По запросу"
                  : money(s.price)}
            </b>
          </div>
        ))}
        {result.included.map((s) => (
          <div key={s.id} className="included-line">
            <span>
              <Check size={14} aria-hidden="true" />
              {s.name}
            </span>
            <small>В пакете ТО</small>
          </div>
        ))}
      </div>
      {ready && (
        <div className="estimate-total">
          <span>
            {result.quote.length
              ? result.total
                ? "Известная часть стоимости"
                : "Индивидуальный расчёт"
              : "Стоимость работ, предварительно"}
          </span>
          <strong>
            {result.total ? `от ${money(result.total)}` : "По запросу"}
          </strong>
          <small>Запчасти и материалы — отдельно</small>
          {result.quote.length > 0 && (
            <p className="fine">
              {result.total
                ? "Остальные работы требуют индивидуальной оценки."
                : "Стоимость уточняется после диагностики. Запишитесь, чтобы согласовать объём работ."}
            </p>
          )}
          {result.duration !== null && result.duration > 0 && (
            <p className="fine">
              Ориентировочное время: {result.duration} мин.
            </p>
          )}
        </div>
      )}
      {onBook && (
        <button
          className="button primary full-width"
          disabled={!ready}
          onClick={onBook}
        >
          <CalendarDays size={18} aria-hidden="true" />
          Записаться с этим расчётом
        </button>
      )}
      <p className="fine">
        Расчёт ориентировочный. Итоговая цена зависит от состояния автомобиля,
        комплектации и объёма работ. Дополнительные работы согласовываются
        заранее.
      </p>
    </aside>
  );
}
export function Prices({
  category,
  setCategory,
  onChoose,
}: {
  category: string;
  setCategory: (v: string) => void;
  onChoose: (id: string, target: "calculator" | "booking") => void;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const filtered = filterServices(query, category);
  const list =
    expanded || query || category !== "Все услуги"
      ? filtered
      : ["oil", "diag-computer", "maintenance", "pads"].flatMap((id) =>
          filtered.filter((service) => service.id === id),
        );
  return (
    <div id="prices" className="prices-section">
      <div>
        <SectionTitle
          title="Цены на работы"
          text="Базовая стоимость без деталей и расходников. Выберите работу, чтобы рассчитать её для своего автомобиля."
        />
        <div className="price-toolbar">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Найти услугу, например замену масла"
          />
          <label className="sr-only" htmlFor="price-category">
            Категория услуг
          </label>
          <select
            id="price-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option>Все услуги</option>
            {categories.map((c) => (
              <option key={c.id}>{c.id}</option>
            ))}
          </select>
        </div>
        <div className="price-table">
          <div className="price-table-head">
            <span>Услуга</span>
            <span>Стоимость работ</span>
            <span>Действие</span>
          </div>
          {list.map((s) => (
            <div
              className="price-row"
              key={s.id}
              role="group"
              aria-label={`${s.name}: ${s.basePrice === null ? "по запросу" : `от ${money(s.basePrice)}`}`}
            >
              <div>
                <span>{s.name}</span>
                <small>
                  {s.category}
                  {["pads", "discs"].includes(s.id)
                    ? " · одна ось"
                    : ["wheels", "tires", "balance"].includes(s.id)
                      ? " · комплект"
                      : " · работа"}
                </small>
              </div>
              <strong>
                {s.basePrice === null
                  ? "По запросу"
                  : `от ${money(s.basePrice)}`}
              </strong>
              <div className="row-actions">
                <button
                  className="text-button"
                  aria-label={`Рассчитать: ${s.name}`}
                  onClick={() => onChoose(s.id, "calculator")}
                >
                  Рассчитать
                </button>
              </div>
            </div>
          ))}
          {!list.length && (
            <div className="empty-state">
              По вашему запросу ничего не найдено
              <button
                className="text-button"
                onClick={() => {
                  setQuery("");
                  setCategory("Все услуги");
                }}
              >
                Сбросить фильтры
              </button>
            </div>
          )}
        </div>
        {!expanded && !query && category === "Все услуги" && (
          <button
            className="button secondary price-expand"
            onClick={() => setExpanded(true)}
          >
            Показать все {filtered.length} услуг
          </button>
        )}
        {expanded && !query && category === "Все услуги" && (
          <button
            className="text-button price-expand"
            onClick={() => setExpanded(false)}
          >
            Свернуть прайс
          </button>
        )}
        <p className="fine">
          Цены указаны от минимальной стоимости работ. Запчасти и расходные
          материалы оплачиваются отдельно, если не указано иное.
        </p>
      </div>
    </div>
  );
}
