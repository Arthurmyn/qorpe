import { AirflowIcon, AllergyFreeIcon, DropletsIcon, DurableIcon, LeafIcon, ThermoIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function Advantages({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const items = [
    { icon: LeafIcon, label: d.adv1 },
    { icon: AllergyFreeIcon, label: d.adv2 },
    { icon: ThermoIcon, label: d.adv3 },
    { icon: DropletsIcon, label: d.adv4 },
    { icon: AirflowIcon, label: d.adv5 },
    { icon: DurableIcon, label: d.adv6 },
  ];
  return (
    <section aria-labelledby="advantages-heading">
      <h2 id="advantages-heading" className="mb-3 text-2xl font-medium leading-[34px] tracking-[-0.01em] sm:text-[28px] lg:mb-[18px]">
        {d.advantagesTitle}
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {items.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3.5 rounded-[14px] bg-[#f6f5f6] px-4 py-3.5 sm:px-5 sm:py-4">
            <Icon width={26} height={26} strokeWidth={1.6} className="shrink-0 text-brand" />
            <span className="text-[15px] font-normal leading-snug">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
