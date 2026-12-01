import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ArrowLeft,
} from "lucide-react";
import { MultiStepProgress, MultiStepPanel } from "./ui/multi-step-form";
import { motion, useReducedMotion } from "motion/react";
import type { Booking, Vehicle } from "../types";
import {
  projectNow,
  slotAvailable,
  times,
  validVehicle,
  validateContacts,
  vehicleLabel,
} from "../domain.mjs";
import { EstimateSummary, ServicePicker } from "./Services";
import { SectionTitle, VehicleFields } from "./UI";
import { sendRequest, useDeliveryEnabled } from "../lib/requests";

export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00+03:00`));
export function Calendar({
  date,
  time,
  onDate,
  onTime,
  bookings,
  editingId,
}: {
  date: string;
  time: string;
  onDate: (s: string) => void;
  onTime: (s: string) => void;
  bookings: Booking[];
  editingId?: string;
}) {
  const today = projectNow().date;
  const [month, setMonth] = useState(() => {
    if (date) return date.slice(0, 7);
    const [year, currentMonth, day] = today.split("-").map(Number);
    const last = new Date(Date.UTC(year, currentMonth, 0)).getUTCDate();
    const available = Array.from(
      { length: last - day + 1 },
      (_, i) => `${today.slice(0, 7)}-${String(day + i).padStart(2, "0")}`,
    ).some((value) =>
      times.some((t) => slotAvailable(value, t, bookings, editingId)),
    );
    return available
      ? today.slice(0, 7)
      : new Date(Date.UTC(year, currentMonth, 1)).toISOString().slice(0, 7);
  });
  const [year, monthNumber] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, monthNumber - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const endMonth = `${projectNow().year + 1}-12`;
  function move(n: number) {
    const next = new Date(Date.UTC(year, monthNumber - 1 + n, 1));
    setMonth(next.toISOString().slice(0, 7));
  }
  return (
    <div className="calendar-layout">
      <div className="calendar">
        <div className="calendar-heading">
          <h3>
            {new Intl.DateTimeFormat("ru-RU", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(first)}
          </h3>
          <div>
            <button
              className="icon-button"
              aria-label="Предыдущий месяц"
              disabled={month <= today.slice(0, 7)}
              onClick={() => move(-1)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              className="icon-button"
              aria-label="Следующий месяц"
              disabled={month >= endMonth}
              onClick={() => move(1)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
        <div className="calendar-grid">
          {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => (
            <span className="weekday" key={d}>
              {d}
            </span>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={`empty-${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const value = `${month}-${String(i + 1).padStart(2, "0")}`;
            const unavailable = !times.some((t) =>
              slotAvailable(value, t, bookings, editingId),
            );
            return (
              <button
                key={value}
                className={`day ${date === value ? "selected" : ""} ${value === today ? "today" : ""}`}
                aria-pressed={date === value}
                aria-current={value === today ? "date" : undefined}
                aria-label={dateLabel(value)}
                disabled={unavailable}
                onClick={() => {
                  onDate(value);
                  onTime("");
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <p className="calendar-legend">
          <span>Сегодня — контур</span>
          <span>Выбрано — янтарный фон</span>
        </p>
      </div>
      <div className="time-picker">
        <h3>Свободное время</h3>
        {date ? (
          <>
            <p className="fine">{dateLabel(date)} · московское время</p>
            <div className="time-grid">
              {times.map((t) => (
                <button
                  className={`time-slot ${time === t ? "selected" : ""}`}
                  key={t}
                  aria-pressed={time === t}
                  disabled={!slotAvailable(date, t, bookings, editingId)}
                  onClick={() => onTime(t)}
                >
                  {t}
                </button>
              ))}
            </div>
            {!times.some((t) =>
              slotAvailable(date, t, bookings, editingId),
            ) && <p>Нет доступных интервалов. Выберите другую дату</p>}
          </>
        ) : (
          <p className="muted">Выберите день в календаре</p>
        )}
      </div>
      <p className="fine calendar-note">
        Пример расписания: ежедневно, 09:00–20:00. Интервалы условные и не
        подтверждают доступность действующего сервиса.
      </p>
    </div>
  );
}

export default function BookingSection({
  vehicle,
  setVehicle,
  ids,
  setIds,
  bookings,
  editingId,
  date,
  setDate,
  time,
  setTime,
  onSave,
  openGarage,
  onNew,
  onHome,
}: {
  vehicle: Vehicle;
  setVehicle: (v: Vehicle) => void;
  ids: string[];
  setIds: (s: string[]) => void;
  bookings: Booking[];
  editingId?: string;
  date: string;
  setDate: (s: string) => void;
  time: string;
  setTime: (s: string) => void;
  onSave: () => void;
  openGarage: () => void;
  onNew: () => void;
  onHome: () => void;
}) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const [editingChoice, setEditingChoice] = useState(
    () => !validVehicle(vehicle) || ids.length === 0,
  );
  const choiceReady = validVehicle(vehicle) && ids.length > 0 && !editingChoice;
  const [category, setCategory] = useState("Все услуги");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [telegramContact, setTelegramContact] = useState("");
  const [website, setWebsite] = useState("");
  const deliveryEnabled = useDeliveryEnabled();
  const requestId = useRef(crypto.randomUUID());
  const [consent, setConsent] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState("");
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
      errorRef.current?.scrollIntoView({
        block: "center",
        behavior: "instant",
      });
    }
  }, [error]);
  const guard = useRef(false);
  const formRef = useRef<HTMLDivElement>(null);
  function navigate(next: number) {
    setError("");
    if (next > 0 && !validVehicle(vehicle)) {
      setError("Укажите автомобиль или запросите индивидуальный расчёт");
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLInputElement>('[role="combobox"]:not(:disabled)')
          ?.focus(),
      );
      return;
    }
    if (next > 0 && !ids.length) {
      setError("Выберите хотя бы одну услугу");
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLInputElement>('input[type="checkbox"]')
          ?.focus(),
      );
      return;
    }
    if (next > 1 && !slotAvailable(date, time, bookings, editingId)) {
      setError(
        date && time
          ? "Этот интервал недоступен. Выберите другой"
          : "Выберите дату и время",
      );
      return;
    }
    setDirection(next >= step ? 1 : -1);
    setStep(next);
    if (next > 0) setEditingChoice(false);
    requestAnimationFrame(() => {
      formRef.current?.focus({ preventScroll: true });
      formRef.current
        ?.closest("dialog")
        ?.scrollTo({ top: 0, behavior: "instant" });
    });
  }
  function refreshError(
    field: string,
    values: { name?: string; phone?: string; consent?: boolean },
  ) {
    if (!errors[field]) return;
    const next = validateContacts({ name, phone, consent, ...values });
    setErrors((current) => {
      const copy = { ...current };
      if (!next[field]) delete copy[field];
      return copy;
    });
  }
  async function save() {
    if (guard.current) return;
    const validation = validateContacts({ name, phone, consent });
    setErrors(validation);
    if (Object.keys(validation).length) {
      setError("");
      requestAnimationFrame(() =>
        document.getElementById("booking-errors")?.focus(),
      );
      return;
    }
    if (!slotAvailable(date, time, bookings, editingId)) {
      setError("Этот интервал недоступен. Выберите другой");
      setStep(1);
      return;
    }
    if (
      deliveryEnabled &&
      telegramContact &&
      !/^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(telegramContact.trim())
    ) {
      setError("Укажите Telegram в формате @username или оставьте поле пустым");
      return;
    }
    guard.current = true;
    setSaving(true);
    try {
      if (deliveryEnabled) {
        const result = await sendRequest({
          kind: "booking",
          requestId: requestId.current,
          name,
          phone,
          telegram: telegramContact,
          comment,
          consent,
          website,
          vehicle,
          serviceIds: ids,
          date,
          time,
          editingId,
        });
        setReceipt(result.id);
      }
      onSave();
      setName("");
      setPhone("");
      setComment("");
      setTelegramContact("");
      requestId.current = crypto.randomUUID();
      setConsent(false);
      setSaved(true);
      setError("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Не удалось сохранить запись. Попробуйте ещё раз",
      );
    } finally {
      setSaving(false);
      guard.current = false;
    }
  }
  return (
    <section id="booking" className="section booking-section">
      <div className="container">
        <SectionTitle
          title={
            editingId
              ? "Перенесите запись на удобное время"
              : "Запишитесь на обслуживание"
          }
          text="Выберите автомобиль и работы — покажем предварительную стоимость. Затем сможете выбрать время визита."
        />
        <div className="booking-shell" ref={formRef} tabIndex={-1}>
          {saved ? (
            <motion.div
              className="booking-success"
              role="status"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CircleCheck size={48} aria-hidden="true" />
              <h3>
                {deliveryEnabled ? "Заявка отправлена" : "Запись сохранена"}
              </h3>
              <p>
                Вы выбрали {dateLabel(date)} в {time}.
              </p>
              <p className="muted">
                {deliveryEnabled
                  ? "Администратор получил заявку и свяжется с вами для подтверждения времени. Копия выбора сохранена на этом устройстве."
                  : "Запись сохранена на этом устройстве; заявка в сервис не отправлена."}
              </p>
              {receipt && (
                <p className="fine">Номер заявки: {receipt.slice(0, 8)}</p>
              )}
              <div className="button-row">
                <button className="button primary" onClick={openGarage}>
                  Открыть мой гараж
                </button>
                <button
                  className="button secondary"
                  onClick={() => {
                    onNew();
                    setSaved(false);
                    setStep(0);
                  }}
                >
                  Создать ещё запись
                </button>
                <button type="button" className="text-button" onClick={onHome}>
                  Вернуться на главную
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              <MultiStepProgress
                step={step}
                labels={["Автомобиль и работы", "Дата и время", "Контакты"]}
                onStep={navigate}
              />
              <MultiStepPanel step={step} direction={direction}>
                {step === 0 &&
                  (choiceReady ? (
                    <div className="booking-selection">
                      <div className="block-heading">
                        <h3>Ваш автомобиль и работы</h3>
                        <button
                          className="text-button"
                          onClick={() => setEditingChoice(true)}
                        >
                          Изменить выбор
                        </button>
                      </div>
                      <EstimateSummary vehicle={vehicle} ids={ids} compact />
                    </div>
                  ) : (
                    <div>
                      <h3>Ваш автомобиль</h3>
                      <VehicleFields vehicle={vehicle} onChange={setVehicle} />
                      <h3 className="picker-heading">Что нужно сделать?</h3>
                      <ServicePicker
                        ids={ids}
                        onChange={setIds}
                        category={category}
                        setCategory={setCategory}
                      />
                      {validVehicle(vehicle) && ids.length > 0 && (
                        <EstimateSummary vehicle={vehicle} ids={ids} compact />
                      )}
                    </div>
                  ))}
                {step === 1 && (
                  <div>
                    <h3 className="calendar-title">Выберите день</h3>
                    <Calendar
                      date={date}
                      time={time}
                      onDate={setDate}
                      onTime={setTime}
                      bookings={bookings}
                      editingId={editingId}
                    />
                  </div>
                )}
                {step === 2 && (
                  <div className="contact-layout">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        save();
                      }}
                      noValidate
                    >
                      {Object.keys(errors).length > 0 && (
                        <div
                          id="booking-errors"
                          className="error-summary"
                          tabIndex={-1}
                          role="alert"
                        >
                          <h3>Исправьте данные</h3>
                          <ul>
                            {Object.entries(errors).map(([field, message]) => (
                              <li key={field}>
                                <a
                                  href={
                                    field === "consent"
                                      ? "#booking-consent"
                                      : "#booking-" + field
                                  }
                                  onClick={(e) => {
                                    e.preventDefault();
                                    document
                                      .getElementById(
                                        field === "consent"
                                          ? "booking-consent"
                                          : "booking-" + field,
                                      )
                                      ?.focus();
                                  }}
                                >
                                  {message}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      <p className="fine">
                        Имя и телефон обязательны. Комментарий можно пропустить.
                      </p>
                      <div className="contact-intro">
                        <CalendarDays size={22} aria-hidden="true" />
                        <div>
                          <b>
                            {date ? dateLabel(date) : ""}, {time}
                          </b>
                          <p>{vehicleLabel(vehicle)}</p>
                        </div>
                      </div>
                      <div className="contact-fields">
                        <div className="field">
                          <label htmlFor="booking-name">Имя</label>
                          <input
                            id="booking-name"
                            autoComplete="given-name"
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              refreshError("name", { name: e.target.value });
                            }}
                            required
                            aria-invalid={!!errors.name}
                            aria-describedby={
                              errors.name ? "name-error" : undefined
                            }
                            placeholder="Как к вам обращаться"
                            maxLength={80}
                          />
                          {errors.name && (
                            <small id="name-error" className="field-error">
                              {errors.name}
                            </small>
                          )}
                        </div>
                        <div className="field">
                          <label htmlFor="booking-phone">Телефон</label>
                          <input
                            id="booking-phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              refreshError("phone", { phone: e.target.value });
                            }}
                            required
                            aria-invalid={!!errors.phone}
                            aria-describedby={
                              errors.phone ? "phone-error" : undefined
                            }
                            placeholder="+7 (___) ___-__-__"
                            maxLength={24}
                          />
                          {errors.phone && (
                            <small id="phone-error" className="field-error">
                              {errors.phone}
                            </small>
                          )}
                        </div>
                      </div>
                      {deliveryEnabled && (
                        <label className="field" htmlFor="booking-telegram">
                          Telegram (необязательно)
                          <input
                            id="booking-telegram"
                            value={telegramContact}
                            onChange={(e) => setTelegramContact(e.target.value)}
                            placeholder="@username"
                            maxLength={33}
                            autoComplete="off"
                          />
                          <small className="fine">
                            Чтобы администратор мог написать вам в Telegram.
                          </small>
                        </label>
                      )}
                      <label className="sr-only" aria-hidden="true">
                        Website
                        <input
                          tabIndex={-1}
                          autoComplete="off"
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                        />
                      </label>
                      <label className="field" htmlFor="booking-comment">
                        Комментарий (необязательно)
                        <textarea
                          id="booking-comment"
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Например, когда появился посторонний звук"
                          maxLength={1000}
                          rows={3}
                        />
                      </label>
                      <label className="check-line">
                        <input
                          type="checkbox"
                          checked={consent}
                          id="booking-consent"
                          onChange={(e) => {
                            setConsent(e.target.checked);
                            refreshError("consent", {
                              consent: e.target.checked,
                            });
                          }}
                          aria-describedby="local-save-info"
                        />
                        {deliveryEnabled
                          ? "Согласен на передачу моих контактных данных администратору через Telegram для обработки заявки"
                          : "Я понимаю, что запись сохранится только на этом устройстве"}
                      </label>
                      {errors.consent && (
                        <p className="field-error">{errors.consent}</p>
                      )}
                      <p className="fine" id="local-save-info">
                        {deliveryEnabled
                          ? "Имя, телефон, Telegram и комментарий будут переданы администратору сервиса. В браузере эти контакты не сохраняются. Время визита подтверждается отдельно."
                          : "Имя, телефон и комментарий используются только для проверки формы и не сохраняются. Сервис не получит заявку. Для реальной записи потребуется подключение системы обслуживания."}
                      </p>
                      <button type="submit" className="sr-only" tabIndex={-1}>
                        Сохранить запись
                      </button>
                    </form>
                    <EstimateSummary vehicle={vehicle} ids={ids} compact />
                  </div>
                )}
                {error && (
                  <p
                    className="form-error"
                    role="alert"
                    ref={errorRef}
                    tabIndex={-1}
                  >
                    {error}
                  </p>
                )}
                <div className="booking-actions">
                  {step > 0 ? (
                    <button
                      className="text-button"
                      onClick={() => navigate(step - 1)}
                    >
                      <ArrowLeft size={17} aria-hidden="true" />
                      Назад
                    </button>
                  ) : (
                    <p className="fine">
                      Без звонка и обязательной регистрации
                    </p>
                  )}
                  <button
                    className="button primary"
                    disabled={
                      saving ||
                      (step === 0 && (!validVehicle(vehicle) || !ids.length)) ||
                      (step === 1 &&
                        !slotAvailable(date, time, bookings, editingId))
                    }
                    aria-describedby={
                      step < 2 ? "booking-next-hint" : undefined
                    }
                    onClick={() => (step < 2 ? navigate(step + 1) : save())}
                  >
                    {saving
                      ? "Отправка…"
                      : step === 0
                        ? "Далее: дата и время"
                        : step === 1
                          ? "Далее: контакты"
                          : deliveryEnabled
                            ? editingId
                              ? "Отправить изменения"
                              : "Отправить заявку"
                            : editingId
                              ? "Сохранить изменения"
                              : "Сохранить запись"}
                  </button>
                </div>
                {step < 2 && (
                  <p id="booking-next-hint" className="fine booking-next-hint">
                    {step === 0
                      ? !validVehicle(vehicle)
                        ? "Выберите автомобиль, чтобы продолжить."
                        : !ids.length
                          ? "Добавьте хотя бы одну работу."
                          : "Автомобиль и работы перенесены в запись."
                      : !date
                        ? "Выберите день в календаре."
                        : !time
                          ? "Выберите свободное время."
                          : "Время выбрано. Перейдите к контактам."}
                  </p>
                )}
              </MultiStepPanel>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
