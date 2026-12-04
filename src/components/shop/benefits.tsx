import { BoxesIcon, HeadsetIcon, ShieldCheckIcon, TruckIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function Benefits({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const items = [
    { icon: TruckIcon, title: d.benefit1Title, text: d.benefit1Text },
    { icon: BoxesIcon, title: d.benefit2Title, text: d.benefit2Text },
    { icon: ShieldCheckIcon, title: d.benefit3Title, text: d.benefit3Text },
    { icon: HeadsetIcon, title: d.benefit4Title, text: d.benefit4Text },
  ];
  return (
    <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:flex lg:gap-[17px]">
      {items.map(({ icon: Icon, title, text }) => (
        <li
          key={title}
          className="flex items-center gap-3 rounded-[14px] bg-[#f6f5f6] px-3.5 py-3 sm:px-5 sm:py-4 lg:h-[50px] lg:flex-auto lg:justify-center lg:gap-[19px] lg:px-[26px] lg:py-0"
        >
          <Icon width={28} height={28} strokeWidth={2} className="shrink-0 text-brand lg:h-[30px] lg:w-[30px]" />
          <div className="min-w-0 leading-[1.25]">
            <p className="text-sm font-semibold sm:text-[14px]">{title}</p>
            <p className="text-[12px] text-ink sm:text-sm">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
