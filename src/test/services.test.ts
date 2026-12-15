import { describe, expect, it } from "vitest";

import { getServiceSlug, SERVICES } from "../lib/services";

describe("service routes", () => {
  it("creates unique detail slugs for all listed services", () => {
    const slugs = SERVICES.map((service) => getServiceSlug(service.name));

    expect(slugs).toHaveLength(12);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(getServiceSlug("Facials & Skincare")).toBe("facials-and-skincare");
  });
});
