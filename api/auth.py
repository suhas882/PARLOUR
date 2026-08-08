import datetime
import random
import string
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from .database import get_db
from .models import Admin, Settings

# JWT Constants
SECRET_KEY = os.getenv("JWT_SECRET", "9f8a3d46a8d6e3c5a77f98d0c1b2f3e4") # Fallback key
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 # 24 Hours

import bcrypt

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
    except Exception:
        return False

def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def create_access_token(data: dict, expires_delta: datetime.timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_admin(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    admin = db.query(Admin).filter(Admin.username == username).first()
    if admin is None:
        raise credentials_exception
    return admin

def send_otp_email(to_email: str, otp: str):
    # SMTP details from env variables
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    from_email = os.getenv("FROM_EMAIL", smtp_username or "no-reply@varshinibeautyparlour.com")

    # If SMTP username/password are not set, log the OTP in the backend console (development fallback)
    if not smtp_username or not smtp_password:
        print("\n" + "="*50)
        print(f"DEVELOPMENT MODE: Reset OTP for {to_email} is {otp}")
        print("="*50 + "\n")
        return True

    try:
        msg = MIMEMultipart()
        msg['From'] = from_email
        msg['To'] = to_email
        msg['Subject'] = "Varshini Beauty Parlour - Admin Password Reset OTP"

        body = f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #09090b; color: #f4f4f5; padding: 20px;">
                <div style="max-width: 600px; margin: auto; background-color: #121214; padding: 30px; border-radius: 8px; border: 1px solid #D4A373;">
                    <h2 style="color: #D4A373; text-align: center;">Varshini Beauty Parlour Chirala</h2>
                    <h3 style="text-align: center; color: #f4f4f5;">Admin Password Reset Request</h3>
                    <p>Hello Admin,</p>
                    <p>We received a request to reset your admin password. Use the verification OTP below to complete the reset. This OTP is valid for 15 minutes.</p>
                    <div style="font-size: 2rem; font-weight: bold; text-align: center; color: #D4A373; letter-spacing: 5px; margin: 20px 0; padding: 10px; background-color: rgba(212, 163, 115, 0.1); border-radius: 4px;">
                        {otp}
                    </div>
                    <p>If you did not make this request, you can safely ignore this email.</p>
                    <br>
                    <p style="font-size: 0.8rem; color: #a1a1aa; text-align: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 20px;">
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
        server.sendmail(from_email, to_email, msg.as_string())
        server.quit()
        return True
    except Exception as e:
        print(f"Error sending SMTP mail: {e}")
        # Return true for safety locally, but log the error
        return False

@router.post("/login", response_model=Token)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.username == request.username).first()
    if not admin or not verify_password(request.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": admin.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/forgot-password")
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    # Retrieve configured admin email
    admin_email_setting = db.query(Settings).filter(Settings.key == "admin_email").first()
    configured_email = admin_email_setting.value if admin_email_setting else "s7569692021@gmail.com"

    if request.email.lower() != configured_email.lower():
        # Do not expose that the email is incorrect for security, just say we sent an OTP
        return {"message": "If the email matches our records, an OTP has been sent."}

    # Retrieve the admin account
    admin = db.query(Admin).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin account not found")

    # Generate 6-digit numeric OTP
    otp = "".join(random.choices(string.digits, k=6))
    admin.reset_otp = otp
    admin.otp_expiry = datetime.datetime.utcnow() + datetime.timedelta(minutes=15)
    db.commit()

    sent = send_otp_email(configured_email, otp)
    if not sent:
        raise HTTPException(status_code=500, detail="Failed to send OTP email")

    return {"message": "OTP has been sent to your registered email."}

@router.post("/reset-password")
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    admin_email_setting = db.query(Settings).filter(Settings.key == "admin_email").first()
    configured_email = admin_email_setting.value if admin_email_setting else "s7569692021@gmail.com"

    if request.email.lower() != configured_email.lower():
        raise HTTPException(status_code=400, detail="Invalid email address")

    admin = db.query(Admin).first()
    if not admin or not admin.reset_otp or admin.reset_otp != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if datetime.datetime.utcnow() > admin.otp_expiry:
        raise HTTPException(status_code=400, detail="OTP has expired")

    admin.hashed_password = get_password_hash(request.new_password)
    admin.reset_otp = None
    admin.otp_expiry = None
    db.commit()

    return {"message": "Password reset successful."}

@router.get("/me")
def check_me(admin: Admin = Depends(get_current_admin)):
    return {"username": admin.username}
