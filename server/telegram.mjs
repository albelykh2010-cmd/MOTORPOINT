import { timingSafeEqual, createHash } from "node:crypto";
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
  );
export function configured() {
  return Boolean(
    process.env.TELEGRAM_BOT_TOKEN &&
    /^\d+$/.test(process.env.TELEGRAM_ADMIN_ID || ""),
  );
}
export async function telegram(method, body) {
  const response = await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    },
  );
  const data = await response.json();
  if (!response.ok || !data.ok) {
    const error = new Error("Telegram delivery failed");
    error.code = Number(data.error_code || response.status);
    throw error;
  }
  return data.result;
}
export function validSecret(value) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  return Boolean(
    secret &&
    typeof value === "string" &&
    timingSafeEqual(
      createHash("sha256").update(value).digest(),
      createHash("sha256").update(secret).digest(),
    ),
  );
}
export const states = {
  new: "Новая",
  work: "В работе",
  done: "Готово",
  cancel: "Отменено",
};
export function statusButtons(contactButtons = []) {
  return {
    inline_keyboard: [
      ...contactButtons,
      [
        { text: "🛠 В работу", callback_data: "status:work" },
        { text: "✅ Готово", callback_data: "status:done" },
      ],
      [
        { text: "↩ Новая", callback_data: "status:new" },
        { text: "✕ Отменено", callback_data: "status:cancel" },
      ],
    ],
  };
}
export const siteUrl = () =>
  process.env.SITE_URL || "https://motorpoint.vercel.app";
export function allowedOrigin(origin) {
  if (!origin) return true;
  const allowed = new Set([new URL(siteUrl()).origin]);
  for (const host of [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]) {
    if (host) allowed.add(`https://${host}`);
  }
  for (const extra of (process.env.ALLOWED_ORIGINS || "").split(",")) {
    if (extra.trim()) allowed.add(extra.trim());
  }
  return allowed.has(origin);
}
export const adminMenu = () => ({
  inline_keyboard: [
    [{ text: "🌐 Открыть сайт", url: siteUrl() }],
    [
      { text: "📥 Как найти заявки", callback_data: "menu:requests" },
      { text: "❓ Помощь", callback_data: "menu:help" },
    ],
    [{ text: "🟢 Проверить связь", callback_data: "menu:health" }],
  ],
});

export function readBody(req) {
  if (Number(req.headers["content-length"] || 0) > 16000)
    throw new Error("Слишком большой запрос");
  const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    JSON.stringify(body).length > 16000
  )
    throw new Error("Некорректный запрос");
  return body;
}
