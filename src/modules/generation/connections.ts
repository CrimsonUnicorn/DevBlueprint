export const connectorUrl = "http://127.0.0.1:43781";
export const modelStorage = "devblueprint-ai-model";
export const pairingStorage = "devblueprint-ai-pairing";
export const personalModels = {
  gemini: ["gemini-3.1-flash-lite", "gemini-3.8-flash"],
  openai: ["gpt-6.1-terra"],
} as const;
export type PersonalProvider = keyof typeof personalModels;
export type Connection = { id: string; provider: PersonalProvider; models: string[] };

export async function connectorRequest<T>(path: string, body: object): Promise<T> {
  const pairing = sessionStorage.getItem(pairingStorage);
  const init: RequestInit & { targetAddressSpace: "loopback" } = {
    targetAddressSpace: "loopback",
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${pairing ?? ""}` },
    body: JSON.stringify(body), signal: AbortSignal.timeout(36_000),
  };
  const response = await fetch(connectorUrl + path, init).catch(() => {
    throw new Error("Open the local connector and allow loopback access in your browser.");
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? "Personal connection failed.");
  return data;
}
