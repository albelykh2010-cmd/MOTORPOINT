import {
  telegram,
  configured,
  validSecret,
  readBody,
  states,
  statusButtons,
  adminMenu,
  siteUrl,
  escapeHtml,
} from "../server/telegram.mjs";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  if (
    !configured() ||
    !validSecret(req.headers["x-telegram-bot-api-secret-token"])
  )
    return res.status(403).end();
  let update;
  try {
    update = readBody(req);
  } catch {
    return res.status(400).end();
  }
  const callback = update.callback_query,
    message = callback?.message || update.message;
  const from = callback?.from || message?.from;
  if (
    String(from?.id) !== process.env.TELEGRAM_ADMIN_ID ||
    String(message?.chat?.id) !== process.env.TELEGRAM_ADMIN_ID ||
    message?.chat?.type !== "private"
  )
    return res.status(200).json({ ok: true });
  try {
    const action = callback?.data || message?.text || "";
    if (
      callback &&
      action.startsWith("status:") &&
      states[action.slice(7)] &&
      message.text?.includes("#заявка ")
    ) {
      const state = action.slice(7);
      const text = message.text.replace(
        /^Статус: .*$/m,
        `Статус: ${states[state]}`,
      );
      if (text !== message.text) {
        const contacts = (message.reply_markup?.inline_keyboard || []).filter(
          (row) => row.some((button) => button.url || button.copy_text),
        );
        await telegram("editMessageText", {
          chat_id: message.chat.id,
          message_id: message.message_id,
          text,
          reply_markup: statusButtons(contacts),
        });
      }
      await telegram("answerCallbackQuery", {
        callback_query_id: callback.id,
        text: `Статус: ${states[state]}`,
      });
    } else {
      if (callback)
        await telegram("answerCallbackQuery", {
          callback_query_id: callback.id,
        });
      let text =
        "<b>MOTORPOINT · администратор</b>\n\nНовые записи и вопросы с сайта приходят сюда автоматически.\n\nВ карточке: все данные клиента, работы, время визита, комментарий и кнопки статуса.\nДоступ открыт только владельцу этого Telegram ID.";
      if (action === "/requests" || action === "menu:requests")
        text =
          "<b>📥 Заявки</b>\n\nВсе заявки хранятся карточками в этом чате. Нажмите поиск в Telegram и введите <code>#заявка</code>, имя клиента или телефон. Статус указан в каждой карточке.\n\nКнопки меняют статус обработки. Свяжитесь с клиентом для подтверждения времени.";
      if (action === "/help" || action === "menu:help")
        text =
          "<b>Помощь</b>\n\n• «Написать клиенту» открывает его Telegram, если клиент указал @username.\n• «Номер клиента» копирует телефон для звонка.\n• «В работу», «Готово», «Отменено» меняют статус карточки.\n• Если время нужно уточнить, договоритесь с клиентом лично.\n\nДанные не публикуются на сайте. История — в этом чате. Отдельной CRM и общего календаря занятости пока нет.";
      if (action === "menu:health")
        text =
          "🟢 <b>Связь с ботом работает.</b>\nАдминский доступ подтверждён. Это проверка бота; для проверки формы отправьте тестовую заявку на сайте.";
      if (action === "/site")
        text = `<a href="${escapeHtml(siteUrl())}">Открыть MOTORPOINT</a>`;
      await telegram("sendMessage", {
        chat_id: message.chat.id,
        text,
        parse_mode: "HTML",
        reply_markup: adminMenu(),
      });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
}
