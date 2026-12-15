export const SERVICES = [
  {
    name: "Bridal Makeup",
    desc: "HD & airbrush bridal looks, saree draping and Poola Jada coordination.",
  },
  {
    name: "Marriage Function Makeup",
    desc: "Muhurtham, reception and family makeovers for every ritual.",
  },
  {
    name: "Engagement Makeup",
    desc: "Radiant, camera-ready styling for your engagement ceremony.",
  },
  {
    name: "Half Saree Function",
    desc: "Traditional half saree draping, ceremony makeup and floral accessories.",
  },
  { name: "Party Makeup", desc: "Polished eyes, luminous skin and hair for celebrations." },
  { name: "Birthday Makeup", desc: "Personalised makeup and hair styling for your day." },
  { name: "Photoshoot Makeup", desc: "Camera-ready looks that still feel beautifully like you." },
  { name: "Hair Styling", desc: "Cuts, colour, spa and traditional South Indian braids." },
  { name: "Facials & Skincare", desc: "HydraFacial, gold & diamond facials and tan removal." },
  { name: "Spa Packages", desc: "Aromatherapy, hot stone therapy and bridal pre-spa." },
  { name: "Manicure & Pedicure", desc: "Spa rituals, paraffin wax, gel extensions and nail art." },
  { name: "Events & Stalls", desc: "Live makeup, henna and hair styling stalls for events." },
] as const;

export function getServiceSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
