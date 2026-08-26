import io
import os
import json
import datetime
import smtplib
import random
import hashlib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel, EmailStr
from PIL import Image

from .database import get_db
from .models import (
    Booking, Service, Testimonial, Blog, Media, InstagramReel, AnalyticsEvent, Settings, Admin
)
from .auth import get_current_admin, send_otp_email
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

class BookingStatusUpdate(BaseModel):
    status: str # confirmed, cancelled, pending

class ServiceCreate(BaseModel):
    slug: str
    name: str
    icon: Optional[str] = None
    short_desc: Optional[str] = None
    long_desc: Optional[str] = None
    list_items: List[str]
    price: Optional[str] = None
    image_url: Optional[str] = None

class TestimonialCreate(BaseModel):
    quote: str
    author: str
    role: Optional[str] = None
    is_featured: Optional[bool] = False

class BlogCreate(BaseModel):
    title: str
    content: str
    author: Optional[str] = "Ranjitha Majeti"
    image_url: Optional[str] = None
    meta_title: Optional[str] = None
    meta_desc: Optional[str] = None
    keywords: Optional[str] = None
    status: Optional[str] = "published"
    scheduled_publish_time: Optional[str] = None

class CustomReelCreate(BaseModel):
    url: str
    thumbnail_url: Optional[str] = None
    caption: Optional[str] = None
    publish_date: Optional[str] = None
    is_pinned: Optional[bool] = False

class AnalyticsEventCreate(BaseModel):
    event_type: str
    path: Optional[str] = None
    source: Optional[str] = None
    referrer: Optional[str] = None

class SettingsUpdate(BaseModel):
    settings: dict # key-value dictionary of settings to update

# AI Schemas
class AIChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = None

class AICaptionRequest(BaseModel):
    topic: str
    tone: Optional[str] = "luxury"

class AISeoRequest(BaseModel):
    content: str

class AIBlogRequest(BaseModel):
    topic: str
    keywords: Optional[str] = ""

class AIFaqRequest(BaseModel):
    service_name: str
    service_description: str

class AIContentRequest(BaseModel):
    page_area: str
    description: str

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
                        <p style="font-size: 0.9rem; color: #a1a1aa;">Manage your bookings on the Admin Dashboard panel.</p>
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

def process_and_compress_image(file_bytes: bytes, max_size=(1200, 1200), quality=75) -> bytes:
    try:
        img = Image.open(io.BytesIO(file_bytes))
        # Keep transparency channel if present, else convert to standard RGB
        if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
            pass
        else:
            img = img.convert('RGB')
        # Resize maintaining aspect ratio
        img.thumbnail(max_size, Image.Resampling.LANCZOS)
        out_buf = io.BytesIO()
        img.save(out_buf, format='WEBP', quality=quality)
        return out_buf.getvalue()
    except Exception as e:
        print(f"Error compressing image: {e}")
        return file_bytes # Fallback to raw file bytes if processing fails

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
    
    # Trigger Make.com webhook (to sync with Google Sheets)
    try:
        import httpx
        webhook_url = "https://hook.eu1.make.com/vsws8u75gg2c3345kpa3mipmmzl6y8ot"
        webhook_payload = {
            "name": booking.name,
            "phone": booking.phone,
            "email": booking.email or "",
            "service": booking.service,
            "date": booking.date,
            "time": booking.time,
            "message": booking.notes or ""
        }
        with httpx.Client(timeout=5.0) as client:
            client.post(webhook_url, data=webhook_payload)
    except Exception as e:
        print(f"Error triggering Make.com webhook: {e}")

    return {"status": "success", "booking_id": booking.id, "message": "Appointment request submitted successfully."}

