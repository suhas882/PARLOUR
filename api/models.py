import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, LargeBinary, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class Admin(Base):
    __tablename__ = "admins"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    reset_otp = Column(String, nullable=True)
    otp_expiry = Column(DateTime, nullable=True)

class Booking(Base):
    __tablename__ = "bookings"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    email = Column(String, nullable=True)
    service = Column(String, nullable=False) # service name or id
    date = Column(String, nullable=False) # YYYY-MM-DD
    time = Column(String, nullable=False) # HH:MM
    notes = Column(Text, nullable=True)
    status = Column(String, default="pending") # pending, confirmed, cancelled
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Service(Base):
    __tablename__ = "services"
    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    icon = Column(String, nullable=True) # emoji or icon name
    short_desc = Column(Text, nullable=True)
    long_desc = Column(Text, nullable=True)
    list_items = Column(Text, nullable=True) # JSON string of list items
    price = Column(String, nullable=True)
    image_url = Column(String, nullable=True) # can be local path or /api/media/file/{id}
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Testimonial(Base):
    __tablename__ = "testimonials"
    id = Column(Integer, primary_key=True, index=True)
    quote = Column(Text, nullable=False)
    author = Column(String, nullable=False)
    role = Column(String, nullable=True) # e.g. "Bride", "Event Client"
    is_featured = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Blog(Base):
    __tablename__ = "blogs"
    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    author = Column(String, default="Ranjitha Majeti")
    image_url = Column(String, nullable=True)
    meta_title = Column(String, nullable=True)
    meta_desc = Column(String, nullable=True)
    keywords = Column(String, nullable=True)
    status = Column(String, default="published") # draft, published, scheduled
    scheduled_publish_time = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Media(Base):
    __tablename__ = "media"
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    mime_type = Column(String, nullable=False)
    file_size = Column(Integer, nullable=False)
    data = Column(LargeBinary, nullable=False) # store image blob directly
    thumbnail_data = Column(LargeBinary, nullable=True) # store compressed thumbnail
    section = Column(String, default="gallery") # gallery, hero, service, instagram
    is_pinned = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class InstagramReel(Base):
    __tablename__ = "instagram_reels"
    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, unique=True, index=True, nullable=False)
    thumbnail_url = Column(String, nullable=True)
    caption = Column(Text, nullable=True)
    publish_date = Column(String, nullable=True)
    is_pinned = Column(Boolean, default=False)
    is_visible = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String, nullable=False) # page_view, instagram_click, google_click, call_click, booking_request, chat_query
    path = Column(String, nullable=True)
    source = Column(String, nullable=True) # device, country, etc (or direct, google)
    referrer = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Settings(Base):
    __tablename__ = "settings"
    key = Column(String, primary_key=True, index=True)
    value = Column(Text, nullable=True)
