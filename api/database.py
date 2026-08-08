import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

if os.getenv("VERCEL") == "1":
    DB_PATH = "/tmp/parlour.db"
else:
    DB_PATH = os.path.join(BASE_DIR, "parlour.db")

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH}")

# Adjust connection arguments based on database type (e.g. check if sqlite)
if DATABASE_URL.startswith("sqlite"):
    # SQLite requires check_same_thread=False for multiple threads
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    # Postgres configuration
    # Vercel serverless needs SSL mode by default for secure databases like Neon or Supabase
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
