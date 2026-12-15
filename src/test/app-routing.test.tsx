import { matchPath } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { appRoutes, serviceRoutePath } from "@/app-routes";

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    expect(appRoutes.some(({ path }) => path === "/")).toBe(true);
  });

  it("matches dedicated service detail routes", () => {
    const match = matchPath(serviceRoutePath, "/services/bridal-makeup");
    expect(match?.params.slug).toBe("bridal-makeup");
  });
});
