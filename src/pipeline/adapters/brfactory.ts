import { createHash } from "node:crypto";
import { brandJson, brandText } from "../fetcher";
import type { BrandAdapter, RawProduct, RawVariant } from "../types";
import { BRFACTORY_MAPPING_VERSION, brFactoryGender, mapBrFactoryCategory } from "./brfactory-mapping";
import { cleanName, extractOldNavyComposition, groupStyles, type OldNavyGroup, type OldNavyPage } from "./oldnavy";

/**
 * Banana Republic Factory runs on the same Gap Inc. platform as Old Navy: the
 * category pages' public search API (brand "brfs") for listings and the product
 * page's "Fabric & care" bullets for composition. Women's and men's each have two
 * overlapping "Shop all" listings, so both are read; accessories have their own.
 * The section comes from each style's product type, not from the listing.
 */
const ORIGIN = "https://bananarepublicfactory.gapfactory.com";
const SEARCH_API = "https://api.gap.com/commerce/search/products/v2/cc";
const CATEGORY_IDS = [
  "1145487", "1045379", // Shop Women (two overlapping listings)
  "1145413", "1045495", // Shop Men
  "1045369", "1045457", // Shop All Accessories (women's, men's)
];
const PAGE_SIZE = 300;

/** Bump when extraction logic changes so stored results are re-extracted. */
const EXTRACTOR_VERSION = "brfactory-extract-1";

async function fetchPages(cid: string): Promise<OldNavyPage[]> {
  const pages: OldNavyPage[] = [];
  for (let n = 0, total = 1; n < total && n < 100; n++) {
    const qs = new URLSearchParams({ cid, brand: "brfs", market: "us", locale: "en_US", pageSize: String(PAGE_SIZE), pageNumber: String(n) });
    const page = await brandJson<OldNavyPage>("brfactory", `${SEARCH_API}?${qs}`);
    pages.push(page);
    total = Number(page.pagination.pageNumberTotal);
  }
  return pages;
}

export function toRawProduct({ style, colors, subCategory }: OldNavyGroup): RawProduct {
  const name = cleanName(style.styleName);
  const wpt = style.webProductType ?? null;
  const mapping = mapBrFactoryCategory(name, wpt);
  const variants: RawVariant[] = [...colors.values()].map((c) => {
    const price = Number(c.effectivePrice);
    const regular = Number(c.regularPrice);
    const img = c.images.find((i) => i.type === "VLI") ?? c.images[0];
    return {
      color: c.ccName,
      size: "", // the search API has no per-size data
      price,
      compareAtPrice: regular > price ? regular : null,
      available: !/out of stock/i.test(c.inventoryStatus),
      imageUrl: img ? `${ORIGIN}${img.path}` : null,
      url: `${ORIGIN}/browse/product.do?pid=${c.ccId}`,
    };
  });
  const lead = [...colors.values()][0];
  const hash = createHash("sha1").update(JSON.stringify([EXTRACTOR_VERSION, name, wpt])).digest("hex");
  return {
    brand: "brfactory",
    sourceId: style.styleId,
    name,
    url: `${ORIGIN}/browse/product.do?pid=${lead.ccId}`,
    imageUrl: variants[0]?.imageUrl ?? null,
    sourceCategory: `${subCategory ?? "(no sub-category)"} / ${wpt ?? "(no type)"}`,
    l2: mapping && "l2" in mapping ? mapping.l2 : null,
    excluded: !!mapping && "excluded" in mapping,
    gender: brFactoryGender(wpt),
    variants,
    tags: [subCategory, wpt].filter((x): x is string => !!x),
    compositionText: null,
    description: "",
    contentHash: hash,
    attrs: {},
  };
}

export const brFactoryAdapter: BrandAdapter = {
  brand: "brfactory",
  mappingVersion: BRFACTORY_MAPPING_VERSION,

  async *list() {
    const pages: OldNavyPage[] = [];
    for (const cid of CATEGORY_IDS) pages.push(...(await fetchPages(cid)));
    // One product per style across all listings.
    for (const g of groupStyles(pages)) yield toRawProduct(g);
  },

  async fetchDetail(p) {
    return { compositionText: extractOldNavyComposition(await brandText("brfactory", p.url)) };
  },
};
