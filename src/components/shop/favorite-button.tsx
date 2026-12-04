"use client";

import { HeartIcon } from "@/components/icons";
import { toggleFavorite, useFavorites } from "@/lib/client/favorites";

export function FavoriteButton({
  productId,
  addLabel,
  removeLabel,
  className = "",
}: {
  productId: number;
  addLabel: string;
  removeLabel: string;
  className?: string;
}) {
  const active = useFavorites().includes(productId);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? removeLabel : addLabel}
      onClick={() => toggleFavorite(productId)}
      className={`press flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-[0_1px_3px_rgba(11,35,72,0.18)] hover:bg-white ${
        active ? "text-brand" : "text-ink"
      } ${className}`}
    >
      {/* key re-mounts the icon so the pop plays when it becomes active */}
      <HeartIcon key={String(active)} width={20} height={20} filled={active} className={active ? "animate-pop" : ""} />
    </button>
  );
}