@bookings_router.get("/")
def get_bookings(admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(Booking).order_by(Booking.date.desc(), Booking.time.desc()).all()

@bookings_router.put("/{booking_id}/status")
def update_booking_status(booking_id: int, request: BookingStatusUpdate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking.status = request.status
    db.commit()
    return {"status": "success", "message": f"Booking status updated to {request.status}."}

@bookings_router.delete("/{booking_id}")
def delete_booking(booking_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    db.delete(booking)
    db.commit()
    return {"status": "success", "message": "Booking deleted successfully."}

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

@services_router.post("/")
def create_service(request: ServiceCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    # Check duplicate slug
    existing = db.query(Service).filter(Service.slug == request.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Service with this slug already exists.")

    service = Service(
        slug=request.slug,
        name=request.name,
        icon=request.icon,
        short_desc=request.short_desc,
        long_desc=request.long_desc,
        list_items=json.dumps(request.list_items),
        price=request.price,
        image_url=request.image_url
    )
    db.add(service)
    db.commit()
    db.refresh(service)
    return service

@services_router.put("/{service_id}")
def update_service(service_id: int, request: ServiceCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    
    service.slug = request.slug
    service.name = request.name
    service.icon = request.icon
    service.short_desc = request.short_desc
    service.long_desc = request.long_desc
    service.list_items = json.dumps(request.list_items)
    service.price = request.price
    service.image_url = request.image_url
    
    db.commit()
    return service

@services_router.delete("/{service_id}")
def delete_service(service_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    db.delete(service)
    db.commit()
    return {"status": "success", "message": "Service deleted successfully."}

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

@testimonials_router.post("/")
def create_testimonial(request: TestimonialCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    testi = Testimonial(
        quote=request.quote,
        author=request.author,
        role=request.role,
        is_featured=request.is_featured
    )
    db.add(testi)
    db.commit()
    db.refresh(testi)
    return testi

@testimonials_router.put("/{id}")
def update_testimonial(id: int, request: TestimonialCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    testi = db.query(Testimonial).filter(Testimonial.id == id).first()
    if not testi:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    
    testi.quote = request.quote
    testi.author = request.author
    testi.role = request.role
    testi.is_featured = request.is_featured
    
    db.commit()
    return testi

@testimonials_router.delete("/{id}")
def delete_testimonial(id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    testi = db.query(Testimonial).filter(Testimonial.id == id).first()
    if not testi:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    db.delete(testi)
    db.commit()
    return {"status": "success", "message": "Testimonial deleted successfully."}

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

@blogs_router.post("/")
def create_blog(request: BlogCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    slug = request.title.lower().replace(" ", "-").replace("?", "").replace("&", "and")
    # check slug duplicate
    exists = db.query(Blog).filter(Blog.slug == slug).first()
    if exists:
        slug = f"{slug}-{random.randint(100, 999)}"

    blog = Blog(
        slug=slug,
        title=request.title,
        content=request.content,
        author=request.author,
        image_url=request.image_url,
        meta_title=request.meta_title or request.title,
        meta_desc=request.meta_desc,
        keywords=request.keywords,
        status=request.status,
    )
    db.add(blog)
    db.commit()
    db.refresh(blog)
    return blog

@blogs_router.put("/{blog_id}")
def update_blog(blog_id: int, request: BlogCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    blog = db.query(Blog).filter(Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    
    blog.title = request.title
    blog.content = request.content
    blog.author = request.author
    blog.image_url = request.image_url
    blog.meta_title = request.meta_title or request.title
    blog.meta_desc = request.meta_desc
    blog.keywords = request.keywords
    blog.status = request.status
    
    db.commit()
    return blog

@blogs_router.delete("/{blog_id}")
def delete_blog(blog_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    blog = db.query(Blog).filter(Blog.id == blog_id).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    db.delete(blog)
    db.commit()
    return {"status": "success", "message": "Blog deleted successfully."}

# ----------------- Media/Gallery Endpoints -----------------
@media_router.post("/upload")
async def upload_media(
    file: UploadFile = File(...),
    section: str = Form("gallery"),
    admin: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    # Accept only common formats
    if not file.content_type.startswith("image/") and not file.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="Only image or video files are allowed.")

    file_bytes = await file.read()
    
    # Defaults
    compressed_bytes = file_bytes
    thumbnail_bytes = None
    
    # Process images (compress, convert to WebP, extract thumbnail)
    if file.content_type.startswith("image/"):
        compressed_bytes = process_and_compress_image(file_bytes, max_size=(1200, 1200), quality=75)
        thumbnail_bytes = process_and_compress_image(file_bytes, max_size=(200, 200), quality=60)
        mime_type = "image/webp"
    else:
        mime_type = file.content_type # videos

    filename = file.filename.rsplit(".", 1)[0] + ".webp" if file.content_type.startswith("image/") else file.filename
    
    media = Media(
        filename=filename,
        mime_type=mime_type,
        file_size=len(compressed_bytes),
        data=compressed_bytes,
        thumbnail_data=thumbnail_bytes,
        section=section
    )
    db.add(media)
    db.commit()
    db.refresh(media)
    
    return {
        "status": "success",
        "media_id": media.id,
        "filename": media.filename,
        "image_url": f"/api/media/file/{media.id}",
        "thumbnail_url": f"/api/media/thumbnail/{media.id}" if thumbnail_bytes else None
    }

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

@media_router.delete("/{media_id}")
def delete_media(media_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    media = db.query(Media).filter(Media.id == media_id).first()
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    db.delete(media)
    db.commit()
    return {"status": "success", "message": "Media item deleted successfully."}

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

@instagram_router.post("/custom-reel")
def add_custom_reel(request: CustomReelCreate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    # Basic URL cleaning
    url = request.url.split("?")[0]
    # Check if duplicate url
    existing = db.query(InstagramReel).filter(InstagramReel.url == url).first()
    if existing:
        raise HTTPException(status_code=400, detail="Reel already added to website.")

    reel = InstagramReel(
        url=url,
        caption=request.caption or "Stunning makeover by Ranjitha Majeti",
        publish_date=request.publish_date or datetime.date.today().strftime("%Y-%m-%d"),
        thumbnail_url=request.thumbnail_url or get_default_thumbnail(url),
        is_pinned=request.is_pinned
    )
    db.add(reel)
    db.commit()
    db.refresh(reel)
    return reel

@instagram_router.put("/{reel_id}/toggle-visibility")
def toggle_reel_visibility(reel_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    reel = db.query(InstagramReel).filter(InstagramReel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Reel not found")
    reel.is_visible = not reel.is_visible
    db.commit()
    return {"status": "success", "message": f"Reel visibility set to {reel.is_visible}."}

@instagram_router.put("/{reel_id}/pin")
def pin_reel(reel_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    reel = db.query(InstagramReel).filter(InstagramReel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Reel not found")
    reel.is_pinned = not reel.is_pinned
    db.commit()
    return {"status": "success", "message": f"Reel pinned state set to {reel.is_pinned}."}

@instagram_router.delete("/{reel_id}")
def delete_reel(reel_id: int, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    reel = db.query(InstagramReel).filter(InstagramReel.id == reel_id).first()
    if not reel:
        raise HTTPException(status_code=404, detail="Reel not found")
    db.delete(reel)
    db.commit()
    return {"status": "success", "message": "Reel removed from website."}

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

@analytics_router.get("/dashboard")
def get_dashboard_analytics(admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    # Quick aggregate metrics
    total_bookings = db.query(func.count(Booking.id)).scalar()
    pending_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "pending").scalar()
    completed_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "confirmed").scalar()
    
    total_views = db.query(func.count(AnalyticsEvent.id)).filter(AnalyticsEvent.event_type == "page_view").scalar() or 0
    ig_clicks = db.query(func.count(AnalyticsEvent.id)).filter(AnalyticsEvent.event_type == "instagram_click").scalar() or 0
    google_clicks = db.query(func.count(AnalyticsEvent.id)).filter(AnalyticsEvent.event_type == "google_click").scalar() or 0
    call_clicks = db.query(func.count(AnalyticsEvent.id)).filter(AnalyticsEvent.event_type == "call_click").scalar() or 0
    chat_queries = db.query(func.count(AnalyticsEvent.id)).filter(AnalyticsEvent.event_type == "chat_query").scalar() or 0
    
    # Popular services ranking
    popular_services = db.query(
        Booking.service, func.count(Booking.id).label("count")
    ).group_by(Booking.service).order_by(func.count(Booking.id).desc()).all()
    
    # Traffic sources
    traffic_sources = db.query(
        AnalyticsEvent.source, func.count(AnalyticsEvent.id).label("count")
    ).filter(AnalyticsEvent.event_type == "page_view").group_by(AnalyticsEvent.source).order_by(func.count(AnalyticsEvent.id).desc()).all()
    
    # Monthly Bookings (simple list mock or real extraction)
    # We will query bookings count grouped by date for the last 30 days
    thirty_days_ago = datetime.datetime.utcnow() - datetime.timedelta(days=30)
    monthly_data = db.query(
        Booking.date, func.count(Booking.id).label("count")
    ).filter(Booking.created_at >= thirty_days_ago).group_by(Booking.date).all()

    return {
        "summary": {
            "total_bookings": total_bookings,
            "pending_bookings": pending_bookings,
            "completed_bookings": completed_bookings,
            "page_views": total_views,
            "instagram_clicks": ig_clicks,
            "google_clicks": google_clicks,
            "call_clicks": call_clicks,
            "chat_queries": chat_queries
        },
        "popular_services": [{"service": p[0], "count": p[1]} for p in popular_services],
        "traffic_sources": [{"source": t[0] or "direct", "count": t[1]} for t in traffic_sources],
        "monthly_bookings": [{"date": m[0], "count": m[1]} for m in monthly_data]
    }

# ----------------- Settings Endpoints -----------------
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
        "google_maps_iframe": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3840.4079867018317!2d80.1245084!3d15.8285514!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b01053f350ec9%3A0xaad61a5b81a5c68f!2sVarshini%20Beauty%20Parlour%2C%20Chirala!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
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
        
    return settings_dict

@settings_router.put("/")
def update_settings(request: SettingsUpdate, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    for key, value in request.settings.items():
        setting = db.query(Settings).filter(Settings.key == key).first()
        if setting:
            setting.value = str(value)
        else:
            setting = Settings(key=key, value=str(value))
            db.add(setting)
    db.commit()
    return {"status": "success", "message": "Settings updated successfully."}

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

@ai_router.post("/caption")
async def ai_caption(request: AICaptionRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.generate_caption(request.topic, request.tone, api_key=gemini_key)
    return {"response": response}

@ai_router.post("/seo")
async def ai_seo(request: AISeoRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.generate_seo_suggestions(request.content, api_key=gemini_key)
    return {"response": response}

@ai_router.post("/blog")
async def ai_blog(request: AIBlogRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.generate_blog(request.topic, request.keywords, api_key=gemini_key)
    return {"response": response}

@ai_router.post("/faq")
async def ai_faq(request: AIFaqRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.generate_faqs(request.service_name, request.service_description, api_key=gemini_key)
    return {"response": response}

@ai_router.post("/content-suggest")
async def ai_content_suggest(request: AIContentRequest, admin: Admin = Depends(get_current_admin), db: Session = Depends(get_db)):
    gemini_key = get_gemini_key(db)
    response = await AIService.suggest_content(request.page_area, request.description, api_key=gemini_key)
    return {"response": response}
