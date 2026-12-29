import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeAll, describe, expect, it } from "vitest";

import { SITE_URL } from "@/lib/page-meta";
import Index from "@/routes/index";
import ServicePage from "@/routes/services.$slug";

beforeAll(() => {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/services/:slug" element={<ServicePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const canonicals = () =>
  [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')].map(
    (link) => link.href,
  );

describe("page metadata", () => {
  it("gives each page its own canonical URL", () => {
    const service = renderAt("/services/bridal-makeup");
    expect(canonicals()).toEqual([`${SITE_URL}/services/bridal-makeup`]);
    service.unmount();

    renderAt("/");
    expect(canonicals()).toEqual([`${SITE_URL}/`]);
  });
});

describe("booking form", () => {
  it("connects every label to its field", () => {
    renderAt("/");
    for (const [label, name] of [
      ["Full name *", "name"],
      ["Phone number *", "phone"],
      ["Email", "email"],
      ["Service *", "service"],
      ["Preferred date *", "date"],
      ["Preferred time *", "time"],
      ["Anything we should know?", "notes"],
    ] as const) {
      expect(screen.getByLabelText(label)).toHaveAttribute("name", name);
    }
  });
});
