"use client";

import { useActionState } from "react";
import { saveContacts } from "@/app/(admin)/aikerrim/actions";
import type { FormState } from "@/app/(admin)/aikerrim/actions";
import { ui } from "@/components/admin/ui";

export function ContactsForm({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveContacts, {});
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-sm text-navy">WhatsApp для заказов</span>
        <input name="whatsapp" defaultValue={whatsapp} inputMode="numeric" placeholder="77001234567" autoComplete="off" className={ui.input} aria-invalid={!!state.fieldErrors?.whatsapp} />
        <span className="mt-1 block text-xs text-muted">Цифры, с кодом страны, без «+»</span>
        {state.fieldErrors?.whatsapp && <span role="alert" className="mt-1 block text-xs text-sale">{state.fieldErrors.whatsapp}</span>}
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-navy">Телефон для кнопки «Позвонить»</span>
        <input name="phone" defaultValue={phone} inputMode="tel" placeholder="+77001234567" autoComplete="off" className={ui.input} aria-invalid={!!state.fieldErrors?.phone} />
        {state.fieldErrors?.phone && <span role="alert" className="mt-1 block text-xs text-sale">{state.fieldErrors.phone}</span>}
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={ui.primary}>{pending ? "Сохраняем…" : "Сохранить"}</button>
        {state.error && <p role="alert" className="text-sm text-sale">{state.error}</p>}
        {state.saved && !pending && <p role="status" className="text-sm text-ok">Сохранено</p>}
      </div>
    </form>
  );
}
