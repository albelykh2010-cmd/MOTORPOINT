import { test } from "node:test";
import assert from "node:assert/strict";
import requests, { validateRequest, requestCard } from "../api/requests.mjs";
import webhook from "../api/telegram.mjs";
import { randomUUID } from "node:crypto";
import { allowedOrigin } from "../server/telegram.mjs";
test("источник: основной адрес и явно разрешённый alias, чужой адрес запрещён", () => {
  process.env.ALLOWED_ORIGINS = "https://motorpoint-fdg-580f.vercel.app";
  assert.equal(allowedOrigin("https://motorpoint.vercel.app"), true);
  assert.equal(allowedOrigin("https://motorpoint-fdg-580f.vercel.app"), true);
  assert.equal(allowedOrigin("https://evil.example"), false);
  delete process.env.ALLOWED_ORIGINS;
});
const payload = () => ({
  kind: "inquiry",
  name: "Тестовый клиент",
  phone: "+79991234567",
  comment: "<script>Проверка</script>",
  telegram: "@example_user",
  consent: true,
  requestId: randomUUID(),
});
const response = () => ({
  code: 200,
  body: null,
  setHeader() {},
  status(code) {
    this.code = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  end() {
    return this;
  },
});
test("валидация контактов и экранирование карточки", () => {
  assert.throws(() => validateRequest({ ...payload(), consent: false }));
  assert.throws(() =>
    validateRequest({ ...payload(), telegram: "https://evil.example" }),
  );
  const card = requestCard(validateRequest(payload()), "test");
  assert.ok(card.text.includes("&lt;script&gt;"));
  assert.equal(
    card.reply_markup.inline_keyboard[0][0].url,
    "https://t.me/example_user",
  );
});
test("отправка, повтор запроса, отказ Telegram и закрытый webhook", async () => {
  const original = globalThis.fetch;
  process.env.TELEGRAM_BOT_TOKEN = "test-only";
  process.env.TELEGRAM_ADMIN_ID = "123456";
  process.env.TELEGRAM_WEBHOOK_SECRET = "unit-secret";
  process.env.SITE_URL = "https://motorpoint.vercel.app";
  let calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body) });
    return {
      ok: true,
      json: async () => ({ ok: true, result: { message_id: 1 } }),
    };
  };
  try {
    const body = payload();
    for (let i = 0; i < 2; i++) {
      const res = response();
      await requests(
        {
          method: "POST",
          headers: { origin: process.env.SITE_URL },
          body,
          socket: { remoteAddress: "test-client" },
        },
        res,
      );
      assert.equal(res.code, 200);
      assert.equal(res.body.ok, true);
    }
    assert.equal(calls.length, 1);
    assert.equal(calls[0].body.chat_id, "123456");
    let res = response();
    await webhook({ method: "POST", headers: {}, body: {} }, res);
    assert.equal(res.code, 403);
    res = response();
    await webhook(
      {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "unit-secret" },
        body: {
          message: {
            from: { id: 999 },
            chat: { id: 999, type: "private" },
            text: "/start",
          },
        },
      },
      res,
    );
    assert.equal(calls.length, 1);
    res = response();
    await webhook(
      {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "unit-secret" },
        body: {
          message: {
            from: { id: 123456 },
            chat: { id: 123456, type: "private" },
            text: "/start",
          },
        },
      },
      res,
    );
    assert.equal(calls.length, 2);
    assert.ok(calls[1].body.text.includes("администратор"));
    res = response();
    await webhook(
      {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "unit-secret" },
        body: {
          callback_query: {
            id: "test-callback",
            from: { id: 123456 },
            data: "status:work",
            message: {
              message_id: 1,
              chat: { id: 123456, type: "private" },
              text: "MOTORPOINT\n#заявка test\nСтатус: Новая\nКлиент: Тест",
              reply_markup: {
                inline_keyboard: [
                  [{ text: "Написать", url: "https://t.me/example_user" }],
                ],
              },
            },
          },
        },
      },
      res,
    );
    assert.equal(res.code, 200);
    assert.ok(calls[2].body.text.includes("Статус: В работе"));
    assert.equal(
      calls[2].body.reply_markup.inline_keyboard[0][0].url,
      "https://t.me/example_user",
    );
    globalThis.fetch = async () => ({
      ok: false,
      json: async () => ({ ok: false }),
    });
    res = response();
    await requests(
      {
        method: "POST",
        headers: { origin: process.env.SITE_URL },
        body: payload(),
        socket: { remoteAddress: "test-client-2" },
      },
      res,
    );
    assert.equal(res.code, 502);
    assert.ok(!JSON.stringify(res.body).includes("test-only"));
  } finally {
    globalThis.fetch = original;
    for (const key of [
      "TELEGRAM_BOT_TOKEN",
      "TELEGRAM_ADMIN_ID",
      "TELEGRAM_WEBHOOK_SECRET",
      "SITE_URL",
    ])
      delete process.env[key];
  }
});
