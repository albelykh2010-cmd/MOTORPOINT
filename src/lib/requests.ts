import { useEffect, useState } from "react";
export function useDeliveryEnabled() {
  const [enabled, setEnabled] = useState(!import.meta.env.DEV);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const controller = new AbortController();
    fetch("/api/requests", { signal: controller.signal })
      .then(async (res) => {
        if (
          res.ok &&
          res.headers.get("content-type")?.includes("application/json")
        )
          setEnabled(Boolean((await res.json()).enabled));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return enabled;
}
export async function sendRequest(payload: Record<string, unknown>) {
  let response: Response;
  try {
    response = await fetch("/api/requests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error(
      "Нет связи с сервером. Проверьте интернет и повторите отправку.",
    );
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok)
    throw new Error(
      result?.error || "Не удалось отправить заявку. Попробуйте позже.",
    );
  return result as { ok: true; id: string };
}
