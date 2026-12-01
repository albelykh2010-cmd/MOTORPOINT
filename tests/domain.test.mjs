import test from "node:test";
import assert from "node:assert/strict";
import {
  estimate,
  filterServices,
  validVehicle,
  changeMake,
  changeModel,
  slotAvailable,
  saveBooking,
  cancelBooking,
  validateContacts,
  projectNow,
  readStore,
  writeStore,
  storageKey,
} from "../src/domain.mjs";

const car = { make: "Toyota", model: "Camry", year: "2020", custom: false };
const now = new Date("2026-11-28T08:15:00+03:00");
const input = {
  vehicle: car,
  serviceIds: ["oil"],
  date: "2026-11-29",
  time: "09:00",
};
test("расчёт одной и нескольких уникальных услуг", () => {
  assert.equal(estimate(car, ["oil"]).total, 1200);
  assert.equal(estimate(car, ["oil", "oil", "filter-air"]).total, 1700);
  assert.equal(estimate(car, ["oil", "filter-air"]).duration, 60);
});
test("неизвестная цена не становится нулевой услугой", () => {
  const value = estimate(car, ["oil", "engine-repair"]);
  assert.equal(value.total, 1200);
  assert.equal(value.quote.length, 1);
  assert.equal(value.quote[0].id, "engine-repair");
  assert.equal(estimate({ ...car, custom: true }, ["oil"]).quote.length, 1);
});
test("пакет ТО исключает стоимость включённых позиций", () => {
  const result = estimate(car, [
    "maintenance",
    "oil",
    "filter-air",
    "filter-oil",
    "filter-cabin",
  ]);
  assert.equal(result.total, 3500);
  assert.equal(result.entries.length, 1);
  assert.equal(result.included.length, 4);
});
test("неизвестная модель и год не дают точную цену", () => {
  assert.equal(validVehicle({ ...car, model: "Tiguan" }), false);
  assert.equal(validVehicle({ ...car, year: "1950" }), false);
  assert.equal(validVehicle(car), true);
  assert.equal(estimate({ ...car, year: "1950" }, ["oil"]).total, 0);
  assert.equal(estimate({ ...car, year: "1950" }, ["oil"]).quote.length, 1);
  assert.equal(changeMake(car, "BMW").model, "");
  assert.equal(changeMake(car, "BMW").year, "");
  assert.equal(changeModel(car, "Corolla").year, "");
});
test("фильтр ищет по кириллице без учёта регистра и учитывает категорию", () => {
  assert.equal(filterServices("МАСЛА", "ТО").length, 1);
  assert.equal(filterServices("несуществующая услуга").length, 0);
  assert.ok(
    filterServices("", "Тормозная система").every(
      (s) => s.category === "Тормозная система",
    ),
  );
});
test("расписание использует московское время и исключает прошлые и условно занятые интервалы", () => {
  assert.deepEqual(projectNow(new Date("2026-11-27T22:00:00Z")), {
    date: "2026-11-28",
    time: "01:00",
    year: 2026,
  });
  assert.equal(slotAvailable("2026-11-27", "09:00", [], undefined, now), false);
  assert.equal(
    slotAvailable(
      "2026-11-28",
      "09:00",
      [],
      undefined,
      new Date("2026-11-28T10:00:00+03:00"),
    ),
    false,
  );
  assert.equal(slotAvailable("2026-11-29", "09:00", [], undefined, now), true);
  assert.equal(slotAvailable("2026-11-29", "12:00", [], undefined, now), false);
  assert.equal(slotAvailable("2026-12-13", "09:00", [], undefined, now), false);
  assert.equal(slotAvailable("2026-11-31", "09:00", [], undefined, now), false);
});
test("создание, перенос, отмена освобождают старые слоты; PII исключены", () => {
  const created = saveBooking(
    [],
    {
      ...input,
      name: "Пользователь",
      phone: "+79990000000",
      comment: "Приватно",
    },
    now,
  );
  assert.equal(created.length, 1);
  assert.equal("phone" in created[0], false);
  assert.equal("name" in created[0], false);
  assert.equal("comment" in created[0], false);
  assert.equal(
    slotAvailable(input.date, input.time, created, undefined, now),
    false,
  );
  assert.throws(() => saveBooking(created, input, now), /недоступен/);
  const changed = saveBooking(
    created,
    { ...input, id: created[0].id, time: "09:30" },
    now,
  );
  assert.equal(changed.length, 1);
  assert.equal(
    slotAvailable(input.date, input.time, changed, undefined, now),
    true,
  );
  assert.equal(
    slotAvailable(input.date, "09:30", changed, created[0].id, now),
    true,
  );
  const cancelled = cancelBooking(changed, created[0].id);
  assert.equal(cancelled[0].status, "cancelled");
  assert.equal(
    slotAvailable(input.date, "09:30", cancelled, undefined, now),
    true,
  );
});
test("валидация формы имени, российского телефона и локального согласия", () => {
  assert.equal(
    Object.keys(validateContacts({ name: "", phone: "123", consent: false }))
      .length,
    3,
  );
  assert.deepEqual(
    validateContacts({
      name: "Иван",
      phone: "+7 (999) 123-45-67",
      consent: true,
    }),
    {},
  );
  assert.deepEqual(
    validateContacts({ name: "Иван", phone: "89991234567", consent: true }),
    {},
  );
});
test("хранилище устойчиво к повреждённым данным и очищает лишние поля", () => {
  const cache = new Map();
  const storage = {
    getItem: (key) => cache.get(key),
    setItem: (key, value) => cache.set(key, value),
  };
  assert.deepEqual(readStore(storage), { cars: [], bookings: [] });
  cache.set(storageKey, "{bad json");
  assert.deepEqual(readStore(storage), { cars: [], bookings: [] });
  const bookings = saveBooking([], input, now);
  writeStore(storage, { cars: [car], bookings });
  assert.equal(readStore(storage).cars.length, 1);
  cache.set(
    storageKey,
    JSON.stringify({
      version: 1,
      cars: [{ ...car, phone: "secret" }],
      bookings: [{ ...bookings[0], name: "secret" }],
    }),
  );
  assert.equal(JSON.stringify(readStore(storage)).includes("secret"), false);
});
