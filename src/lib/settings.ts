import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export const SETTING_KEYS = { whatsapp: "contact.whatsapp", phone: "contact.phone" } as const;

export type Contacts = {
  /** Digits only, international format without "+", e.g. 77001234567. */
  whatsapp: string | null;
  /** Dialable number: digits with an optional leading "+". */
  phone: string | null;
};

export function cleanWhatsapp(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function cleanPhone(raw: string): string {
  const trimmed = raw.trim();
  return (trimmed.startsWith("+") ? "+" : "") + trimmed.replace(/\D/g, "");
}

/** Shop contacts: values saved in the admin win, environment variables are the fallback. */
export async function getContacts(): Promise<Contacts> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  const rows = await db.siteSetting.findMany({ where: { key: { in: Object.values(SETTING_KEYS) } } });
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  const whatsapp = stored.get(SETTING_KEYS.whatsapp) ?? cleanWhatsapp(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "");
  const phone = stored.get(SETTING_KEYS.phone) ?? cleanPhone(process.env.NEXT_PUBLIC_PHONE_NUMBER ?? "");
  return { whatsapp: whatsapp || null, phone: phone || null };
}
