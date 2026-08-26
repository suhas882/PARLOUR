import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base, SessionLocal
from .models import Admin, Settings
from .auth import router as auth_router, get_password_hash
from .routers import (
    bookings_router, services_router, testimonials_router,
    blogs_router, media_router, instagram_router, analytics_router,
    settings_router, ai_router
)

# Create all database tables on start
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Varshini Beauty Parlour API",
    description="Backend API for Premium Salon and AI Features",
    version="1.0.0",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

from fastapi.responses import JSONResponse
from fastapi import Request

@app.exception_handler(Exception)
def global_exception_handler(request: Request, exc: Exception):
    import traceback
    return JSONResponse(
        status_code=500,
        content={
            "error": str(exc),
            "type": type(exc).__name__,
            "traceback": traceback.format_exc()
        }
    )

# Configure CORS Middleware
# Allows development client (localhost:5173) and Vercel domains to fetch backend endpoints
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Vercel domain if desired
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all API routers
app.include_router(auth_router)
app.include_router(bookings_router, prefix="/api")
app.include_router(services_router, prefix="/api")
app.include_router(testimonials_router, prefix="/api")
app.include_router(blogs_router, prefix="/api")
app.include_router(media_router, prefix="/api")
app.include_router(instagram_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(settings_router, prefix="/api")
app.include_router(ai_router, prefix="/api")

@app.on_event("startup")
def startup_db_seeding():
    db = SessionLocal()
    try:
        # 1. Seed Admin account if none exists
        admin = db.query(Admin).first()
        if not admin:
            username = os.getenv("ADMIN_USERNAME", "admin")
            password = os.getenv("ADMIN_PASSWORD", "Varshini@2026")
            hashed = get_password_hash(password)
            default_admin = Admin(
                username=username,
                hashed_password=hashed
            )
            db.add(default_admin)
            db.commit()
            print(f"SEEDING: Default admin user created. Username: {username}, Password: {password}")
        
        # 2. Seed Default Settings if none exists
        admin_email = db.query(Settings).filter(Settings.key == "admin_email").first()
        if not admin_email:
            defaults = {
                "admin_email": "s7569692021@gmail.com",
                "whatsapp_phone": "919703384758",
                "contact_phone": "+919703384758",
                "business_hours": "Mon - Sun: 9:00 AM - 8:00 PM",
                "google_maps_iframe": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3840.4079867018317!2d80.1245084!3d15.8285514!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b01053f350ec9%3A0xaad61a5b81a5c68f!2sVarshini%20Beauty%20Parlour%2C%20Chirala!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
                "google_reviews_link": "https://share.google/j1UJa43TyOJhqfgnO",
                "meta_title_general": "VARSHINI BEAUTY PARLOUR CHIRALA | Professional Luxury Salon & Bridal Artistry",
                "meta_description_general": "Experience world-class bridal makeup, hair styling, skin care, and luxury spa packages by Ranjitha Majeti, the premier makeup artist in Chirala. Request an appointment today.",
                "gemini_api_key": ""
            }
            for k, v in defaults.items():
                setting = Settings(key=k, value=v)
                db.add(setting)
            db.commit()
            print("SEEDING: Default configurations seeded into the Settings table.")

        # 3. Seed Default Services if none exists
        from .models import Service
        import json
        services_count = db.query(Service).count()
        if services_count == 0:
            default_services = [
                {"slug": "hair-styling", "name": "Hair Styling", "icon": "✂️", "short_desc": "Cuts, coloring, and traditional South Indian hair styling by expert professionals.", "list_items": ["Traditional South Indian Braids & Poola Jada", "Women's Haircut, Blowouts & Styling", "Hair Coloring, Highlights & Balayage", "Deep Conditioning & Hair Spa Treatments"]},
                {"slug": "manicure-pedicure", "name": "Manicure & Pedicure", "icon": "💅", "short_desc": "Luxury nail care and aesthetic detailing using premium, long-lasting polishes.", "list_items": ["Spa Manicure with scrub & massage", "Paraffin Wax hand treatment", "Luxury Pedicure with herbal foot bath", "Gel nail extensions & nail art"]},
                {"slug": "facials-skincare", "name": "Facials & Skincare", "icon": "✨", "short_desc": "Rejuvenating treatments tailored to your skin type for a natural, glowing finish.", "list_items": ["HydraFacial deep hydration", "Gold & Diamond facial therapies", "Anti-aging skincare routines", "Herbal tan removal & peeling packs"]},
                {"slug": "spa-packages", "name": "Spa Packages", "icon": "🧖‍♀️", "short_desc": "Indulge in our soothing body massages, aromatherapy, and hot stone spa treatments.", "list_items": ["Full body Swedish massage", "Aromatherapy stress relief", "Hot stone muscle therapy", "Bridal pre-spa complete package"]},
                {"slug": "bridal-makeup", "name": "Bridal Makeup", "icon": "💄", "short_desc": "Comprehensive traditional and HD bridal packages for your special day.", "list_items": ["HD & Airbrush bridal makeup", "Traditional South Indian styling", "Premium saree draping & pleating", "Poola Jada flowers coordination"]},
                {"slug": "Marriage-makeup", "name": "Marriage Function Makeup", "icon": "💑", "short_desc": "Elegant makeup services for brides, families, and marriage functions.", "list_items": ["Muhurtham bridal traditional makeovers", "Groom styling & grooming services", "Bridesmaid & family guest styling", "Touch-up support on-site"]},
                {"slug": "engagement-makeup", "name": "Engagement Makeup", "icon": "💍", "short_desc": "Stunning, radiant makeup tailored for engagement ceremonies.", "list_items": ["Haldi / Mehendi ceremony styling", "Engagement radiant dew makeovers", "Modern saree/lehenga draping", "Soft curls & floral styling"]},
                {"slug": "party-makeup", "name": "Party Makeup", "icon": "🎊", "short_desc": "Glamorous and elegant looks tailored for parties and social events.", "list_items": ["Sleek high-glam looks", "Bold eyes & red carpet hair", "Contoured glowing complexion", "Quick saree draping services"]},
                {"slug": "birthday", "name": "Birthday Makeup", "icon": "🥳", "short_desc": "Glam up on your birthday with our customized makeup and hair styling services.", "list_items": ["Fresh glowing youthful makeup", "Glitter eyes & custom styling", "Soft beach waves hair styling", "Accessories settings"]},
                {"slug": "photoshoot-makeup", "name": "Photoshoot Makeup", "icon": "📸", "short_desc": "Professional camera-ready makeup for media appearances and shoots.", "list_items": ["Matte camera-ready finish", "Fashion editorial makeup styling", "Studio hair prep", "Indoor & outdoor lighting adaptations"]},
                {"slug": "mature-functions", "name": "Half Saree Function", "icon": "👗", "short_desc": "Traditional half saree draping, ceremony makeup, and floral hair accessories.", "list_items": ["Traditional Langa Voni draping", "Voni ceremony makeup design", "Classic hair pleat with flowers", "South Indian temple jewelry settings"]},
                {"slug": "events", "name": "Events & Stalls", "icon": "🎉", "short_desc": "Managed beauty stalls and professional guest styling for bulk functions.", "list_items": ["Corporate beauty event setups", "Bulk guest styling services", "Live makeup/henna/hair styling stalls", "Custom wedding package kiosks"]}
            ]
            for s in default_services:
                srv = Service(
                    slug=s["slug"],
                    name=s["name"],
                    icon=s["icon"],
                    short_desc=s["short_desc"],
                    list_items=json.dumps(s["list_items"]),
                    price="Call for Pricing"
                )
                db.add(srv)
            db.commit()
            print("SEEDING: 12 core services successfully seeded into database.")
            
    except Exception as e:
        print(f"Startup Seeding Error: {e}")
    finally:
        db.close()

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "Varshini Beauty Parlour Chirala API"}
