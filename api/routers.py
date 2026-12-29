import os
import json
import smtplib
import hashlib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
import httpx
from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from pydantic import BaseModel

from .database import get_db
from .models import (
    Booking, Service, Testimonial, Blog, Media, InstagramReel, AnalyticsEvent, Settings
)
from .ai_service import AIService

# Base Pydantic Schemas
class BookingCreate(BaseModel):
    name: str
    phone: str
    email: str
    service: str
    date: str
    time: str
    notes: Optional[str] = None

class AnalyticsEventCreate(BaseModel):
    event_type: str
    path: Optional[str] = None
    source: Optional[str] = None
    referrer: Optional[str] = None

# AI Schemas
class AIChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = None

# Create Sub-Routers
bookings_router = APIRouter(prefix="/bookings", tags=["bookings"])
services_router = APIRouter(prefix="/services", tags=["services"])
testimonials_router = APIRouter(prefix="/testimonials", tags=["testimonials"])
blogs_router = APIRouter(prefix="/blogs", tags=["blogs"])
media_router = APIRouter(prefix="/media", tags=["media"])
instagram_router = APIRouter(prefix="/instagram", tags=["instagram"])
analytics_router = APIRouter(prefix="/analytics", tags=["analytics"])
settings_router = APIRouter(prefix="/settings", tags=["settings"])
ai_router = APIRouter(prefix="/ai", tags=["ai"])

# ----------------- Helper Functions -----------------
def send_booking_email(booking: Booking, admin_email: str):
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    from_email = os.getenv("FROM_EMAIL", smtp_username or "no-reply@varshinibeautyparlour.com")

    if not smtp_username or not smtp_password:
        print(f"\n[EMAIL NOTIFICATION] New Booking Received: {booking.name} ({booking.phone}) for {booking.service} on {booking.date} at {booking.time}.\n")
        return

    try:
        msg = MIMEMultipart()
        msg['From'] = from_email
        msg['To'] = admin_email
        msg['Subject'] = f"New Appointment Booking Request - {booking.name}"

        body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #09090b; color: #f4f4f5; padding: 20px;">
                <div style="max-width: 600px; margin: auto; background-color: #121214; padding: 30px; border-radius: 8px; border: 1px solid #D4A373;">
                    <h2 style="color: #D4A373; text-align: center;">New Booking Request</h2>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373; width: 30%;">Client Name:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.name}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Phone:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.phone}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Email:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.email or 'N/A'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Service:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.service}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Preferred Date:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.date}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Preferred Time:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.time}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Notes:</td>
                            <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.notes or 'None'}</td>
                        </tr>
                    </table>
                    <div style="margin-top: 30px; text-align: center;">
                        <p style="font-size: 0.9rem; color: #a1a1aa;">Contact the client to confirm this booking.</p>
                    </div>
                </div>
            </body>
        </html>
        """
        msg.attach(MIMEText(body, 'html'))
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_username, smtp_password)
        server.sendmail(from_email, admin_email, msg.as_string())
        server.quit()
    except Exception as e:
        print(f"Error sending booking notification email: {e}")

def send_customer_booking_email(booking: Booking):
    if not booking.email:
        return

    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    from_email = os.getenv("FROM_EMAIL", smtp_username or "no-reply@varshinibeautyparlour.com")

    if not smtp_username or not smtp_password:
        print(f"\n[CUSTOMER EMAIL NOTIFICATION] Booking Confirmation sent to: {booking.email} for {booking.service} on {booking.date} at {booking.time}.\n")
        return

    try:
        msg = MIMEMultipart()
        msg['From'] = from_email
        msg['To'] = booking.email
        msg['Subject'] = f"Appointment Request Received - Varshini Beauty Parlour"

        body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #09090b; color: #f4f4f5; padding: 20px;">
                <div style="max-width: 600px; margin: auto; background-color: #121214; padding: 30px; border-radius: 8px; border: 1px solid #D4A373;">
                    <h2 style="color: #D4A373; text-align: center; font-family: 'Playfair Display', Georgia, serif;">Varshini Beauty Parlour Chirala</h2>
                    <h3 style="text-align: center; color: #f4f4f5; font-weight: normal;">Appointment Booking Confirmation</h3>
                    <p>Dear {booking.name},</p>
                    <p>Thank you for requesting an appointment with Varshini Beauty Parlour. We are excited to serve you!</p>
                    <p>Here are your booking request details:</p>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px; border: 1px solid rgba(212, 163, 115, 0.2);">
                        <tr>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373; width: 35%;">Service:</td>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.service}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Date:</td>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.date}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Time:</td>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f4f4f5;">{booking.time}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); font-weight: bold; color: #D4A373;">Status:</td>
                            <td style="padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.05); color: #D4A373; font-weight: bold; text-transform: uppercase;">Pending Confirmation</td>
                        </tr>
                    </table>
                    
                    <p style="margin-top: 20px;"><strong>What happens next?</strong></p>
                    <p>Our team will verify the schedule and contact you shortly via phone or WhatsApp at <strong>{booking.phone}</strong> to confirm your slot. If you need to make changes or have questions, please reach out to us directly:</p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="https://wa.me/919703384758?text=Hi%20there,%20I'm%20inquiring%20about%20my%20booking" 
                           style="background-color: #D4A373; color: #000000; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; display: inline-block;">
                            Chat on WhatsApp
                        </a>
                    </div>
                    
                    <p style="font-size: 0.85rem; color: #a1a1aa; text-align: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 20px; margin-top: 30px;">
                        Owner & Lead Artist: Ranjitha Majeti<br>
                        Phone: +91 97033 84758 | Email: s7569692021@gmail.com<br>
                        Varshini Beauty Parlour Chirala &copy; 2026
                    </p>
                </div>
            </body>
        </html>
        """
        msg.attach(MIMEText(body, 'html'))
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_username, smtp_password)
        server.sendmail(from_email, booking.email, msg.as_string())
        server.quit()
    except Exception as e:
        print(f"Error sending customer booking email: {e}")

