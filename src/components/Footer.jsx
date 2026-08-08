import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext';

const Footer = () => {
  const { settings } = useApp();
  
  // LocalBusiness Schema markup for search engines
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "name": "Varshini Beauty Parlour Chirala",
    "image": "https://varshinibeautyparlourchirala.vercel.app/images/hero_bridal.png",
    "@id": "https://varshinibeautyparlourchirala.vercel.app/#beautysalon",
    "url": "https://varshinibeautyparlourchirala.vercel.app/",
    "telephone": settings.contact_phone,
    "priceRange": "$$",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Chirala Main Road",
      "addressLocality": "Chirala",
      "addressRegion": "Andhra Pradesh",
      "postalCode": "523155",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 15.8285514,
      "longitude": 80.1245084
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ],
      "opens": "09:00",
      "closes": "20:00"
    },
    "sameAs": [
      "https://www.instagram.com/ranjitha_chirala_makeup_artist"
    ]
  };

  return (
    <footer>
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-left py-8 border-t border-white/5">
        <div>
          <h4 className="font-serif text-[#D4A373] text-lg mb-3">Varshini Beauty Parlour</h4>
          <p className="text-sm text-text-muted max-w-xs">
            Experience premium bridal artistry and modern salon luxury under the guidance of lead designer Ranjitha Majeti in Chirala.
          </p>
        </div>
        <div>
          <h4 className="font-serif text-[#D4A373] text-lg mb-3">Opening Hours</h4>
          <p className="text-sm text-text-muted">{settings.business_hours}</p>
          <p className="text-sm text-text-muted mt-2">Appointment request active 24/7 online</p>
        </div>
        <div>
          <h4 className="font-serif text-[#D4A373] text-lg mb-3">Quick Navigation</h4>
          <ul className="text-sm text-text-muted space-y-1">
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li><a href="#services" className="hover:text-primary">Services</a></li>
            <li><a href="#contact" className="hover:text-primary">Book Appointment</a></li>
            <li><Link to="/admin/login" className="hover:text-primary">Admin Access</Link></li>
          </ul>
        </div>
      </div>
      
      <div className="border-t border-white/5 py-6 text-center text-xs text-text-muted">
        <p>&copy; {new Date().getFullYear()} VARSHINI BEAUTY PARLOUR CHIRALA. All Rights Reserved. | <a href="#" className="hover:text-primary">Back to Top</a></p>
      </div>

      {/* Inject JSON-LD structured schema */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />
    </footer>
  );
};

export default Footer;
