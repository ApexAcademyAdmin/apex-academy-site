/**
 * Posts a receipt into a private staff channel in the program Discord via webhook.
 * Silent (no push notification) and never pings anyone, whatever text a visitor typed.
 */
export type ReceiptField = { name: string; value: string; inline?: boolean };

const APEX_GREEN = 0x17fc13;
const SILENT = 1 << 12; // SUPPRESS_NOTIFICATIONS

/** Discord field limits: name 256, value 1024. Empty values are dropped. */
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

export async function postReceipt(
  webhookUrl: string | undefined,
  receipt: { title: string; description?: string; fields: ReceiptField[]; footer?: string },
): Promise<boolean> {
  if (!webhookUrl) {
    console.error("postReceipt: webhook URL not configured");
    return false;
  }
  const fields = receipt.fields
    .filter((f) => f.value && f.value.trim())
    .slice(0, 25)
    .map((f) => ({ name: clip(f.name, 256), value: clip(f.value.trim(), 1024), inline: f.inline ?? false }));
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        flags: SILENT,
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: clip(receipt.title, 256),
            description: receipt.description ? clip(receipt.description, 4000) : undefined,
            color: APEX_GREEN,
            fields,
            footer: receipt.footer ? { text: clip(receipt.footer, 2048) } : undefined,
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    if (!res.ok) console.error("postReceipt failed", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("postReceipt error", e);
    return false;
  }
}
