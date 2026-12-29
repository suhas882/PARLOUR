import { useMutation } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { submitBooking } from "@/lib/booking.functions";
import { getBookingDateMinimum } from "@/lib/booking-date";
import { SITE_URL, usePageMeta } from "@/lib/page-meta";
import { getServiceSlug, SERVICES } from "@/lib/services";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const img = (n: string, width: 480 | 1024 = 1024) =>
  `${import.meta.env.BASE_URL}images/${n}-${width}.webp`;
const imgSet = (n: string) => `${img(n, 480)} 480w, ${img(n)} 1024w`;
const PHONE = "+919703384758";
const WHATSAPP =
  "https://wa.me/919703384758?text=Hi%20Varshini%20Beauty%20Parlour!%20I%20would%20like%20to%20book%20an%20appointment.";
const INSTAGRAM = "https://www.instagram.com/ranjitha_chirala_makeup_artist";
const REVIEWS = "https://share.google/j1UJa43TyOJhqfgnO";
// From the Google Business Profile, checked 29 Dec 2026. Update these as the listing changes.
const GOOGLE_RATING = "4.8";
const GOOGLE_REVIEW_COUNT = 78;
const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3840.5!2d80.3525308!3d15.8204319!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4a4424b0f61639%3A0x4a7a25bf352cede7!2sVarshini%20Beauty%20Parlour!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin";

const GALLERY = [
  {
    src: "bridal_saree_look",
    alt: "Bridal saree look",
    caption: "Traditional bridal",
    category: "Bridal",
  },
  {
    src: "hair_braid_flowers",
    alt: "Braid with fresh flowers",
    caption: "Fresh floral braids",
    category: "Hair",
  },
  { src: "skincare_facial", alt: "Skincare facial", caption: "Skin rituals", category: "Skincare" },
  { src: "hair_updo_bun", alt: "Elegant updo bun", caption: "Elegant updos", category: "Hair" },
  {
    src: "hair_style_braid",
    alt: "Classic braid styling",
    caption: "Modern braids",
    category: "Hair",
  },
];

const GALLERY_CATEGORIES = ["All", "Bridal", "Hair", "Skincare"] as const;
const NAV_LINKS = [
  ["#top", "Home"],
  ["#about", "About"],
  ["#services", "Services"],
  ["#packages", "Bridal packages"],
  ["#gallery", "Portfolio"],
  ["#reviews", "Reviews"],
  ["#contact", "Contact"],
] as const;

