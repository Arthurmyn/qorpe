import { normalizeSearch } from "@/lib/slug";

type Source = {
  titleRu: string;
  titleKk: string;
  descriptionRu: string;
  descriptionKk: string;
  material: string;
  materialKk: string;
  color: string;
  colorKk: string;
  categoryNames: string[];
  attributeValues: string[];
};

/** Lower-cased text the catalogue search matches against (names, descriptions, specs). */
export function buildSearchText(s: Source): string {
  return normalizeSearch(
    [
      s.titleRu,
      s.titleKk,
      s.descriptionRu,
      s.descriptionKk,
      s.material,
      s.materialKk,
      s.color,
      s.colorKk,
      ...s.categoryNames,
      ...s.attributeValues,
    ].join(" "),
  );
}
