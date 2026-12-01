import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ChevronDown, Check, X, Search, CarFront } from "lucide-react";
import {
  changeMake,
  changeModel,
  makes,
  models,
  yearsFor,
  vehicleLabel,
  projectNow,
} from "../domain.mjs";
import type { Vehicle } from "../types";
import Reveal from "./Reveal";

const openDialogs: HTMLDialogElement[] = [];
let originalOverflow = "";

export function SectionTitle({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <Reveal className="section-heading">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {children}
    </Reveal>
  );
}
export function SearchSelect({
  label,
  value,
  options,
  onChange,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const option = document.getElementById(`${id}-${active}`);
    const list = document.getElementById(`${id}-list`);
    if (option && list) {
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (
        option.offsetTop + option.offsetHeight >
        list.scrollTop + list.clientHeight
      )
        list.scrollTop =
          option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [active, open, id]);
  const list = options.filter((v) =>
    v.toLowerCase().includes(query.toLowerCase()),
  );
  useEffect(() => {
    function close(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  function choose(option: string) {
    onChange(option);
    setOpen(false);
    setQuery("");
  }
  return (
    <div className="field search-select" ref={ref}>
      <label htmlFor={id}>{label}</label>
      <div className="select-input">
        <input
          id={id}
          role="combobox"
          autoComplete="off"
          inputMode={label.includes("Год") ? "numeric" : "text"}
          disabled={disabled}
          value={open ? query : value}
          placeholder={placeholder}
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={`${id}-list`}
          aria-activedescendant={
            open && list[active] ? `${id}-${active}` : undefined
          }
          onFocus={() => {
            setOpen(true);
            setQuery("");
            setActive(0);
          }}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Tab") {
              if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
              }
              setOpen(false);
              return;
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((i) => Math.min(i + 1, list.length - 1));
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => Math.max(0, i - 1));
            }
            if (e.key === "Enter" && open) {
              e.preventDefault();
              if (list[active]) choose(list[active]);
            }
          }}
        />
        <ChevronDown size={16} aria-hidden="true" />
      </div>
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          className="select-options"
          aria-label={label}
        >
          {list.length ? (
            list.map((option, i) => (
              <li
                id={`${id}-${i}`}
                role="option"
                aria-selected={value === option}
                key={option}
                className={i === active ? "highlighted" : ""}
                onPointerMove={() => setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
              >
                {option}
                {value === option && <Check size={15} aria-hidden="true" />}
              </li>
            ))
          ) : (
            <li className="muted" role="option" aria-selected="false">
              Ничего не найдено
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
export function VehicleFields({
  vehicle,
  onChange,
  prefix = "",
}: {
  vehicle: Vehicle;
  onChange: (v: Vehicle) => void;
  prefix?: string;
}) {
  return (
    <div className="vehicle-fields">
      {!vehicle.custom && (
        <div className="vehicle-grid">
          <SearchSelect
            label={`${prefix}Марка автомобиля`}
            value={vehicle.make}
            options={makes}
            placeholder="Выберите марку"
            onChange={(v) => onChange(changeMake(vehicle, v))}
          />
          <SearchSelect
            label="Модель"
            value={vehicle.model}
            options={models[vehicle.make] || []}
            disabled={!vehicle.make}
            placeholder="Выберите модель"
            onChange={(v) => onChange(changeModel(vehicle, v))}
          />
          <SearchSelect
            label="Год выпуска"
            value={vehicle.year}
            options={yearsFor(vehicle.make, vehicle.model)}
            disabled={!vehicle.model}
            placeholder="Выберите год"
            onChange={(year) => onChange({ ...vehicle, year })}
          />
        </div>
      )}
      <label className="check-line">
        <input
          type="checkbox"
          checked={vehicle.custom}
          onChange={(e) =>
            onChange({
              make: "",
              model: "",
              year: "",
              custom: e.target.checked,
            })
          }
        />
        Моей модели нет в списке
      </label>
      <details className="catalog-note">
        <summary>О каталоге автомобилей</summary>
        <p className="fine">
          {vehicle.custom
            ? "Не нашли свой автомобиль? Запросите индивидуальный расчёт — стоимость уточняется после диагностики."
            : "Ограниченный каталог: годы 2018–" +
              projectNow().year +
              " для демонстрации выбора, не данные о применимости работ."}
        </p>
      </details>
    </div>
  );
}
export function Modal({
  title,
  onClose,
  children,
  wide = false,
  className = "",
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    if (!openDialogs.length) originalOverflow = document.body.style.overflow;
    openDialogs.push(dialog);
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      const index = openDialogs.indexOf(dialog);
      if (index >= 0) openDialogs.splice(index, 1);
      dialog.close();
      if (!openDialogs.length) document.body.style.overflow = originalOverflow;
      const top = openDialogs.at(-1);
      const target =
        previous?.isConnected && (!top || top.contains(previous))
          ? previous
          : (top?.querySelector<HTMLElement>("button, [href], input") ??
            document.querySelector<HTMLElement>(".site-header .logo"));
      target?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "modal-wide" : ""} ${className}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const rect = ref.current.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          aria-label="Закрыть диалог"
          onClick={onClose}
        >
          <X size={22} />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (q: string) => void;
  placeholder: string;
}) {
  return (
    <div className="search-field">
      <Search size={18} aria-hidden="true" />
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          className="icon-button"
          aria-label="Очистить поиск"
          onClick={() => onChange("")}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
export function VehicleTag({ vehicle }: { vehicle: Vehicle }) {
  return (
    <span className="vehicle-tag">
      <CarFront size={20} aria-hidden="true" />
      {vehicleLabel(vehicle)}
    </span>
  );
}