def forward_to_make(booking: Booking):
    """Send the booking to Make.com, which adds it to Google Sheets."""
    # Keep this address out of the repository: anyone who has it can submit fake bookings.
    webhook_url = os.getenv("MAKE_WEBHOOK_URL", "").strip()
    if not webhook_url:
        print(f"ERROR: MAKE_WEBHOOK_URL is not set. Booking {booking.id} was not sent to Make.com.")
        return

    payload = {
        "name": booking.name,
        "phone": booking.phone,
        "email": booking.email or "",
        "service": booking.service,
        "date": booking.date,
        "time": booking.time,
        "message": booking.notes or ""
    }
    try:
        with httpx.Client(timeout=5.0) as client:
            response = client.post(webhook_url, data=payload)
        if response.is_error:
            print(f"ERROR: Make.com returned {response.status_code} for booking {booking.id}.")
    except Exception as e:
        # Log only the error type, because the message can contain the webhook address.
        print(f"ERROR: Could not send booking {booking.id} to Make.com: {type(e).__name__}")

# ----------------- Bookings Endpoints -----------------
@bookings_router.post("/")
def create_booking(request: BookingCreate, db: Session = Depends(get_db)):
    booking = Booking(
        name=request.name,
        phone=request.phone,
        email=request.email,
        service=request.service,
        date=request.date,
        time=request.time,
        notes=request.notes,
        status="pending"
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)

    # Fetch admin email
    admin_email_setting = db.query(Settings).filter(Settings.key == "admin_email").first()
    admin_email = admin_email_setting.value if admin_email_setting else "s7569692021@gmail.com"

    # Async/background notify (mocked cleanly as helper)
    send_booking_email(booking, admin_email)
    send_customer_booking_email(booking)
    
    forward_to_make(booking)

    return {"status": "success", "booking_id": booking.id, "message": "Appointment request submitted successfully."}

# ----------------- Services Endpoints -----------------
@services_router.get("/")
def get_services(db: Session = Depends(get_db)):
    services = db.query(Service).all()
    # Seeding helper if services are empty
    if not services:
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
        services = db.query(Service).all()
    return services

