"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addBanners } from "@/app/(admin)/aikerrim/actions";
import { PlusIcon } from "@/components/icons";
import { ui } from "@/components/admin/ui";

/** Uploads photos through the shared admin upload route, then registers them as hero banners. */
export function BannerUploader() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function upload(files: FileList | null) {
    const list = files ? Array.from(files) : [];
    if (list.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      list.slice(0, 10).forEach((f) => body.append("files", f));
      const res = await fetch("/aikerrim/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { images?: { key: string }[]; error?: string };
      if (!res.ok || !data.images) throw new Error(data.error ?? `Ошибка загрузки (${res.status})`);
      const result = await addBanners(data.images.map((i) => i.key));
      if (result.error) throw new Error(result.error);
      startTransition(() => router.refresh());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось загрузить");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
      <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={ui.secondary}>
        <PlusIcon width={16} height={16} /> {busy ? "Загружаем…" : "Загрузить баннеры"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm font-normal text-sale">{error}</p>}
    </div>
  );
}
