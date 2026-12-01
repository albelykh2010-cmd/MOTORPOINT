import {
  services,
  validVehicle,
  validateContacts,
  slotAvailable,
  estimate,
  money,
  vehicleLabel,
} from "../src/domain.mjs";
import {
  telegram,
  escapeHtml as esc,
  configured,
  readBody,
  statusButtons,
  allowedOrigin,
} from "../server/telegram.mjs";
import { randomUUID } from "node:crypto";

// Best-effort warm-instance limits; not a distributed database or reservation system.
const recent = new Map();
const clients = new Map();
const duration = 10 * 60 * 1000;
function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
export function validateRequest(raw) {
  const name = clean(raw.name, 100),
    phone = clean(raw.phone, 24);
  if (
    Object.keys(
      validateContacts({ name, phone, consent: raw.consent === true }),
    ).length
  )
    throw new Error("Проверьте имя, телефон и согласие");
  const username = clean(raw.telegram, 40).replace(/^@/, "");
  if (username && !/^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(username))
    throw new Error("Укажите Telegram в формате @username");
  const kind = raw.kind;
  if (!["booking", "inquiry"].includes(kind))
    throw new Error("Неизвестный тип заявки");
  const data = {
    kind,
    name,
    phone,
    telegram: username,
    comment: clean(raw.comment, 1000),
  };
  if (kind === "inquiry") {
    if (data.comment.length < 5) throw new Error("Напишите ваш вопрос");
    return data;
  }
  if (!raw.vehicle || !validVehicle(raw.vehicle))
    throw new Error("Укажите автомобиль");
  const ids = [...new Set(Array.isArray(raw.serviceIds) ? raw.serviceIds : [])];
  if (
    !ids.length ||
    ids.length > 39 ||
    ids.some((id) => !services.some((s) => s.id === id))
  )
    throw new Error("Выберите услуги");
  if (
    typeof raw.date !== "string" ||
    typeof raw.time !== "string" ||
    !slotAvailable(raw.date, raw.time, [], raw.editingId)
  )
    throw new Error("Выберите доступное время");
  return {
    ...data,
    vehicle: raw.vehicle,
    serviceIds: ids,
    date: raw.date,
    time: raw.time,
    editing: Boolean(raw.editingId),
  };
}
export function requestCard(data, id) {
  const total =
    data.kind === "booking" ? estimate(data.vehicle, data.serviceIds) : null;
  const text = [
    `<b>MOTORPOINT · ${data.kind === "booking" ? (data.editing ? "Изменение записи" : "Новая запись") : "Вопрос клиента"}</b>`,
    `#заявка ${id}`,
    `Статус: Новая`,
    "",
    `<b>Клиент:</b> ${esc(data.name)}`,
    `<b>Телефон:</b> ${esc(data.phone)}`,
    data.telegram ? `<b>Telegram:</b> @${esc(data.telegram)}` : "",
    ...(total
      ? [
          "",
          `<b>Автомобиль:</b> ${esc(vehicleLabel(data.vehicle))}`,
          `<b>Визит:</b> ${esc(data.date)} · ${esc(data.time)} (МСК)`,
          "<b>Работы:</b>",
          ...services
            .filter((s) => data.serviceIds.includes(s.id))
            .map((s) => `• ${esc(s.name)}`),
          `<b>Предварительно:</b> ${esc(money(total.total))}${total.quote.length ? " + работы по запросу" : ""}`,
          "Запчасти отдельно. Время требует подтверждения администратором.",
        ]
      : []),
    "",
    `<b>${data.kind === "inquiry" ? "Вопрос" : "Комментарий"}:</b> ${esc(data.comment || "Не указан")}`,
  ]
    .filter(Boolean)
    .join("\n");
  const contact = [
    [{ text: "📋 Номер клиента", copy_text: { text: data.phone } }],
  ];
  if (data.telegram)
    contact.unshift([
      { text: "✉ Написать клиенту", url: `https://t.me/${data.telegram}` },
    ]);
  return { text, reply_markup: statusButtons(contact) };
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET")
    return res.status(200).json({ enabled: configured() });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).end();
  }
  if (!configured())
    return res
      .status(503)
      .json({ error: "Приём заявок временно недоступен. Попробуйте позже." });
  const origin = req.headers.origin;
  if (!allowedOrigin(origin))
    return res.status(403).json({ error: "Недопустимый источник запроса" });
  let raw, data;
  try {
    raw = readBody(req);
    if (raw.website)
      return res.status(400).json({ error: "Не удалось отправить форму" });
    if (!/^[\da-f-]{36}$/i.test(raw.requestId || ""))
      throw new Error("Некорректный номер запроса");
    data = validateRequest(raw);
  } catch (e) {
    return res.status(400).json({
      error: e instanceof SyntaxError ? "Некорректный запрос" : e.message,
    });
  }
  const now = Date.now();
  for (const [key, value] of recent)
    if (now - value.created > duration) recent.delete(key);
  for (const [key, value] of clients)
    if (now - value.created > duration) clients.delete(key);
  const client = String(
    req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown",
  ).split(",")[0];
  const key = `${client}:${clean(raw.requestId, 80)}`;
  const existing = recent.get(key);
  if (existing) {
    const result = await existing.promise;
    return res
      .status(result ? 200 : 502)
      .json(
        result || { error: "Не удалось доставить заявку. Повторите отправку." },
      );
  }
  const limit = clients.get(client) || { created: now, count: 0 };
  if (limit.count >= 5 || clients.size > 10000) {
    res.setHeader("Retry-After", "600");
    return res
      .status(429)
      .json({ error: "Слишком много заявок. Попробуйте через 10 минут." });
  }
  limit.count++;
  clients.set(client, limit);
  const id = randomUUID();
  const promise = (async () => {
    try {
      const message = await telegram("sendMessage", {
        chat_id: process.env.TELEGRAM_ADMIN_ID,
        parse_mode: "HTML",
        ...requestCard(data, id),
      });
      console.info("request_delivery", {
        id,
        status: "delivered",
        messageId: message.message_id,
        kind: data.kind,
      });
      return { ok: true, id };
    } catch (error) {
      console.error("request_delivery", {
        id,
        status: "failed",
        code: Number(error.code || 0),
        kind: data.kind,
      });
      recent.delete(key);
      return null;
    }
  })();
  recent.set(key, { created: now, promise });
  const result = await promise;
  return res
    .status(result ? 200 : 502)
    .json(
      result || { error: "Не удалось доставить заявку. Повторите отправку." },
    );
}