const FAQ: [string, string][] = [
  [
    "Do you offer makeup trial sessions?",
    "Yes. Bridal packages can include a consultation and makeup trial to align on the look, saree draping style and hair ornaments before the big day.",
  ],
  [
    "Do you travel to wedding venues?",
    "Yes. Ranjitha Majeti and her team travel to venues, hotels and homes across Chirala and nearby regions for bridal makeovers and family functions.",
  ],
  [
    "What makeup brands do you use?",
    "Only premium, skin-friendly professional products from brands like MAC, Huda Beauty, Kryolan, Estée Lauder and Bobbi Brown.",
  ],
];

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] ${light ? "text-primary-foreground/70" : "text-primary"}`}
    >
      <span className={`h-px w-7 ${light ? "bg-primary-foreground/40" : "bg-primary/40"}`} />
      {children}
    </p>
  );
}

export default function Index() {
  usePageMeta({
    title: "Varshini Beauty Parlour Chirala | Bridal Makeup Artist",
    description:
      "Natural, radiant bridal makeup, hair styling, skincare and spa in Chirala by professional beautician Ranjitha Majeti.",
    path: "/",
  });
  const [search] = useSearchParams();
  const requestedServiceName = search.get("service");
  const [selectedService, setSelectedService] = useState(
    () => SERVICES.find((service) => service.name === requestedServiceName)?.name ?? "",
  );

  useEffect(() => {
    const requestedService = SERVICES.find((service) => service.name === requestedServiceName);
    if (requestedService) setSelectedService(requestedService.name);
  }, [requestedServiceName]);

  return (
    <div className="overflow-hidden bg-background pb-20 text-foreground lg:pb-0">
      <Header />
      <Hero />
      <Marquee />
      <About />
      <Services onSelectService={setSelectedService} />
      <BridalPackages onSelectService={setSelectedService} />
      <Gallery />
      <Reviews />
      <Booking selectedService={selectedService} onSelectService={setSelectedService} />
      <Faq />
      <Contact />
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BeautySalon",
          name: "Varshini Beauty Parlour",
          url: SITE_URL,
          image: `${SITE_URL}/images/og_hero.jpg`,
          telephone: PHONE,
          address: {
            "@type": "PostalAddress",
            streetAddress: "H.no 19-19-6, Mosque Street, Nalla Gandhi Bomma",
            addressLocality: "Chirala",
            addressRegion: "Andhra Pradesh",
            postalCode: "523155",
            addressCountry: "IN",
          },
          geo: { "@type": "GeoCoordinates", latitude: 15.8204319, longitude: 80.3525308 },
          openingHoursSpecification: [
            {
              "@type": "OpeningHoursSpecification",
              dayOfWeek: [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ],
              opens: "09:00",
              closes: "20:00",
            },
          ],
        })}
      </script>
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-border/80 bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        <Button
          asChild
          className="h-11 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <a href="#book">Book appointment</a>
        </Button>
        <Button asChild variant="outline" className="h-11 rounded-full">
          <a href={WHATSAPP} target="_blank" rel="noreferrer">
            WhatsApp ↗
          </a>
        </Button>
      </div>
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Varshini Beauty Parlour on WhatsApp"
        className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-[0_12px_35px_-12px_var(--primary)] transition-transform hover:-translate-y-1 md:flex"
      >
        <span className="h-2 w-2 rounded-full bg-primary-foreground/70" />
        WhatsApp <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("top");

  useEffect(() => {
    const sections = NAV_LINKS.map(([href]) => document.querySelector<HTMLElement>(href)).filter(
      (section): section is HTMLElement => section !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(`#${visible.target.id}`);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-border/70 bg-background/90 text-foreground backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
        <a href="#top" className="min-w-0" aria-label="Varshini Beauty Parlour home">
          <span className="block font-display text-[1.75rem] leading-none">Varshini</span>
          <span className="mt-1 block whitespace-nowrap text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Beauty Parlour · Chirala
          </span>
        </a>
        <nav
          className="hidden items-center gap-5 text-sm text-muted-foreground lg:flex"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map(([href, label]) => (
            <a
              key={href}
              href={href}
              aria-current={activeSection === href ? "location" : undefined}
              className={`transition-colors hover:text-primary ${activeSection === href ? "text-primary" : ""}`}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            asChild
            className="rounded-full bg-primary px-5 text-primary-foreground shadow-none hover:bg-primary/90"
          >
            <a href="#book">Book a visit</a>
          </Button>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center rounded-full border border-border lg:hidden"
          >
            <span className="block h-px w-4 bg-foreground shadow-[0_5px_0_currentColor,0_-5px_0_currentColor]" />
          </button>
        </div>
      </div>
      {open && (
        <nav
          className="flex max-h-[75svh] flex-col overflow-y-auto border-t border-border bg-background px-5 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map(([href, label]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={activeSection === href ? "location" : undefined}
              className={`border-b border-border/60 py-3 font-display text-2xl last:border-0 ${activeSection === href ? "text-primary" : ""}`}
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-background pt-24"
    >
      <div className="pointer-events-none absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-secondary/50 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pb-16 pt-10 md:grid-cols-[1.02fr_0.98fr] md:pb-20 lg:px-8">
        <div className="relative z-10">
          <Eyebrow>Beauty, naturally you · Chirala</Eyebrow>
          <h1 className="mt-6 max-w-xl font-display text-[3.5rem] leading-[0.98] tracking-[-0.025em] sm:text-6xl lg:text-[5.4rem]">
            Look like you,
            <br />
            only more <em className="font-normal text-primary">radiant.</em>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
            Thoughtful bridal makeup, hair and skin rituals by Ranjitha Majeti — personalised to
            your features, your style and your celebration.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-primary px-7 text-primary-foreground shadow-[0_12px_30px_-16px_var(--primary)] hover:bg-primary/90"
            >
              <a href="#book">
                Book an appointment{" "}
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full border-border bg-transparent px-7 text-foreground hover:bg-secondary/60 hover:text-foreground"
            >
              <a href={`tel:${PHONE}`}>Call +91 97033 84758</a>
            </Button>
          </div>
          <div className="mt-11 flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
            <span>HD & Airbrush</span>
            <span className="text-accent">·</span>
            <span>12+ services</span>
            <span className="text-accent">·</span>
            <span>Open daily, 9 AM – 8 PM</span>
          </div>
          <a
            href={REVIEWS}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-foreground hover:text-primary"
          >
            <span aria-hidden="true" className="text-primary">
              ★
            </span>
            {GOOGLE_RATING} on Google · {GOOGLE_REVIEW_COUNT} reviews
          </a>
        </div>

        <div className="relative mx-auto w-full max-w-[31rem] md:mr-0">
          <div className="absolute -inset-3 translate-x-4 rounded-t-[15rem] rounded-b-[2rem] border border-accent/45" />
          <div className="relative overflow-hidden rounded-t-[15rem] rounded-b-[2rem] bg-secondary">
            <img
              src={img("hero_bridal")}
              srcSet={imgSet("hero_bridal")}
              sizes="(min-width: 768px) 31rem, 100vw"
              alt="South Indian bride in a red silk saree with temple jewellery"
              fetchPriority="high"
              className="aspect-[4/5] h-full w-full object-cover object-[55%_20%]"
            />
          </div>
          <div className="absolute -bottom-5 left-3 max-w-[15rem] rounded-2xl border border-border/70 bg-card/95 p-5 shadow-[0_20px_50px_-25px_var(--foreground)] backdrop-blur sm:-left-8 sm:bottom-10">
            <p className="font-display text-2xl text-primary">Your beauty, your way.</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Calm, one-to-one care from first consultation to final touch-up.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = [
    "Bridal Makeup",
    "Poola Jada",
    "Saree Draping",
    "HD & Airbrush",
    "Hair Styling",
    "HydraFacial",
    "Spa Rituals",
    "Nail Art",
  ];
  return (
    <div className="overflow-hidden border-y border-border/70 bg-secondary/45 py-4 text-secondary-foreground">
      <div className="flex w-max animate-[marquee_45s_linear_infinite] gap-8 motion-reduce:animate-none">
        {[...items, ...items].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-8 font-display text-xl italic"
          >
            {item}
            <span className="text-xs not-italic text-primary">●</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function About() {
  return (
    <section
      id="about"
      className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 md:grid-cols-2 md:py-32 lg:px-8"
    >
      <div className="relative mx-auto w-full max-w-lg pb-10 pr-8 sm:pr-16">
        <div className="overflow-hidden rounded-[2rem] rounded-tr-[8rem] bg-secondary">
          <img
            src={img("bridal_saree_look")}
            srcSet={imgSet("bridal_saree_look")}
            sizes="(min-width: 768px) 28rem, 100vw"
            alt="Traditional South Indian bridal look"
            loading="lazy"
            className="aspect-[4/5] w-full object-cover"
          />
        </div>
        <div className="absolute bottom-0 right-0 w-40 overflow-hidden rounded-[1.5rem] border-4 border-background bg-secondary shadow-xl sm:w-48">
          <img
            src={img("hair_braid_flowers")}
            srcSet={imgSet("hair_braid_flowers")}
            sizes="12rem"
            alt="Bridal braid decorated with fresh flowers"
            loading="lazy"
            className="aspect-square w-full object-cover"
          />
        </div>
        <div className="absolute left-5 top-5 rounded-full bg-background/90 px-4 py-2 text-xs font-medium text-primary backdrop-blur">
          Ranjitha · Lead artist
        </div>
      </div>
      <div>
        <Eyebrow>Meet your artist</Eyebrow>
        <h2 className="mt-5 max-w-lg font-display text-4xl leading-[1.08] tracking-tight sm:text-5xl">
          Beauty that feels comfortable, personal and truly you.
        </h2>
        <p className="mt-6 max-w-xl leading-8 text-muted-foreground">
          Ranjitha brings a gentle, detail-led approach to every appointment. From understanding
          your skin to finishing your Poola Jada, each step is unhurried and designed around you.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {[
            ["01", "Premium products", "Skin-friendly, trusted professional brands."],
            ["02", "Personal consultation", "Trials and thoughtful planning before your day."],
            ["03", "At your venue", "Travel to homes, hotels and function spaces."],
            ["04", "Complete styling", "Makeup, hair, draping and floral finishing."],
          ].map(([number, title, text]) => (
            <div key={number} className="border-t border-border pt-4">
              <p className="text-xs text-accent">{number}</p>
              <h3 className="mt-2 font-display text-xl">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services({ onSelectService }: { onSelectService: (service: string) => void }) {
  return (
    <section id="services" className="bg-secondary/35 py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Our services</Eyebrow>
            <h2 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl">
              Care for every occasion
            </h2>
          </div>
          <p className="max-w-sm leading-7 text-muted-foreground">
            Every look is personalised. Call or message us for a package shaped around your
            occasion.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.name}
              className="group flex min-h-56 flex-col rounded-[1.5rem] border border-border/80 bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-[0_24px_50px_-30px_var(--foreground)]"
            >
              <span className="h-2 w-2 rounded-full bg-accent transition-transform group-hover:scale-150" />
              <h3 className="mt-5 font-display text-[1.65rem] leading-tight">{service.name}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{service.desc}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-3">
                <a
                  href={`${import.meta.env.BASE_URL}services/${getServiceSlug(service.name)}`}
                  className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.16em] text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  Explore service{" "}
                  <span aria-hidden="true" className="ml-1">
                    →
                  </span>
                </a>
                <a
                  href="#book"
                  onClick={() => onSelectService(service.name)}
                  className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  Enquire
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BridalPackages({ onSelectService }: { onSelectService: (service: string) => void }) {
  const packages = [
    {
      title: "The Bridal Look",
      description:
        "HD or airbrush bridal makeup, saree draping and Poola Jada coordination for your wedding day.",
      service: "Bridal Makeup",
    },
    {
      title: "Muhurtham & Reception",
      description:
        "Plan makeup and styling for your wedding rituals, reception and the moments around them.",
      service: "Marriage Function Makeup",
    },
    {
      title: "The Complete Celebration",
      description:
        "Coordinate bridal, engagement and family-function styling with a personal consultation.",
      service: "Engagement Makeup",
    },
  ];

  return (
    <section id="packages" className="bg-botanical px-5 py-24 text-primary-foreground md:py-28">
      <div className="mx-auto max-w-7xl lg:px-8">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-end">
          <div>
            <Eyebrow light>Bridal artistry</Eyebrow>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              A bridal look, thoughtfully planned.
            </h2>
          </div>
          <p className="max-w-2xl leading-7 text-primary-foreground/75">
            From a makeup trial and consultation to saree draping and floral finishing, Ranjitha can
            help plan a look around your ceremony. Services and travel are arranged personally;
            pricing and availability are confirmed directly.
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {packages.map((item, index) => (
            <article
              key={item.title}
              className="flex min-h-60 flex-col rounded-[1.5rem] border border-primary-foreground/20 bg-primary-foreground/[0.04] p-7"
            >
              <span className="text-xs tracking-[0.18em] text-primary-foreground/55">
                0{index + 1}
              </span>
              <h3 className="mt-5 font-display text-3xl">{item.title}</h3>
              <p className="mt-3 leading-7 text-primary-foreground/75">{item.description}</p>
              <a
                href="#book"
                onClick={() => onSelectService(item.service)}
                className="mt-auto w-fit pt-7 text-sm underline decoration-primary-foreground/45 underline-offset-4 hover:decoration-primary-foreground"
              >
                Ask about this look <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Gallery() {
  const [activeCategory, setActiveCategory] = useState<(typeof GALLERY_CATEGORIES)[number]>("All");
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const visibleImages =
    activeCategory === "All"
      ? GALLERY
      : GALLERY.filter((image) => image.category === activeCategory);
  const previewImage = previewIndex === null ? null : visibleImages[previewIndex];

  return (
    <section id="gallery" className="py-24 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Our portfolio</Eyebrow>
            <h2 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl">
              A little inspiration
            </h2>
          </div>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border px-5 py-2.5 text-sm transition-colors hover:bg-secondary/60"
          >
            Follow on Instagram <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="mt-8 flex flex-wrap gap-2" aria-label="Filter portfolio images">
          {GALLERY_CATEGORIES.map((category) => (
            <Button
              key={category}
              type="button"
              size="sm"
              variant={activeCategory === category ? "default" : "outline"}
              aria-pressed={activeCategory === category}
              onClick={() => {
                setPreviewIndex(null);
                setActiveCategory(category);
              }}
              className="rounded-full"
            >
              {category}
            </Button>
          ))}
        </div>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:grid-rows-2">
          {visibleImages.map((image, index) => (
            <figure
              key={image.src}
              className={`group ${activeCategory === "All" && index === 0 ? "col-span-2 row-span-2" : ""}`}
            >
              <button
                type="button"
                onClick={() => setPreviewIndex(index)}
                aria-label={`View larger image: ${image.alt}`}
                className="block w-full overflow-hidden rounded-[1.5rem] bg-secondary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <img
                  src={img(image.src)}
                  srcSet={imgSet(image.src)}
                  sizes={
                    activeCategory === "All" && index === 0
                      ? "(min-width: 768px) 50vw, 100vw"
                      : "(min-width: 768px) 25vw, 50vw"
                  }
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-square h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </button>
              <figcaption className="mt-3 flex items-center justify-between px-1 text-sm text-muted-foreground">
                {image.caption}
                <span aria-hidden="true" className="text-accent">
                  0{index + 1}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <Dialog
        open={previewIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewIndex(null);
        }}
      >
        <DialogContent className="max-w-5xl border-0 bg-background/95 p-3 sm:p-5">
          <DialogTitle className="sr-only">
            {previewImage?.caption ?? "Portfolio image"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Portfolio image preview. Use the previous and next buttons to browse.
          </DialogDescription>
          {previewImage && (
            <div className="relative">
              <img
                src={img(previewImage.src)}
                alt={previewImage.alt}
                className="max-h-[78svh] w-full rounded-xl object-contain"
              />
              {visibleImages.length > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label="Previous portfolio image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full"
                    onClick={() =>
                      setPreviewIndex((index) =>
                        index === null
                          ? 0
                          : (index - 1 + visibleImages.length) % visibleImages.length,
                      )
                    }
                  >
                    <ChevronLeft aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label="Next portfolio image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full"
                    onClick={() =>
                      setPreviewIndex((index) =>
                        index === null ? 0 : (index + 1) % visibleImages.length,
                      )
                    }
                  >
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </>
              )}
              <p className="pt-3 text-center text-sm text-muted-foreground">
                {previewImage.caption}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Reviews() {
  return (
    <section id="reviews" className="bg-secondary/35 px-5 py-20 md:py-24">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 rounded-[2rem] border border-border/80 bg-card p-8 sm:p-12 md:flex-row md:items-center md:justify-between lg:px-14">
        <div className="max-w-2xl">
          <Eyebrow>Client experiences</Eyebrow>
          <h2 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl">
            Rated {GOOGLE_RATING} out of 5 on Google.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            From {GOOGLE_REVIEW_COUNT} client reviews. Read their genuine feedback in full on our
            Google listing.
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          className="w-fit shrink-0 rounded-full border-primary px-6 text-primary hover:bg-primary hover:text-primary-foreground"
        >
          <a href={REVIEWS} target="_blank" rel="noreferrer">
            Read Google reviews <span aria-hidden="true">↗</span>
          </a>
        </Button>
      </div>
    </section>
  );
}

function Booking({
  selectedService,
  onSelectService,
}: {
  selectedService: string;
  onSelectService: (service: string) => void;
}) {
  const [done, setDone] = useState(false);
  const submitting = useRef(false);
  const mutation = useMutation({
    mutationFn: submitBooking,
    onSuccess: (result) => {
      if (result.ok) setDone(true);
      else toast.error("We couldn't send your request. Please call or WhatsApp us.");
    },
    onError: () => toast.error("Please check your details and try again."),
    onSettled: () => {
      submitting.current = false;
    },
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    mutation.mutate({
      name: value("name"),
      phone: value("phone"),
      email: value("email") || null,
      service: value("service"),
      date: value("date"),
      time: value("time"),
      notes: value("notes"),
    });
  };

  const minimumDate = getBookingDateMinimum();

  return (
    <section id="book" className="bg-secondary/35 px-5 py-24 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Eyebrow>Appointments</Eyebrow>
          <h2 className="mt-5 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            Let’s plan your visit
          </h2>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">
            Share your preferred date and time. We’ll call you back to understand your needs and
            confirm your appointment.
          </p>
          <div className="mt-9 rounded-[1.5rem] border border-border/80 bg-background/60 p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Prefer to talk?
            </p>
            <a href={`tel:${PHONE}`} className="mt-3 block font-display text-3xl text-primary">
              +91 97033 84758
            </a>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-flex min-h-11 items-center text-sm underline decoration-accent underline-offset-4"
            >
              Message on WhatsApp ↗
            </a>
          </div>
        </div>

        {done ? (
          <div className="flex flex-col justify-center rounded-[2rem] border border-border bg-card p-10 shadow-[0_30px_70px_-45px_var(--foreground)]">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-xl text-primary-foreground">
              ✓
            </span>
            <h3 className="mt-6 font-display text-4xl">Thank you!</h3>
            <p className="mt-3 leading-7 text-muted-foreground">
              Thank you for choosing Varshini Beauty Parlour. We have received your request and will
              reach out to confirm your session.
            </p>
            <Button
              variant="outline"
              className="mt-7 w-fit rounded-full"
              onClick={() => setDone(false)}
            >
              Book another appointment
            </Button>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="grid gap-5 rounded-[2rem] border border-border/80 bg-card p-6 shadow-[0_30px_70px_-45px_var(--foreground)] sm:grid-cols-2 sm:p-9"
          >
            <Field id="booking-name" label="Full name *">
              <Input
                id="booking-name"
                name="name"
                autoComplete="name"
                required
                maxLength={100}
                className="h-11 rounded-xl bg-background"
              />
            </Field>
            <Field id="booking-phone" label="Phone number *">
              <Input
                id="booking-phone"
                name="phone"
                autoComplete="tel"
                type="tel"
                required
                minLength={7}
                maxLength={20}
                className="h-11 rounded-xl bg-background"
              />
            </Field>
            <Field id="booking-email" label="Email" className="sm:col-span-2">
              <Input
                id="booking-email"
                name="email"
                autoComplete="email"
                type="email"
                maxLength={255}
                className="h-11 rounded-xl bg-background"
              />
            </Field>
            <Field id="booking-service" label="Service *" className="sm:col-span-2">
              <select
                id="booking-service"
                name="service"
                required
                value={selectedService}
                onChange={(event) => onSelectService(event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              >
                <option value="" disabled>
                  Choose a service
                </option>
                {SERVICES.map((service) => (
                  <option key={service.name}>{service.name}</option>
                ))}
              </select>
            </Field>
            <Field id="booking-date" label="Preferred date *">
              <Input
                id="booking-date"
                name="date"
                type="date"
                required
                min={minimumDate}
                className="h-11 rounded-xl bg-background"
              />
            </Field>
            <Field id="booking-time" label="Preferred time *">
              <Input
                id="booking-time"
                name="time"
                type="time"
                required
                className="h-11 rounded-xl bg-background"
              />
            </Field>
            <Field id="booking-notes" label="Anything we should know?" className="sm:col-span-2">
              <Textarea
                id="booking-notes"
                name="notes"
                rows={3}
                maxLength={1000}
                placeholder="Occasion, venue, number of people…"
                className="rounded-xl bg-background"
              />
            </Field>
            <Button
              type="submit"
              size="lg"
              disabled={mutation.isPending}
              className="mt-1 h-12 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 sm:col-span-2"
            >
              {mutation.isPending ? "Sending your request…" : "Request appointment →"}
            </Button>
            <p className="text-center text-xs leading-5 text-muted-foreground sm:col-span-2">
              No payment needed. We’ll confirm availability personally.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

function Field({
  id,
  label,
  children,
  className = "",
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

function Faq() {
  return (
    <section id="faq" className="py-24 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[0.65fr_1.35fr] lg:px-8">
        <div>
          <Eyebrow>Good to know</Eyebrow>
          <h2 className="mt-5 font-display text-4xl tracking-tight sm:text-5xl">
            Your questions, answered.
          </h2>
          <p className="mt-5 max-w-sm leading-7 text-muted-foreground">
            Need help choosing a service? Call us and we’ll guide you.
          </p>
        </div>
        <Accordion
          type="single"
          collapsible
          className="rounded-[1.5rem] border border-border bg-card px-6"
        >
          {FAQ.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger className="py-6 text-left font-display text-xl hover:text-primary hover:no-underline">
                {question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 leading-7 text-muted-foreground">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact" className="bg-botanical text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-2 md:py-24 lg:px-8">
        <div className="flex flex-col justify-center">
          <Eyebrow light>Visit Varshini</Eyebrow>
          <p className="mt-5 font-display text-4xl sm:text-5xl">Your chair is waiting.</p>
          <p className="mt-6 text-primary-foreground/75">
            H.no 19-19-6, Mosque Street, Nalla Gandhi Bomma, Chirala, Andhra Pradesh 523155
          </p>
          <p className="mt-2 text-primary-foreground/75">Monday – Sunday · 9:00 AM – 8:00 PM</p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <a
              href={`tel:${PHONE}`}
              className="rounded-full border border-primary-foreground/25 px-4 py-2 transition-colors hover:bg-primary-foreground/10"
            >
              Call us
            </a>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-primary-foreground/25 px-4 py-2 transition-colors hover:bg-primary-foreground/10"
            >
              WhatsApp ↗
            </a>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-primary-foreground/25 px-4 py-2 transition-colors hover:bg-primary-foreground/10"
            >
              Instagram ↗
            </a>
            <a
              href={REVIEWS}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-primary-foreground/25 px-4 py-2 transition-colors hover:bg-primary-foreground/10"
            >
              Google reviews ↗
            </a>
          </div>
          <a
            href="https://maps.google.com/?q=Varshini+Beauty+Parlour+Chirala"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-11 w-fit items-center text-sm underline decoration-primary-foreground/40 underline-offset-4"
          >
            Get directions →
          </a>
        </div>
        <iframe
          title="Varshini Beauty Parlour Chirala location map"
          src={MAP_EMBED}
          loading="lazy"
          className="h-80 w-full rounded-[1.5rem] border border-primary-foreground/15"
        />
      </div>
      <div className="border-t border-primary-foreground/15">
        <p className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-6 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© Varshini Beauty Parlour Chirala</span>
          <span>Makeup · Hair · Skin · Spa</span>
        </p>
      </div>
    </footer>
  );
}
