import { useEffect } from "react";

export const SITE_URL = "https://varshinibeautyparlourchirala.vercel.app";

interface PageMeta {
  title: string;
  description: string;
  /** Path on the live site, starting with "/". */
  path: string;
}

function upsert(selector: string, create: () => HTMLElement, attribute: string, value: string) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function setMeta(key: "name" | "property", id: string, content: string) {
  upsert(
    `meta[${key}="${id}"]`,
    () => {
      const meta = document.createElement("meta");
      meta.setAttribute(key, id);
      return meta;
    },
    "content",
    content,
  );
}

/**
 * Keeps the title, description and canonical URL specific to each page. The canonical link is
 * deliberately absent from index.html, which is served for every route.
 */
export function usePageMeta({ title, description, path }: PageMeta) {
  useEffect(() => {
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    upsert(
      'link[rel="canonical"]',
      () => {
        const link = document.createElement("link");
        link.rel = "canonical";
        return link;
      },
      "href",
      url,
    );
  }, [title, description, path]);
}