@services_router.get("/{slug_or_id}")
def get_service(slug_or_id: str, db: Session = Depends(get_db)):
    if slug_or_id.isdigit():
        service = db.query(Service).filter(Service.id == int(slug_or_id)).first()
    else:
        service = db.query(Service).filter(Service.slug == slug_or_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service

# ----------------- Testimonials Endpoints -----------------
@testimonials_router.get("/")
def get_testimonials(db: Session = Depends(get_db)):
    testimonials = db.query(Testimonial).all()
    # Seeding helper if empty
    if not testimonials:
        default_testimonials = [
            {"quote": "Ranjitha did an incredible job with my traditional Kanjeevaram wedding look! The makeup was flawless, felt so light, and lasted all day. Simply professional!", "author": "Siri Latha", "role": "Bride", "is_featured": True},
            {"quote": "Perfect place for facials and spa. The relaxing massage session was exactly what I needed. Highly recommend their skincare packages!", "author": "Anjali Devi", "role": "Regular Client", "is_featured": True},
            {"quote": "Loved the wedding party styling. My sisters and I received so many compliments. Ranjitha's eye for detail is outstanding.", "author": "Pooja Reddy", "role": "Event Client", "is_featured": True}
        ]
        for t in default_testimonials:
            testi = Testimonial(
                quote=t["quote"],
                author=t["author"],
                role=t["role"],
                is_featured=t["is_featured"]
            )
            db.add(testi)
        db.commit()
        testimonials = db.query(Testimonial).all()
    return testimonials

# ----------------- Blogs Endpoints -----------------
@blogs_router.get("/")
def get_blogs(db: Session = Depends(get_db)):
    # Standard users get published blogs
    return db.query(Blog).filter(Blog.status == "published").all()

@blogs_router.get("/{slug}")
def get_blog_detail(slug: str, db: Session = Depends(get_db)):
    blog = db.query(Blog).filter(Blog.slug == slug).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog article not found")
    return blog

# ----------------- Media/Gallery Endpoints -----------------
@media_router.get("/file/{media_id}")
def serve_media_file(media_id: int, db: Session = Depends(get_db)):
    media = db.query(Media).filter(Media.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media file not found")
    
    # Cache for 1 year in browser
    headers = {
        "Cache-Control": "public, max-age=31536000",
        "Content-Type": media.mime_type
    }
    return Response(content=media.data, headers=headers)

@media_router.get("/thumbnail/{media_id}")
def serve_media_thumbnail(media_id: int, db: Session = Depends(get_db)):
    media = db.query(Media).filter(Media.id == media_id).first()
    if not media or not media.thumbnail_data:
        # fallback to serving standard file
        if media:
            headers = {"Cache-Control": "public, max-age=31536000", "Content-Type": media.mime_type}
            return Response(content=media.data, headers=headers)
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    
    headers = {
        "Cache-Control": "public, max-age=31536000",
        "Content-Type": "image/webp"
    }
    return Response(content=media.thumbnail_data, headers=headers)

@media_router.get("/list")
def list_media(section: Optional[str] = None, db: Session = Depends(get_db)):
    # Returns metadata only, excluding raw blobs to keep query super lightweight
    query = db.query(
        Media.id, Media.filename, Media.mime_type, Media.file_size, Media.section, Media.is_pinned, Media.created_at
    )
    if section:
        query = query.filter(Media.section == section)
    media_list = query.order_by(Media.created_at.desc()).all()
    
    return [
        {
            "id": m.id,
            "filename": m.filename,
            "mime_type": m.mime_type,
            "file_size": m.file_size,
            "section": m.section,
            "is_pinned": m.is_pinned,
            "created_at": m.created_at,
            "image_url": f"/api/media/file/{m.id}",
            "thumbnail_url": f"/api/media/thumbnail/{m.id}" if m.mime_type.startswith("image") else None
        }
        for m in media_list
    ]

# ----------------- Instagram Endpoints -----------------
DEFAULT_THUMBNAILS = [
    "/images/hero_bridal.png",
    "/images/bridal_saree_look.png",
    "/images/engagement_look.png",
    "/images/hair_braid_flowers.png",
    "/images/hair_style_braid.png",
    "/images/party_makeup.png",
    "/images/skincare_facial.png",
    "/images/skincare_glow.png",
    "/images/birthday_makeup_1.png",
    "/images/nails_bridal.png"
]

def get_default_thumbnail(url: str) -> str:
    # Consistency hash mapping for URL to a local thumbnail
    hash_val = int(hashlib.md5(url.encode('utf-8')).hexdigest(), 16)
    idx = hash_val % len(DEFAULT_THUMBNAILS)
    return DEFAULT_THUMBNAILS[idx]

@instagram_router.get("/reels")
def get_reels(db: Session = Depends(get_db)):
    reels = db.query(InstagramReel).filter(InstagramReel.is_visible == True).order_by(InstagramReel.is_pinned.desc(), InstagramReel.created_at.desc()).all()
    
    # If no reels in DB, seed some beautiful mock reels to ensure immediate content!
    if not reels:
        mock_reels = [
            {"url": "https://www.instagram.com/reel/C8rM1tKyX6Z/", "caption": "Luxury Royal Gold Bridal Look for Siri Latha. Flawless HD makeup that lasts.", "publish_date": "2026-06-25"},
            {"url": "https://www.instagram.com/reel/C72B91opY3a/", "caption": "Traditional South Indian Muhurtham Look. Saree pleating, Jada accessories.", "publish_date": "2026-05-18"},
            {"url": "https://www.instagram.com/reel/C6m82XpxR90/", "caption": "Elegant Engagement Glow - soft waves and minimal radiant touch.", "publish_date": "2026-04-12"}
        ]
        for mr in mock_reels:
            reel = InstagramReel(
                url=mr["url"],
                caption=mr["caption"],
                publish_date=mr["publish_date"],
                thumbnail_url=get_default_thumbnail(mr["url"]),
                is_visible=True
            )
            db.add(reel)
        db.commit()
        reels = db.query(InstagramReel).filter(InstagramReel.is_visible == True).order_by(InstagramReel.is_pinned.desc(), InstagramReel.created_at.desc()).all()
    return reels

# ----------------- Analytics Endpoints -----------------
@analytics_router.post("/track")
def track_event(request: AnalyticsEventCreate, db: Session = Depends(get_db)):
    event = AnalyticsEvent(
        event_type=request.event_type,
        path=request.path,
        source=request.source or "direct",
        referrer=request.referrer
    )
    db.add(event)
    db.commit()
    return {"status": "success"}

# ----------------- Settings Endpoints -----------------
# The only settings returned publicly. Others, such as admin_email and gemini_api_key, stay private.
PUBLIC_SETTINGS = {
    "whatsapp_phone",
    "contact_phone",
    "business_hours",
    "google_maps_iframe",
    "google_reviews_link",
    "meta_title_general",
    "meta_description_general",
}

@settings_router.get("/")
def get_settings(db: Session = Depends(get_db)):
    settings_list = db.query(Settings).all()
    settings_dict = {s.key: s.value for s in settings_list}
    
    # Seeding default settings if empty
    defaults = {
        "admin_email": "s7569692021@gmail.com",
        "whatsapp_phone": "919703384758",
        "contact_phone": "+919703384758",
        "business_hours": "Mon - Sun: 9:00 AM - 8:00 PM",
        "google_maps_iframe": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3840.5!2d80.3525308!3d15.8204319!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4a4424b0f61639%3A0x4a7a25bf352cede7!2sVarshini%20Beauty%20Parlour!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
        "google_reviews_link": "https://share.google/j1UJa43TyOJhqfgnO",
        "meta_title_general": "VARSHINI BEAUTY PARLOUR CHIRALA | Professional Luxury Salon & Bridal Artistry",
        "meta_description_general": "Experience world-class bridal makeup, hair styling, skin care, and luxury spa packages by Ranjitha Majeti, the premier makeup artist in Chirala. Request an appointment today.",
        "gemini_api_key": ""
    }
    
    for key, value in defaults.items():
        if key not in settings_dict:
            setting = Settings(key=key, value=value)
            db.add(setting)
            settings_dict[key] = value
    
    if len(settings_dict.keys()) > len(settings_list):
        db.commit()

    return {k: v for k, v in settings_dict.items() if k in PUBLIC_SETTINGS}

# Helper to get gemini api key from env or db
def get_gemini_key(db: Session) -> Optional[str]:
    key = os.getenv("GEMINI_API_KEY")
    if not key:
        setting = db.query(Settings).filter(Settings.key == "gemini_api_key").first()
        if setting:
            key = setting.value
    return key

# ----------------- AI Assistant Endpoints -----------------
@ai_router.post("/chat")
async def ai_chat(request: AIChatRequest, db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.chat_assistant(request.message, request.history, api_key=gemini_key)
    return {"response": response}
