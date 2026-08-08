import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    admin_email: "s7569692021@gmail.com",
    whatsapp_phone: "919703384758",
    contact_phone: "+919703384758",
    business_hours: "Mon - Sun: 9:00 AM - 8:00 PM",
    google_maps_iframe: "",
    google_reviews_link: "https://share.google/j1UJa43TyOJhqfgnO",
    meta_title_general: "VARSHINI BEAUTY PARLOUR CHIRALA",
    meta_description_general: "Professional luxury salon & bridal artistry in Chirala"
  });
  const [services, setServices] = useState([
    {"id": 1, "slug": "hair-styling", "name": "Hair Styling", "icon": "✂️", "short_desc": "Cuts, coloring, and traditional South Indian hair styling by expert professionals.", "list_items": JSON.stringify(["Traditional South Indian Braids & Poola Jada", "Women's Haircut, Blowouts & Styling", "Hair Coloring, Highlights & Balayage", "Deep Conditioning & Hair Spa Treatments"]), "price": "Call for Pricing"},
    {"id": 2, "slug": "manicure-pedicure", "name": "Manicure & Pedicure", "icon": "💅", "short_desc": "Luxury nail care and aesthetic detailing using premium, long-lasting polishes.", "list_items": JSON.stringify(["Spa Manicure with scrub & massage", "Paraffin Wax hand treatment", "Luxury Pedicure with herbal foot bath", "Gel nail extensions & nail art"]), "price": "Call for Pricing"},
    {"id": 3, "slug": "facials-skincare", "name": "Facials & Skincare", "icon": "✨", "short_desc": "Rejuvenating treatments tailored to your skin type for a natural, glowing finish.", "list_items": JSON.stringify(["HydraFacial deep hydration", "Gold & Diamond facial therapies", "Anti-aging skincare routines", "Herbal tan removal & peeling packs"]), "price": "Call for Pricing"},
    {"id": 4, "slug": "spa-packages", "name": "Spa Packages", "icon": "🧖‍♀️", "short_desc": "Indulge in our soothing body massages, aromatherapy, and hot stone spa treatments.", "list_items": JSON.stringify(["Full body Swedish massage", "Aromatherapy stress relief", "Hot stone muscle therapy", "Bridal pre-spa complete package"]), "price": "Call for Pricing"},
    {"id": 5, "slug": "bridal-makeup", "name": "Bridal Makeup", "icon": "💄", "short_desc": "Comprehensive traditional and HD bridal packages for your special day.", "list_items": JSON.stringify(["HD & Airbrush bridal makeup", "Traditional South Indian styling", "Premium saree draping & pleating", "Poola Jada flowers coordination"]), "price": "Call for Pricing"},
    {"id": 6, "slug": "Marriage-makeup", "name": "Marriage Function Makeup", "icon": "💑", "short_desc": "Elegant makeup services for brides, families, and marriage functions.", "list_items": JSON.stringify(["Muhurtham bridal traditional makeovers", "Groom styling & grooming services", "Bridesmaid & family guest styling", "Touch-up support on-site"]), "price": "Call for Pricing"},
    {"id": 7, "slug": "engagement-makeup", "name": "Engagement Makeup", "icon": "💍", "short_desc": "Stunning, radiant makeup tailored for engagement ceremonies.", "list_items": JSON.stringify(["Haldi / Mehendi ceremony styling", "Engagement radiant dew makeovers", "Modern saree/lehenga draping", "Soft curls & floral styling"]), "price": "Call for Pricing"},
    {"id": 8, "slug": "party-makeup", "name": "Party Makeup", "icon": "🎊", "short_desc": "Glamorous and elegant looks tailored for parties and social events.", "list_items": JSON.stringify(["Sleek high-glam looks", "Bold eyes & red carpet hair", "Contoured glowing complexion", "Quick saree draping services"]), "price": "Call for Pricing"},
    {"id": 9, "slug": "birthday", "name": "Birthday Makeup", "icon": "🥳", "short_desc": "Glam up on your birthday with our customized makeup and hair styling services.", "list_items": JSON.stringify(["Fresh glowing youthful makeup", "Glitter eyes & custom styling", "Soft beach waves hair styling", "Accessories settings"]), "price": "Call for Pricing"},
    {"id": 10, "slug": "photoshoot-makeup", "name": "Photoshoot Makeup", "icon": "📸", "short_desc": "Professional camera-ready makeup for media appearances and shoots.", "list_items": JSON.stringify(["Matte camera-ready finish", "Fashion editorial makeup styling", "Studio hair prep", "Indoor & outdoor lighting adaptations"]), "price": "Call for Pricing"},
    {"id": 11, "slug": "mature-functions", "name": "Half Saree Function", "icon": "👗", "short_desc": "Traditional half saree draping, ceremony makeup, and floral hair accessories.", "list_items": JSON.stringify(["Traditional Langa Voni draping", "Voni ceremony makeup design", "Classic hair pleat with flowers", "South Indian temple jewelry settings"]), "price": "Call for Pricing"},
    {"id": 12, "slug": "events", "name": "Events & Stalls", "icon": "🎉", "short_desc": "Managed beauty stalls and professional guest styling for bulk functions.", "list_items": JSON.stringify(["Corporate beauty event setups", "Bulk guest styling services", "Live makeup/henna/hair styling stalls", "Custom wedding package kiosks"]), "price": "Call for Pricing"}
  ]);
  const [loading, setLoading] = useState(true);

  const fetchSettingsAndServices = async () => {
    try {
      setLoading(true);
      // Fetch settings
      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings(prev => ({ ...prev, ...settingsData }));
      }
      
      // Fetch services
      const servicesRes = await fetch('/api/services');
      if (servicesRes.ok) {
        const servicesData = await servicesRes.json();
        setServices(servicesData);
      }
    } catch (err) {
      console.error("Error loading application context data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsAndServices();
  }, []);

  return (
    <AppContext.Provider value={{ settings, setSettings, services, setServices, loading, refreshData: fetchSettingsAndServices }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
