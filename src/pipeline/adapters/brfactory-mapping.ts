import type { Gender } from "@/domain/gender";
import type { L2 } from "@/domain/taxonomy";
import { accessoryMapping } from "./accessories";

/**
 * Banana Republic Factory → canonical L2 mapping (PRD ch.7: hand-built, versioned).
 * Its webProductType is coarse ("womens suit dresses" covers every dress, "womens
 * jeans" includes velvet pants), so the title decides and the type only says
 * whether it's clothing or an accessory, and for whom. Bump the version on any edit.
 */
export const BRFACTORY_MAPPING_VERSION = "brfactory-2026-12-02.2";

export type BrFactoryMapping = { l2: L2 } | { excluded: string } | null;

/** Section from the product type ("womens …" / "mens …"); null for anything else. */
export function brFactoryGender(webProductType: string | null): Gender | null {
  const w = (webProductType ?? "").toLowerCase();
  if (/^womens\b/.test(w)) return "women";
  if (/^mens\b/.test(w)) return "men";
  return null;
}

const ACCESSORY_TYPES = /\b(earrings|necklaces|bracelets|belts|bags|hats|scarves|gloves|socks|accessories)\b/;

function outerwear(t: string): L2 {
  if (/\b(puffer|down|quilted|padded)\b/.test(t)) return "down-padded";
  if (/\b(coat|trench|parka|overcoat|topcoat)\b/.test(t)) return "coats";
  return "jackets";
}

export function mapBrFactoryCategory(name: string, webProductType: string | null): BrFactoryMapping {
  const t = name.toLowerCase();
  const w = (webProductType ?? "").toLowerCase();

  if (/\bshoes?\b/.test(w) || /\b(loafers?|mules?|sandals?|heels?|boots?|sneakers?|flats?|clogs?|pumps?)\b/.test(t)) return { excluded: "footwear" };
  if (/\bties?\b/.test(w) || /\b(neck ?ties?|bow ties?)\b/.test(t)) return { excluded: "ties" };
  if (/\bswim/.test(t)) return { excluded: "swimwear" };
  if (/\b(sweater bib|gift card)\b/.test(t)) return { excluded: "accessory outside taxonomy" };

  if (ACCESSORY_TYPES.test(w)) {
    // Ponchos and wraps are filed with accessories; they're worn like scarves.
    if (/\b(poncho|wrap)s?\b/.test(t)) return { l2: "scarves" };
    return accessoryMapping(name);
  }
  if (!/\bboxer shorts?\b/.test(t) && (/\b(boxers?|boxer briefs?|briefs|underwear|bralette|bra)\b/.test(t) || /\b(boxers|underwear)\b/.test(w))) return { l2: /\bbra(lette)?\b/.test(t) ? "bras" : "underwear" };
  if (/\b(pajamas?|pj|sleep)\b/.test(t)) return { l2: "pajamas" };

  if (/\b(jumpsuit|romper|overalls?)\b/.test(t)) return { l2: "jumpsuits" };
  if (/\bdress\b/.test(t) && !/\bdress (shirt|pant|trouser)s?\b/.test(t)) return { l2: "dresses" };
  // Knit vests are sweaters, not outerwear.
  if (/\bsweater (vest|tank)s?\b/.test(t)) return { l2: "sweaters-knits" };
  // Before shorts: "Short Hooded Puffer Jacket" is a jacket.
  if (/\b(blazer|jacket|coat|vest|gilet|trench|parka|bomber|shacket|anorak|puffer)s?\b/.test(t)) return { l2: outerwear(t) };
  if (/\b(skirt|skort)s?\b/.test(t)) return { l2: "skirts" };
  if (/\bshorts?\b/.test(t) && !/\bshort[- ]sleeve/.test(t)) return { l2: "shorts" };
  if (/\b(sweatpants?|joggers?)\b/.test(t)) return { l2: "pants" };
  if (/\b(sweatshirt|hoodie|hoody)s?\b/.test(t)) return { l2: "sweatshirts-hoodies" };
  // "Denim Trouser" is jeans; a denim shirt falls through to shirts below.
  if (/\bjeans?\b/.test(t) || (/\bdenim\b/.test(t) && /\b(pants?|trousers?)\b/.test(t))) return { l2: "jeans" };
  if (/\b(pants?|trousers?|chinos?|leggings?)\b/.test(t)) return { l2: "pants" };
  if (/\b(sweater|cardigan|pullover|turtleneck sweater|knit)s?\b/.test(t)) return { l2: "sweaters-knits" };
  if (/\bpolos?\b/.test(t)) return { l2: "polos" };
  if (/\b(t-shirt|tee|tank|cami|camisole)s?\b/.test(t)) return { l2: "tshirts" };
  if (/\b(shirt|blouse|top|popover|henley|tunic|bodysuit)s?\b/.test(t)) return { l2: /\bbodysuit\b/.test(t) ? "base-layers" : "shirts-blouses" };

  // Fall back to the coarse product type.
  if (/sweaters/.test(w)) return { l2: "sweaters-knits" };
  if (/tees/.test(w)) return { l2: "tshirts" };
  if (/shirts/.test(w)) return { l2: "shirts-blouses" };
  if (/pants|trousers|jeans/.test(w)) return { l2: "pants" };
  if (/jackets|blazers/.test(w)) return { l2: "jackets" };
  if (/dresses/.test(w)) return { l2: "dresses" };
  if (/skirts/.test(w)) return { l2: "skirts" };
  return null;
}
