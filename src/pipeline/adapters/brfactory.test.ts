import { describe, expect, it } from "vitest";
import { brFactoryGender, mapBrFactoryCategory } from "./brfactory-mapping";

describe("mapBrFactoryCategory", () => {
  it.each([
    ["Lace-Trim Mini Dress", "womens suit dresses", "dresses"],
    ["Turtleneck Midi Sweater Dress", "womens sweaters", "dresses"],
    ["Linen-Blend Midi Skirt", "womens suit skirts", "skirts"],
    ["Wide-Leg Mid-Rise Denim Trouser", "womens pants", "jeans"],
    ["Straight-Fit Mid-Rise Velvet Pant", "womens jeans", "pants"],
    ["Short Hooded Puffer Jacket", "womens jackets", "down-padded"],
    ["Relaxed Textured Sweater Vest", "womens sweaters", "sweaters-knits"],
    ["Buttoned Denim Vest", "womens jackets", "jackets"],
    ["High-Rise Bermuda Short", "womens shorts", "shorts"],
    ["Eyelet Boxer Short", "womens shorts", "shorts"],
    ["Plain Weave Suit Jacket", "mens suit blazers", "jackets"],
    ["Plain Weave Suit Trouser", "mens suit trousers", "pants"],
    ["Standard-Fit Denim Heritage Shirt", "mens long-sleeved shirts", "shirts-blouses"],
    ["Quilted Ribbed Hoodie", "mens long-sleeved tees", "sweatshirts-hoodies"],
    ["Slim-Fit Pique Polo", "mens polos", "polos"],
    ["Boxer Briefs (3 pack)", "mens underwear", "underwear"],
    ["Triple Chain Drop Earrings", "womens earrings", "jewelry-hair"],
    ["Side-Tie Sweater Poncho", "womens accessories", "scarves"],
    ["Cateye Sunglasses", "womens accessories", "sunglasses"],
    ["Trouser Socks (3 Pack)", "mens socks", "socks"],
  ] as const)("%s (%s) → %s", (name, wpt, l2) => expect(mapBrFactoryCategory(name, wpt)).toEqual({ l2 }));

  it("excludes shoes and ties", () => {
    expect(mapBrFactoryCategory("Classic Suede Penny Loafer", "mens shoes")).toEqual({ excluded: "footwear" });
    expect(mapBrFactoryCategory("Classic Bow Tie", "mens ties")).toEqual({ excluded: "ties" });
  });

  it("reads the section from the product type", () => {
    expect(brFactoryGender("womens sweaters")).toBe("women");
    expect(brFactoryGender("mens hats")).toBe("men");
    expect(brFactoryGender(null)).toBeNull();
  });
});

describe("Gap fabric bullets with HTML entities", () => {
  it("decodes numeric entities in the fiber line", async () => {
    const { extractOldNavyComposition } = await import("./oldnavy");
    const html = String.raw`\"id\":\"fabric\",\"name\":\"Fabric\",\"bullets\":[\"90% LENZING&#153 ECOVERO&#153 viscose, 10% recycled polyester.\",\"Machine wash.\"]`;
    expect(extractOldNavyComposition(html)).toBe("90% LENZING™ ECOVERO™ viscose, 10% recycled polyester.");
  });
});
