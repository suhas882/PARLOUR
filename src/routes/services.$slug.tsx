import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import NotFound from "@/components/NotFound";
import { getServiceSlug, SERVICES } from "@/lib/services";

const PHONE = "+919703384758";
const WHATSAPP =
  "https://wa.me/919703384758?text=Hi%20Varshini%20Beauty%20Parlour!%20I%20would%20like%20to%20book%20an%20appointment.";

export default function ServicePage() {
  const { slug } = useParams();
  const service = SERVICES.find((item) => getServiceSlug(item.name) === slug);
  useEffect(() => {
    if (!service) return;

    document.title = `${service.name} | Varshini Beauty Parlour Chirala`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) {
      description.content = `${service.desc} by Varshini Beauty Parlour in Chirala. Enquire for personal availability and appointment details.`;
    }

    return () => {
      document.title = "Varshini Beauty Parlour Chirala | Bridal Makeup Artist";
    };
  }, [service]);

  if (!service) return <NotFound />;

  const homeUrl = import.meta.env.BASE_URL;
  const bookingUrl = `${homeUrl}?service=${encodeURIComponent(service.name)}#book`;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/70 bg-background/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">
          <a href={homeUrl} aria-label="Varshini Beauty Parlour home" className="min-w-0">
            <span className="block font-display text-3xl leading-none">Varshini</span>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              Beauty Parlour · Chirala
            </span>
          </a>
          <Button
            asChild
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <a href={bookingUrl}>Enquire about this service</a>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid min-h-[65svh] max-w-7xl content-center gap-10 px-5 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-center lg:px-8">
        <div>
          <a
            href={`${homeUrl}#services`}
            className="text-sm text-primary underline underline-offset-4"
          >
            ← All services
          </a>
          <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
            Varshini Beauty Parlour · Chirala
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {service.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{service.desc}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-primary px-7 text-primary-foreground hover:bg-primary/90"
            >
              <a href={bookingUrl}>
                Request an appointment <span aria-hidden="true">→</span>
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7">
              <a href={`tel:${PHONE}`}>Call the parlour</a>
            </Button>
          </div>
        </div>
        <aside className="rounded-[2rem] border border-border bg-secondary/35 p-7 sm:p-9">
          <h2 className="font-display text-3xl">Plan your visit</h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Share your occasion, preferred date and any details that will help us understand the
            look you have in mind. The parlour will contact you to discuss the request and confirm
            availability.
          </p>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block text-sm text-primary underline underline-offset-4"
          >
            Ask on WhatsApp ↗
          </a>
        </aside>
      </section>

      <section className="bg-secondary/35 px-5 py-20">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[0.7fr_1.3fr] lg:px-8">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
              Good to know
            </p>
            <h2 className="mt-5 font-display text-4xl">Before you enquire</h2>
          </div>
          <Accordion
            type="single"
            collapsible
            className="rounded-[1.5rem] border border-border bg-card px-6"
          >
            <AccordionItem value="request">
              <AccordionTrigger className="text-left font-display text-xl">
                How do I request this service?
              </AccordionTrigger>
              <AccordionContent className="leading-7 text-muted-foreground">
                Use the appointment form to send your preferred date and time. This is a request,
                not a confirmed booking; the parlour will contact you to confirm.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="availability">
              <AccordionTrigger className="text-left font-display text-xl">
                Where can I check pricing and availability?
              </AccordionTrigger>
              <AccordionContent className="leading-7 text-muted-foreground">
                Contact the parlour directly for current pricing and availability. No prices or open
                appointment slots are published on this page.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="details">
              <AccordionTrigger className="text-left font-display text-xl">
                What details should I include?
              </AccordionTrigger>
              <AccordionContent className="leading-7 text-muted-foreground">
                You can mention the occasion, venue and number of people in the request notes so the
                parlour can follow up with relevant questions.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <span>© Varshini Beauty Parlour Chirala</span>
        <a href={`${homeUrl}#contact`} className="underline underline-offset-4">
          Contact and directions
        </a>
      </footer>
    </main>
  );
}
