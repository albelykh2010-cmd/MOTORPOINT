import { useRef, useState } from "react";
import { Modal } from "./UI";
import { sendRequest, useDeliveryEnabled } from "../lib/requests";
export default function Inquiry() {
  const enabled = useDeliveryEnabled();
  const [open, setOpen] = useState(false),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(crypto.randomUUID());
  if (!enabled) return null;
  return (
    <>
      <button
        className="text-button accent"
        onClick={() => {
          setOpen(true);
          setSent(false);
          setError("");
        }}
      >
        Задать вопрос администратору
      </button>
      {open && (
        <Modal
          title="Вопрос администратору"
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          {sent ? (
            <div role="status">
              <h3>Вопрос отправлен</h3>
              <p>Администратор получил ваше сообщение и свяжется с вами.</p>
              <button className="button primary" onClick={() => setOpen(false)}>
                Готово
              </button>
            </div>
          ) : (
            <form
              className="inquiry-form"
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                const values = Object.fromEntries(
                  new FormData(e.currentTarget),
                );
                setBusy(true);
                setError("");
                try {
                  await sendRequest({
                    ...values,
                    kind: "inquiry",
                    requestId: requestId.current,
                    consent: values.consent === "on",
                  });
                  requestId.current = crypto.randomUUID();
                  setSent(true);
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Не удалось отправить вопрос",
                  );
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label className="field">
                Имя
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                />
              </label>
              <label className="field">
                Телефон
                <input
                  name="phone"
                  required
                  type="tel"
                  maxLength={24}
                  autoComplete="tel"
                  placeholder="+7 (___) ___-__-__"
                />
              </label>
              <label className="field">
                Telegram (необязательно)
                <input name="telegram" placeholder="@username" maxLength={33} />
              </label>
              <label className="field">
                Ваш вопрос
                <textarea
                  name="comment"
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={4}
                />
              </label>
              <label className="sr-only" aria-hidden="true">
                Website
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <label className="check-line">
                <input type="checkbox" name="consent" required />
                Согласен на передачу контактных данных и вопроса администратору
                через Telegram для обработки обращения
              </label>
              {error && (
                <p role="alert" className="field-error">
                  {error}
                </p>
              )}
              <button className="button primary" type="submit" disabled={busy}>
                {busy ? "Отправка…" : "Отправить вопрос"}
              </button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
