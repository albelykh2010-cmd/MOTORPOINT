import { useId, useState } from "react";
import { CarFront, Plus, CalendarDays, Trash2, Wrench } from "lucide-react";
import {
  cancelBooking,
  emptyVehicle,
  estimate,
  money,
  projectNow,
  validVehicle,
  vehicleLabel,
} from "../domain.mjs";
import type { Booking, Store, Vehicle } from "../types";
import { Modal, VehicleFields } from "./UI";
import { dateLabel } from "./Booking";

const tabs = ["Автомобили", "Записи", "История"];

export default function Garage({
  store,
  update,
  onClose,
  onChoose,
  onReschedule,
}: {
  store: Store;
  update: (s: Store) => void;
  onClose: () => void;
  onChoose: (
    v: Vehicle,
    target: "booking" | "calculator",
    ids?: string[],
  ) => void;
  onReschedule: (b: Booking) => void;
}) {
  const [tab, setTab] = useState("Автомобили");
  const [adding, setAdding] = useState(false);
  const [vehicle, setVehicle] = useState<Vehicle>({ ...emptyVehicle });
  const [confirmation, setConfirmation] = useState<Booking | "clear" | null>(
    null,
  );
  const [error, setError] = useState("");
  const tabsId = useId();
  const sample = {
    make: "Toyota",
    model: "Camry",
    year: "2020",
    custom: false,
  };
  function commit(next: Store) {
    try {
      update(next);
      setError("");
      return true;
    } catch {
      setError(
        "Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.",
      );
      return false;
    }
  }
  const upcoming = store.bookings.filter(
    (b) =>
      b.status !== "cancelled" &&
      `${b.date} ${b.time}` > `${projectNow().date} ${projectNow().time}`,
  );
  const past = store.bookings.filter(
    (b) =>
      b.status === "cancelled" ||
      `${b.date} ${b.time}` <= `${projectNow().date} ${projectNow().time}`,
  );
  return (
    <Modal title="Мой гараж" onClose={onClose} wide>
      <p className="muted">
        Ваши автомобили и история обслуживания. Данные хранятся на этом
        устройстве.
      </p>
      <div className="garage-tabs" role="tablist" aria-label="Разделы гаража">
        {tabs.map((t, index) => (
          <button
            key={t}
            id={`${tabsId}-tab-${index}`}
            role="tab"
            aria-selected={tab === t}
            aria-controls={`${tabsId}-panel`}
            tabIndex={tab === t ? 0 : -1}
            className={tab === t ? "selected" : ""}
            onKeyDown={(event) => {
              const direction =
                event.key === "ArrowRight"
                  ? 1
                  : event.key === "ArrowLeft"
                    ? -1
                    : 0;
              if (!direction && event.key !== "Home" && event.key !== "End")
                return;
              event.preventDefault();
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? 2
                    : (index + direction + tabs.length) % tabs.length;
              setTab(tabs[next]);
              setConfirmation(null);
              document.getElementById(`${tabsId}-tab-${next}`)?.focus();
            }}
            onClick={() => {
              setTab(t);
              setConfirmation(null);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${tabsId}-panel`}
        aria-labelledby={`${tabsId}-tab-${tabs.indexOf(tab)}`}
      >
        {tab === "Автомобили" && (
          <>
            <p className="fine">
              Toyota Camry, 2020 г. — тестовый автомобиль. Добавленные
              автомобили также используются только в демонстрации.
            </p>
            <div className="garage-cars">
              {[sample, ...store.cars].map((v, i) => (
                <article className="garage-car" key={`${vehicleLabel(v)}-${i}`}>
                  <CarFront size={40} strokeWidth={1.25} aria-hidden="true" />
                  <div>
                    <h3>
                      {v.custom ? "Другая модель" : `${v.make} ${v.model}`}
                    </h3>
                    <p className="muted">
                      {v.year ? `${v.year} г.` : "Индивидуальный запрос"}
                    </p>
                  </div>
                  <div className="button-row">
                    <button
                      className="text-button"
                      onClick={() => onChoose(v, "calculator")}
                    >
                      Рассчитать обслуживание
                    </button>
                    <button
                      className="text-button accent"
                      onClick={() => onChoose(v, "booking")}
                    >
                      Записаться
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {adding ? (
              <div className="add-car">
                <h3>Добавить автомобиль</h3>
                <VehicleFields vehicle={vehicle} onChange={setVehicle} />
                <div className="button-row">
                  <button
                    className="button primary"
                    disabled={!validVehicle(vehicle)}
                    onClick={() => {
                      if (
                        commit({ ...store, cars: [...store.cars, vehicle] })
                      ) {
                        setAdding(false);
                        setVehicle({ ...emptyVehicle });
                      }
                    }}
                  >
                    Сохранить
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setAdding(false)}
                  >
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              <button
                className="button secondary"
                onClick={() => setAdding(true)}
              >
                <Plus size={18} aria-hidden="true" />
                Добавить автомобиль
              </button>
            )}
          </>
        )}
        {tab === "Записи" && (
          <>
            <h3>Предстоящие визиты</h3>
            {upcoming.length ? (
              upcoming.map((b) => (
                <article className="garage-visit" key={b.id}>
                  <div>
                    <CalendarDays size={22} aria-hidden="true" />
                    <div>
                      <h3>
                        {dateLabel(b.date)} в {b.time}
                      </h3>
                      <p>{vehicleLabel(b.vehicle)}</p>
                    </div>
                  </div>
                  <span className="local-status">Сохранено на устройстве</span>
                  <p className="muted">
                    {estimate(b.vehicle, b.serviceIds)
                      .entries.map((s) => s.name)
                      .join(", ")}
                  </p>
                  <p>
                    Предварительно:{" "}
                    {b.total ? `от ${money(b.total)}` : "по запросу"}
                  </p>
                  <div className="button-row">
                    <button
                      className="text-button accent"
                      onClick={() => onReschedule(b)}
                    >
                      Перенести
                    </button>
                    <button
                      className="text-button"
                      onClick={() => setConfirmation(b)}
                    >
                      Отменить
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <CalendarDays size={32} aria-hidden="true" />
                <p>Вы ещё не записаны на обслуживание</p>
                <button
                  className="button primary"
                  onClick={() => onChoose(sample, "booking")}
                >
                  Создать запись
                </button>
              </div>
            )}
          </>
        )}
        {tab === "История" && (
          <>
            <h3>Завершённые работы</h3>
            <article className="garage-visit">
              <div>
                <Wrench size={23} aria-hidden="true" />
                <h3>Плановое ТО · Toyota Camry</h3>
              </div>
              <p>Замена моторного масла и фильтров</p>
              <p>Стоимость: {money(estimate(sample, ["maintenance"]).total)}</p>
              <p className="fine">
                Иллюстративная история · статус: завершено. Гарантийные условия
                уточняются для конкретных работ.
              </p>
              <button
                className="text-button accent"
                onClick={() => onChoose(sample, "booking", ["maintenance"])}
              >
                Повторить обслуживание
              </button>
            </article>
            {past.map((b) => (
              <article className="garage-visit" key={b.id}>
                <h3>
                  {dateLabel(b.date)} · {vehicleLabel(b.vehicle)}
                </h3>
                <p className="muted">
                  {b.status === "cancelled"
                    ? "Запись отменена"
                    : "Дата локальной записи прошла; выполнение работ не подтверждено"}
                </p>
                <button
                  className="text-button"
                  onClick={() => onChoose(b.vehicle, "booking", b.serviceIds)}
                >
                  Повторить обслуживание
                </button>
              </article>
            ))}
          </>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {confirmation && (
        <div className="confirm-panel" role="alert">
          <h3>
            {confirmation === "clear"
              ? "Все локальные записи будут удалены. Продолжить?"
              : `Отменить запись на ${dateLabel(confirmation.date)} в ${confirmation.time}?`}
          </h3>
          <div className="button-row">
            <button
              className="button primary"
              onClick={() => {
                const next =
                  confirmation === "clear"
                    ? { cars: [], bookings: [] }
                    : {
                        ...store,
                        bookings: cancelBooking(
                          store.bookings,
                          confirmation.id,
                        ),
                      };
                if (commit(next)) setConfirmation(null);
              }}
            >
              {confirmation === "clear" ? "Сбросить" : "Отменить запись"}
            </button>
            <button
              className="button secondary"
              onClick={() => setConfirmation(null)}
            >
              {confirmation === "clear" ? "Отмена" : "Оставить запись"}
            </button>
          </div>
        </div>
      )}
      <button
        className="text-button garage-clear muted"
        onClick={() => setConfirmation("clear")}
      >
        <Trash2 size={15} aria-hidden="true" />
        Очистить историю на устройстве
      </button>
    </Modal>
  );
}
