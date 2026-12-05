import type { LucideProps } from "lucide-react";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Headset,
  Globe,
  Heart,
  History,
  House,
  Layers,
  LayoutGrid,
  ListFilter,
  Menu,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
  Droplets,
  Factory,
  Flower2,
  Leaf,
  Shield,
  Thermometer,
  Wind,
  Truck,
  Users,
  X,
} from "lucide-react";
import type { SVGProps } from "react";

/**
 * UI icons come from Lucide (https://lucide.dev, ISC licence) under the project's own names.
 * Only the WhatsApp brand glyph is drawn here.
 */
type IconProps = LucideProps;
const STROKE = 1.75;
export const SearchIcon = (p: IconProps) => <Search strokeWidth={STROKE} {...p} />;
export const CartIcon = (p: IconProps) => <ShoppingCart strokeWidth={STROKE} {...p} />;
export const GridIcon = (p: IconProps) => <LayoutGrid strokeWidth={STROKE} {...p} />;
export const HistoryIcon = (p: IconProps) => <History strokeWidth={STROKE} {...p} />;
export const CloseIcon = (p: IconProps) => <X strokeWidth={STROKE} {...p} />;
export const ChevronIcon = (p: IconProps) => <ChevronRight strokeWidth={STROKE} {...p} />;
export const PhoneIcon = (p: IconProps) => <Phone strokeWidth={STROKE} {...p} />;
export const PlusIcon = (p: IconProps) => <Plus strokeWidth={STROKE} {...p} />;
export const MinusIcon = (p: IconProps) => <Minus strokeWidth={STROKE} {...p} />;
export const TruckIcon = (p: IconProps) => <Truck strokeWidth={STROKE} {...p} />;
export const LeafIcon = (p: IconProps) => <Leaf strokeWidth={STROKE} {...p} />;
export const AllergyFreeIcon = (p: IconProps) => <Flower2 strokeWidth={STROKE} {...p} />;
export const ThermoIcon = (p: IconProps) => <Thermometer strokeWidth={STROKE} {...p} />;
export const DropletsIcon = (p: IconProps) => <Droplets strokeWidth={STROKE} {...p} />;
export const AirflowIcon = (p: IconProps) => <Wind strokeWidth={STROKE} {...p} />;
export const DurableIcon = (p: IconProps) => <Shield strokeWidth={STROKE} {...p} />;
export const FactoryIcon = (p: IconProps) => <Factory strokeWidth={STROKE} {...p} />;
export const BoxesIcon = (p: IconProps) => <BadgePercent strokeWidth={STROKE} {...p} />;
export const ShieldCheckIcon = (p: IconProps) => <ShieldCheck strokeWidth={STROKE} {...p} />;
export const HeadsetIcon = (p: IconProps) => <Headset strokeWidth={STROKE} {...p} />;
export const FilterIcon = (p: IconProps) => <ListFilter strokeWidth={STROKE} {...p} />;
export const MenuIcon = (p: IconProps) => <Menu strokeWidth={STROKE} {...p} />;
export const CheckIcon = (p: IconProps) => <Check strokeWidth={STROKE} {...p} />;
export const TrashIcon = (p: IconProps) => <Trash2 strokeWidth={STROKE} {...p} />;
export const PencilIcon = (p: IconProps) => <Pencil strokeWidth={STROKE} {...p} />;
export const ArrowLeftIcon = (p: IconProps) => <ArrowLeft strokeWidth={STROKE} {...p} />;
export const ArrowRightIcon = (p: IconProps) => <ArrowRight strokeWidth={STROKE} {...p} />;
export const ChevronLeftIcon = (p: IconProps) => <ChevronLeft strokeWidth={STROKE} {...p} />;
export const ChevronDownIcon = (p: IconProps) => <ChevronDown strokeWidth={STROKE} {...p} />;
export const BoxIcon = (p: IconProps) => <Package strokeWidth={STROKE} {...p} />;
export const ReceiptIcon = (p: IconProps) => <ReceiptText strokeWidth={STROKE} {...p} />;
export const UsersIcon = (p: IconProps) => <Users strokeWidth={STROKE} {...p} />;
export const ChartIcon = (p: IconProps) => <ChartColumn strokeWidth={STROKE} {...p} />;
export const GearIcon = (p: IconProps) => <Settings strokeWidth={STROKE} {...p} />;
export const HomeIcon = (p: IconProps) => <House strokeWidth={STROKE} {...p} />;
export const LayersIcon = (p: IconProps) => <Layers strokeWidth={STROKE} {...p} />;
export const ExternalIcon = (p: IconProps) => <ExternalLink strokeWidth={STROKE} {...p} />;
export const SlidersIcon = (p: IconProps) => <SlidersHorizontal strokeWidth={STROKE} {...p} />;
export const HeartIcon = ({ filled, ...p }: IconProps & { filled?: boolean }) => (
  <Heart strokeWidth={STROKE} {...p} fill={filled ? "currentColor" : "none"} />
);

/** WhatsApp glyph from Simple Icons (CC0). */
export const WhatsAppIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden fill="currentColor" {...p}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);
export const GlobeIcon = (p: IconProps) => <Globe strokeWidth={STROKE} {...p} />;
