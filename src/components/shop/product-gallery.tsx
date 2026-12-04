"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[3/4] items-center justify-center rounded-2xl bg-page text-7xl font-extrabold text-line">
        Q
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 lg:flex-row-reverse">
      {/* Stacked images cross-fade: only opacity animates, so it stays on the compositor. */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-page lg:flex-1">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === index ? alt : ""}
            fill
            sizes="(min-width:1024px) 520px, 100vw"
            unoptimized
            priority={i === 0}
            className={`object-cover transition-opacity duration-300 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto lg:max-h-[620px] lg:w-[76px] lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${alt} ${i + 1}`}
                aria-current={i === index}
                className={`press relative block h-[76px] w-[76px] overflow-hidden rounded-xl bg-page outline outline-2 -outline-offset-2 transition-[outline-color] duration-150 ${
                  i === index ? "outline-brand" : "outline-transparent hover:outline-line"
                }`}
              >
                <Image src={src} alt="" fill sizes="76px" unoptimized className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
