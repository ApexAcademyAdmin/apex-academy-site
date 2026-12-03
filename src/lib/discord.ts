/**
 * Posts a receipt into a private staff channel in the program Discord via webhook.
 * Silent (no push notification) unless `notify` is set, and never pings anyone, whatever text a visitor typed.
 */
export type ReceiptField = { name: string; value: string; inline?: boolean };

const APEX_GREEN = 0x17fc13;
const SILENT = 1 << 12; // SUPPRESS_NOTIFICATIONS

/** Discord field limits: name 256, value 1024. Empty values are dropped. */
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

export async function postReceipt(
  webhookUrl: string | undefined,
  receipt: { title: string; description?: string; fields: ReceiptField[]; footer?: string; components?: unknown[]; url?: string; notify?: boolean },
): Promise<{ ok: boolean; messageId?: string }> {
  if (!webhookUrl) {
    console.error("postReceipt: webhook URL not configured");
    return { ok: false };
  }
  const fields = receipt.fields
    .filter((f) => f.value && f.value.trim())
    .slice(0, 25)
    .map((f) => ({ name: clip(f.name, 256), value: clip(f.value.trim(), 1024), inline: f.inline ?? false }));
  try {
    // wait=true returns the message (for its id); with_components lets the bot-owned webhook send buttons.
    const url = `${webhookUrl}?wait=true${receipt.components?.length ? "&with_components=true" : ""}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        // notify: a normal message, so people who set the channel to All Messages get a push. Still never pings anyone.
        flags: receipt.notify ? 0 : SILENT,
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: clip(receipt.title, 256),
            url: receipt.url,
            description: receipt.description ? clip(receipt.description, 4000) : undefined,
            color: APEX_GREEN,
            fields,
            footer: receipt.footer ? { text: clip(receipt.footer, 2048) } : undefined,
            timestamp: new Date().toISOString(),
          },
        ],
        components: receipt.components,
      }),
    });
    if (!res.ok) {
      console.error("postReceipt failed", res.status, await res.text());
      return { ok: false };
    }
    const msg = await res.json().catch(() => null);
    return { ok: true, messageId: msg?.id };
  } catch (e) {
    console.error("postReceipt error", e);
    return { ok: false };
  }
}

/**
 * Updates a receipt already posted by `postReceipt`: new status line, color and buttons, keeping its fields.
 * Used when staff change a status on the dashboard so the Discord receipt never shows stale buttons.
 */
export async function editReceipt(webhookUrl: string | undefined, messageId: string | null | undefined, update: { description: string; color?: number; components: unknown[] }) {
  if (!webhookUrl || !messageId) return false;
  try {
    const url = `${webhookUrl}/messages/${messageId}`;
    const cur = await fetch(url);
    if (!cur.ok) return false;
    const msg = await cur.json();
    const embed = { ...(msg.embeds?.[0] ?? {}), description: clip(update.description, 4000), color: update.color ?? APEX_GREEN };
    const res = await fetch(`${url}?with_components=true`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ embeds: [embed], components: update.components, allowed_mentions: { parse: [] } }),
    });
    return res.ok;
  } catch (e) {
    console.error("editReceipt error", e);
    return false;
  }
}
