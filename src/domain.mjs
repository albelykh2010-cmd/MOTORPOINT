import content from "./data/content.json" with { type: "json" };

export const { services, categories } = content;
export const models = {
  Toyota: ["Camry", "Corolla", "RAV4"],
  Kia: ["Rio", "K5", "Sportage"],
  Hyundai: ["Solaris", "Creta", "Tucson"],
  Volkswagen: ["Polo", "Tiguan", "Passat"],
  BMW: ["3 Series", "5 Series", "X5"],
  "Mercedes-Benz": ["C-Class", "E-Class", "GLC"],
  LADA: ["Granta", "Vesta", "Niva"],
  Geely: ["Coolray", "Atlas", "Monjaro"],
  Haval: ["Jolion", "F7"],
  Chery: ["Tiggo 4", "Tiggo 7"],
  Renault: ["Logan", "Duster"],
  Škoda: ["Octavia", "Rapid"],
  Nissan: ["Qashqai", "X-Trail"],
  Ford: ["Focus", "Kuga"],
  Audi: ["A4", "Q5"],
  Mazda: ["3", "CX-5"],
  Mitsubishi: ["Outlander", "ASX"],
};
export const makes = Object.keys(models);
export const emptyVehicle = { make: "", model: "", year: "", custom: false };
export function projectNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Moscow",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
    year: Number(parts.year),
  };
}
export function yearsFor(make, model) {
  return models[make]?.includes(model)
    ? Array.from({ length: projectNow().year - 2017 }, (_, i) =>
        String(projectNow().year - i),
      )
    : [];
}
export function validVehicle(v) {
  return (
    !!v &&
    (v.custom === true ||
      !!(
        models[v.make]?.includes(v.model) &&
        yearsFor(v.make, v.model).includes(String(v.year))
      ))
  );
}
export function changeMake(v, make) {
  return { ...v, make, model: "", year: "", custom: false };
}
export function changeModel(v, model) {
  return { ...v, model, year: "", custom: false };
}
export function vehicleLabel(v) {
  return v.custom
    ? "Индивидуальный запрос"
    : [v.make, v.model, v.year].filter(Boolean).join(" ");
}
export const money = (n) => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const adjustedIds = new Set([
  "oil",
  "filter-oil",
  "filter-air",
  "filter-cabin",
  "maintenance",
  "pads",
  "discs",
  "wheels",
  "tires",
  "balance",
]);
export function estimate(vehicle, ids) {
  const selected = services.filter((s) => new Set(ids).has(s.id));
  const included = new Set(selected.flatMap((s) => s.includedServiceIds));
  const entries = selected
    .filter((s) => !included.has(s.id))
    .map((s) => {
      if (!validVehicle(vehicle) || vehicle.custom || s.basePrice === null)
        return { ...s, price: null };
      const group = ["BMW", "Mercedes-Benz", "Audi"].includes(vehicle.make)
        ? 1.35
        : [
              "RAV4",
              "Sportage",
              "Tucson",
              "Tiguan",
              "X5",
              "GLC",
              "Coolray",
              "Atlas",
              "Monjaro",
              "Jolion",
              "F7",
              "Tiggo 4",
              "Tiggo 7",
              "Duster",
              "Qashqai",
              "X-Trail",
              "Kuga",
              "Q5",
              "CX-5",
              "Outlander",
              "ASX",
            ].includes(vehicle.model)
          ? 1.15
          : 1;
      const factor = adjustedIds.has(s.id)
        ? group * (Number(vehicle.year) === 2018 ? 1.1 : 1)
        : 1;
      return { ...s, price: Math.round((s.basePrice * factor) / 100) * 100 };
    });
  return {
    entries,
    total: entries.reduce((n, s) => n + (s.price ?? 0), 0),
    quote: entries.filter((s) => s.price === null),
    included: selected.filter((s) => included.has(s.id)),
    duration: entries.every((s) => s.durationMinutes !== null)
      ? entries.reduce((n, s) => n + (s.durationMinutes ?? 0), 0)
      : null,
  };
}
export function filterServices(query = "", category = "Все услуги") {
  return services.filter(
    (s) =>
      (category === "Все услуги" || s.category === category) &&
      s.name
        .toLocaleLowerCase("ru")
        .includes(query.trim().toLocaleLowerCase("ru")),
  );
}
export const times = Array.from(
  { length: 22 },
  (_, i) =>
    `${String(9 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`,
);
export function slotAvailable(
  date,
  time,
  bookings = [],
  ignoreId,
  now = new Date(),
) {
  const current = projectNow(now);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !times.includes(time) ||
    date < current.date ||
    (date === current.date && time <= current.time)
  )
    return false;
  const parsed = new Date(`${date}T12:00:00+03:00`);
  if (Number.isNaN(parsed.getTime()) || projectNow(parsed).date !== date)
    return false;
  const day = Number(date.slice(-2)),
    slot = times.indexOf(time);
  if (day % 13 === 0 || (day + slot) % 7 === 0) return false;
  return !bookings.some(
    (b) =>
      b.id !== ignoreId &&
      b.status !== "cancelled" &&
      b.date === date &&
      b.time === time,
  );
}
export function validateContacts({ name, phone, consent }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Введите имя";
  const digits = phone.replace(/\D/g, "");
  if (!/^[78]\d{10}$/.test(digits))
    errors.phone = "Введите корректный номер телефона";
  if (!consent) errors.consent = "Подтвердите условия локального сохранения";
  return errors;
}
export function saveBooking(bookings, input, now = new Date()) {
  if (!validVehicle(input.vehicle))
    throw new Error("Укажите автомобиль или запросите индивидуальный расчёт");
  if (
    !input.serviceIds?.length ||
    input.serviceIds.some((id) => !services.some((s) => s.id === id))
  )
    throw new Error("Выберите хотя бы одну услугу");
  if (!slotAvailable(input.date, input.time, bookings, input.id, now))
    throw new Error("Этот интервал недоступен. Выберите другой");
  const record = {
    id: input.id || crypto.randomUUID(),
    vehicle: {
      make: input.vehicle.make,
      model: input.vehicle.model,
      year: input.vehicle.year,
      custom: !!input.vehicle.custom,
    },
    serviceIds: [...new Set(input.serviceIds)],
    date: input.date,
    time: input.time,
    status: "local",
    total: estimate(input.vehicle, input.serviceIds).total,
  };
  return [...bookings.filter((b) => b.id !== record.id), record];
}
export function cancelBooking(bookings, id) {
  return bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b));
}
export const storageKey = "motorpoint:v1";
export function readStore(storage) {
  try {
    const raw = JSON.parse(storage.getItem(storageKey) || "null");
    if (raw?.version !== 1) return { cars: [], bookings: [] };
    const cars = (Array.isArray(raw.cars) ? raw.cars : [])
      .filter(validVehicle)
      .slice(0, 30)
      .map((v) => ({
        make: v.make,
        model: v.model,
        year: String(v.year),
        custom: !!v.custom,
      }));
    const bookings = (Array.isArray(raw.bookings) ? raw.bookings : [])
      .filter(
        (b) =>
          typeof b.id === "string" &&
          validVehicle(b.vehicle) &&
          Array.isArray(b.serviceIds) &&
          b.serviceIds.every((id) => services.some((s) => s.id === id)) &&
          /^\d{4}-\d{2}-\d{2}$/.test(b.date) &&
          times.includes(b.time) &&
          ["local", "cancelled"].includes(b.status),
      )
      .slice(0, 100)
      .map((b) => ({
        id: b.id,
        vehicle: {
          make: b.vehicle.make,
          model: b.vehicle.model,
          year: String(b.vehicle.year),
          custom: !!b.vehicle.custom,
        },
        serviceIds: b.serviceIds,
        date: b.date,
        time: b.time,
        status: b.status,
        total: estimate(b.vehicle, b.serviceIds).total,
      }));
    return { cars, bookings };
  } catch {
    return { cars: [], bookings: [] };
  }
}
export function writeStore(storage, data) {
  storage.setItem(storageKey, JSON.stringify({ version: 1, ...data }));
}
export function track(name) {
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent(`motorpoint:${name}`));
}
