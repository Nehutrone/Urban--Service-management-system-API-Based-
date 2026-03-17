from fastapi import FastAPI, Depends, Form, HTTPException, status, UploadFile, File
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from typing import List, Optional
from sqlalchemy.orm import Session
from jose import jwt, JWTError
from passlib.context import CryptContext
from datetime import datetime, timedelta
from database import engine, Base, get_db
from typing import List
import models
import schemas
import os
import shutil


app = FastAPI()
models.Base.metadata.create_all(bind=engine)

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # frontend ka URL yaha daal sakti ho
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
allow_origins=[
    "http://localhost:5500",
    "http://127.0.0.1:5500"
]

# ==================== STATIC FILES ====================
PROFILE_UPLOAD_DIR = "app/static/avatars"
os.makedirs(PROFILE_UPLOAD_DIR, exist_ok=True)
INVOICE_UPLOAD_DIR = "app/static/invoices"
os.makedirs(INVOICE_UPLOAD_DIR, exist_ok=True)

app.mount("/static", StaticFiles(directory="app/static"), name="static")


# ==================== AUTH CONFIG ====================
SECRET_KEY = "your_super_secret_key_change_this_in_production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")


# ==================== UTILS ====================
def hash_password(password: str):
    return pwd_context.hash(password[:72])


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain[:72], hashed)

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        return None


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    email = payload.get("sub")
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ==================== ROLE DEPENDENCIES ====================
def admin_only(user: models.User = Depends(get_current_user)):
    if user.role != models.UserRole.admin:
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


def customer_only(user: models.User = Depends(get_current_user)):
    if user.role != models.UserRole.customer:
        raise HTTPException(status_code=403, detail="Customer access required")
    return user


def serviceman_only(user: models.User = Depends(get_current_user)):
    if user.role != models.UserRole.serviceman:
        raise HTTPException(status_code=403, detail="Serviceman access required")
    return user


# ==================== AUTH ROUTES ====================
@app.post("/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    
    hashed_pwd = hash_password(user.password)
    new_user = models.User(email=user.email, password=hashed_pwd, role=user.role)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # 🔔 Notify admin about new customer registration
    if new_user.role == models.UserRole.customer:
        admins = db.query(models.User).filter(models.User.role == models.UserRole.admin).all()
        for admin in admins:
            notification = models.Notification(
                user_id=admin.id,
                title="New Customer Registration",
                message=f"New customer registered: {new_user.email}",
                type="new_registration",
                reference_id=new_user.id
            )
            db.add(notification)
        db.commit()
    
    return new_user


@app.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()

    if not user or not verify_password(form_data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token(data={"sub": user.email, "role": user.role.value})
    return {"access_token": token, "token_type": "bearer"}


@app.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.get("/users", response_model=List[schemas.UserOut])
def get_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return users


@app.get("/logout")
def logout():
    return {"message": "Please remove the token from the client to logout."}


# ==================== PROFILE ROUTES ====================
@app.post("/profile", response_model=schemas.ProfileOut)
def create_profile(
    name: str = Form(...),
    phone: str = Form(...),
    address: str = Form(None),
    city: str = Form(None),
    pincode: str = Form(None),
    bio: str = Form(None),
    avatar: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    avatar_url = None
    if avatar:
        avatar_path = f"{PROFILE_UPLOAD_DIR}/{avatar.filename}"
        with open(avatar_path, "wb") as f:
            shutil.copyfileobj(avatar.file, f)
        avatar_url = f"/static/avatars/{avatar.filename}"

    profile = models.Profile(
        user_id=current_user.id,
        name=name,
        phone=phone,
        address=address,
        city=city,
        pincode=pincode,
        bio=bio,
        avatar_url=avatar_url
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@app.get("/profile/{profile_id}", response_model=schemas.ProfileOut)
def get_profile(
    profile_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    profile = db.query(models.Profile).filter(models.Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@app.get("/profiles", response_model=List[schemas.ProfileOut])
def get_all_profiles(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    profiles = db.query(models.Profile).offset(skip).limit(limit).all()
    return profiles


@app.put("/profile/{profile_id}", response_model=schemas.ProfileOut)
def update_profile(
    profile_id: int,
    name: str = Form(None),
    phone: str = Form(None),
    address: str = Form(None),
    city: str = Form(None),
    pincode: str = Form(None),
    bio: str = Form(None),
    avatar: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    profile = db.query(models.Profile).filter(models.Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    if avatar:
        avatar_path = f"{PROFILE_UPLOAD_DIR}/{avatar.filename}"
        with open(avatar_path, "wb") as f:
            shutil.copyfileobj(avatar.file, f)
        profile.avatar_url = f"/static/avatars/{avatar.filename}"

    if name is not None:
        profile.name = name
    if phone is not None:
        profile.phone = phone
    if address is not None:
        profile.address = address
    if city is not None:
        profile.city = city
    if pincode is not None:
        profile.pincode = pincode
    if bio is not None:
        profile.bio = bio

    db.commit()
    db.refresh(profile)
    return profile


@app.delete("/profile/{profile_id}")
def delete_profile(
    profile_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    profile = db.query(models.Profile).filter(models.Profile.id == profile_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    if profile.avatar_url:
        file_path = profile.avatar_url.replace("/static", "app/static")
        if os.path.exists(file_path):
            os.remove(file_path)

    db.delete(profile)
    db.commit()
    return {"message": "Profile deleted successfully"}


# ==================== SERVICEMAN ROUTES ====================
from fastapi import status

@app.post("/servicemen", response_model=schemas.ServicemanOut)
def create_serviceman(
    user_id: int = Form(...),
    phone: str = Form(...),
    email: str = Form(...),
    skills: str = Form(None),
    service_area: str = Form(None),
    rating: float = Form(0.0),
    is_verified: bool = Form(False),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    serviceman = models.Servicemen(
        user_id=user_id,
        phone=phone,
        email=email,
        skills=skills,
        service_area=service_area,
        rating=rating,
        is_verified=is_verified
    )
    db.add(serviceman)
    db.commit()
    db.refresh(serviceman)

    return serviceman

@app.get("/servicemen/", response_model=List[schemas.ServicemanOut])
def get_servicemen(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Servicemen).offset(skip).limit(limit).all()


@app.get("/servicemen/{serviceman_id}", response_model=schemas.ServicemanOut)
def get_serviceman(
    serviceman_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    serviceman = db.query(models.Servicemen).filter(models.Servicemen.id == serviceman_id).first()
    if serviceman is None:
        raise HTTPException(status_code=404, detail="Serviceman not found")
    return serviceman


# Get top-rated servicemen by category (for customer selection)
@app.get("/servicemen/top-rated/{category}", response_model=List[schemas.ServicemanOut])
def get_top_servicemen(
    category: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    servicemen = db.query(models.Servicemen).filter(
        models.Servicemen.is_verified == True,
        models.Servicemen.skills.contains(category)
    ).order_by(models.Servicemen.rating.desc()).limit(10).all()
    
    return servicemen


@app.put("/servicemen/{serviceman_id}", response_model=schemas.ServicemanOut)
def update_serviceman(
    serviceman_id: int,
    phone: str = Form(None),
    email: str = Form(None),
    skills: str = Form(None),
    rating: float = Form(None),
    service_area: str = Form(None),
    is_verified: bool = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    serviceman = db.query(models.Servicemen).filter(models.Servicemen.id == serviceman_id).first()

    if not serviceman:
        raise HTTPException(status_code=404, detail="Serviceman not found")

    if phone is not None:
        serviceman.phone = phone
    if email is not None:
        serviceman.email = email
    if skills is not None:
        serviceman.skills = skills
    if rating is not None:
        serviceman.rating = rating
    if service_area is not None:
        serviceman.service_area = service_area
    if is_verified is not None:
        serviceman.is_verified = is_verified

    db.commit()
    db.refresh(serviceman)
    return serviceman


@app.delete("/servicemen/{serviceman_id}")
def delete_serviceman(
    serviceman_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    serviceman = db.query(models.Servicemen).filter(models.Servicemen.id == serviceman_id).first()

    if serviceman is None:
        raise HTTPException(status_code=404, detail="Serviceman not found")

    db.delete(serviceman)
    db.commit()
    return {"message": "Serviceman deleted successfully"}


# ==================== SERVICE ROUTES ====================
@app.post("/service/", response_model=schemas.ServiceOut)
def create_service(
    service: schemas.ServiceCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    db_service = models.Services(**service.dict())
    db.add(db_service)
    db.commit()
    db.refresh(db_service)
    return db_service


@app.get("/services/", response_model=List[schemas.ServiceOut])
def get_all_services(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    services = db.query(models.Services).offset(skip).limit(limit).all()
    return services


@app.get("/services/{service_id}", response_model=schemas.ServiceOut)
def get_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    service = db.query(models.Services).filter(models.Services.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


@app.put("/services/{service_id}", response_model=schemas.ServiceOut)
def update_service(
    service_id: int,
    service_update: schemas.ServiceUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    service = db.query(models.Services).filter(models.Services.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    update_data = service_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(service, field, value)

    db.commit()
    db.refresh(service)
    return service


@app.delete("/services/{service_id}")
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    service = db.query(models.Services).filter(models.Services.id == service_id).first()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")

    db.delete(service)
    db.commit()
    return {"message": "Service deleted successfully"}


# ==================== BOOKING ROUTES ====================
@app.post("/bookings/", response_model=schemas.BookingOut)
def create_booking(
    booking: schemas.BookingCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(customer_only)
):
    # Create booking
    new_booking = models.Booking(
        customer_id=current_user.id,
        service_id=booking.service_id,
        serviceman_id=booking.serviceman_id,
        scheduled_at=booking.scheduled_at,
        address=booking.address,
        notes=booking.notes,
        status=models.BookingStatus.requested
    )
    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)
    
    # 🔔 Notify serviceman about new booking
    if booking.serviceman_id:
        service = db.query(models.Services).filter(models.Services.id == booking.service_id).first()
        notification = models.Notification(
            user_id=booking.serviceman_id,
            title="New Booking Request",
            message=f"New booking for {service.service_name} from customer",
            type="new_booking",
            reference_id=new_booking.id
        )
        db.add(notification)
        db.commit()
    
    return new_booking


@app.get("/bookings/", response_model=List[schemas.BookingOut])
def get_bookings(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Admin sees all bookings
    if current_user.role == models.UserRole.admin:
        bookings = db.query(models.Booking).offset(skip).limit(limit).all()
    # Customer sees their bookings
    elif current_user.role == models.UserRole.customer:
        bookings = db.query(models.Booking).filter(
            models.Booking.customer_id == current_user.id
        ).offset(skip).limit(limit).all()
    # Serviceman sees their assigned bookings
    elif current_user.role == models.UserRole.serviceman:
        bookings = db.query(models.Booking).filter(
            models.Booking.serviceman_id == current_user.id
        ).offset(skip).limit(limit).all()
    else:
        bookings = []
    
    return bookings


@app.get("/bookings/{booking_id}", response_model=schemas.BookingOut)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking


# Serviceman accepts booking
@app.put("/bookings/{booking_id}/accept", response_model=schemas.BookingOut)
def accept_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(serviceman_only)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    
    if not booking:
        raise HTTPException(404, "Booking not found")
    
    if booking.serviceman_id != current_user.id:
        raise HTTPException(403, "Not your booking")
    
    booking.status = models.BookingStatus.accepted
    db.commit()
    db.refresh(booking)
    
    # 🔔 Notify customer about acceptance
    notification = models.Notification(
        user_id=booking.customer_id,
        title="Booking Accepted!",
        message=f"Your booking has been accepted by the serviceman",
        type="booking_accepted",
        reference_id=booking.id
    )
    db.add(notification)
    db.commit()
    
    return booking


# Serviceman rejects booking
@app.put("/bookings/{booking_id}/reject", response_model=schemas.BookingOut)
def reject_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(serviceman_only)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    
    if not booking:
        raise HTTPException(404, "Booking not found")
    
    if booking.serviceman_id != current_user.id:
        raise HTTPException(403, "Not your booking")
    
    booking.status = models.BookingStatus.cancelled
    db.commit()
    db.refresh(booking)
    
    # 🔔 Notify customer about rejection
    notification = models.Notification(
        user_id=booking.customer_id,
        title="Booking Rejected",
        message=f"Your booking has been rejected. Please choose another serviceman.",
        type="booking_rejected",
        reference_id=booking.id
    )
    db.add(notification)
    db.commit()
    
    return booking


# Mark booking as completed
@app.put("/bookings/{booking_id}/complete", response_model=schemas.BookingOut)
def complete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(serviceman_only)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    
    if not booking:
        raise HTTPException(404, "Booking not found")
    
    if booking.serviceman_id != current_user.id:
        raise HTTPException(403, "Not your booking")
    
    booking.status = models.BookingStatus.completed
    db.commit()
    db.refresh(booking)
    
    # 🔔 Notify customer about completion
    notification = models.Notification(
        user_id=booking.customer_id,
        title="Service Completed!",
        message=f"Your service has been completed. Please make payment.",
        type="booking_completed",
        reference_id=booking.id
    )
    db.add(notification)
    db.commit()
    
    return booking


@app.put("/bookings/{booking_id}", response_model=schemas.BookingOut)
def update_booking(
    booking_id: int,
    booking_update: schemas.BookingUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    update_data = booking_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(booking, field, value)

    db.commit()
    db.refresh(booking)
    return booking


@app.delete("/bookings/{booking_id}")
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    db.delete(booking)
    db.commit()
    return {"message": "Booking deleted successfully"}


# ==================== CHARGES ROUTES ====================
@app.post("/charges", response_model=schemas.ChargeOut)
def create_charge(
    charge: schemas.ChargeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(serviceman_only)
):
    booking = db.query(models.Booking).filter(models.Booking.id == charge.booking_id).first()
    if not booking:
        raise HTTPException(404, "Booking not found")

    # Check if serviceman owns this booking
    if booking.serviceman_id != current_user.id:
        raise HTTPException(403, "Not your booking")

    if booking.charge:
        raise HTTPException(400, "Charge already exists")
    
    # Calculate subtotal and total
    subtotal = charge.base_price + charge.extra_charges
    total = subtotal + charge.taxes - charge.discount
    
    db_charge = models.Charges(
        booking_id=charge.booking_id,
        base_price=charge.base_price,
        extra_charges=charge.extra_charges,
        subtotal=subtotal,
        taxes=charge.taxes,
        discount=charge.discount,
        total=total,
        notes=charge.notes,
        created_by=current_user.id
    )
    db.add(db_charge)
    db.commit()
    db.refresh(db_charge)
    
    # 🔔 Notify admin about charge creation
    admins = db.query(models.User).filter(models.User.role == models.UserRole.admin).all()
    for admin in admins:
        notification = models.Notification(
            user_id=admin.id,
            title="New Charge Created",
            message=f"Serviceman created charge of ₹{db_charge.total} for booking #{booking.id}",
            type="charge_created",
            reference_id=booking.id
        )
        db.add(notification)
    
    # 🔔 Notify customer about charges
    notification = models.Notification(
        user_id=booking.customer_id,
        title="Charges Added",
        message=f"Charges of ₹{db_charge.total} added for your booking",
        type="charge_created",
        reference_id=booking.id
    )
    db.add(notification)
    db.commit()
    
    return db_charge


@app.get("/charges/", response_model=List[schemas.ChargeOut])
def get_charges(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Charges).offset(skip).limit(limit).all()


@app.get("/charges/{charge_id}", response_model=schemas.ChargeOut)
def get_charge(
    charge_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    charge = db.query(models.Charges).filter(models.Charges.id == charge_id).first()
    if charge is None:
        raise HTTPException(status_code=404, detail="Charge not found")
    return charge


@app.put("/charges/{charge_id}", response_model=schemas.ChargeOut)
def update_charge(
    charge_id: int,
    charge_update: schemas.ChargeUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    charge = db.query(models.Charges).filter(models.Charges.id == charge_id).first()

    if not charge:
        raise HTTPException(status_code=404, detail="Charge not found")

    update_data = charge_update.dict(exclude_unset=True)
    
    # Recalculate if needed
    if 'base_price' in update_data or 'extra_charges' in update_data:
        base = update_data.get('base_price', charge.base_price)
        extra = update_data.get('extra_charges', charge.extra_charges)
        update_data['subtotal'] = base + extra
    
    if 'subtotal' in update_data or 'taxes' in update_data or 'discount' in update_data:
        subtotal = update_data.get('subtotal', charge.subtotal)
        taxes = update_data.get('taxes', charge.taxes)
        discount = update_data.get('discount', charge.discount)
        update_data['total'] = subtotal + taxes - discount
    
    for field, value in update_data.items():
        setattr(charge, field, value)

    db.commit()
    db.refresh(charge)
    return charge


@app.delete("/charges/{charge_id}")
def delete_charge(
    charge_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    charge = db.query(models.Charges).filter(models.Charges.id == charge_id).first()

    if charge is None:
        raise HTTPException(status_code=404, detail="Charge not found")

    db.delete(charge)
    db.commit()
    return {"message": "Charge deleted successfully"}


# ==================== INVOICE ROUTES ====================
@app.post("/invoice", response_model=schemas.InvoiceOut)
def create_invoice(
    booking_id: int = Form(...),
    number: str = Form(...),
    paid_status: str = Form(...),
    pdf: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    pdf_url = None

    if pdf:
        pdf_path = f"{INVOICE_UPLOAD_DIR}/{pdf.filename}"
        with open(pdf_path, "wb") as f:
            shutil.copyfileobj(pdf.file, f)
        pdf_url = f"/static/invoices/{pdf.filename}"

    invoice = models.Invoices(
        booking_id=booking_id,
        number=number,
        paid_status=paid_status,
        pdf_url=pdf_url
    )

    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


@app.get("/invoice/{id}", response_model=schemas.InvoiceOut)
def get_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    invoice = db.query(models.Invoices).filter(models.Invoices.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


@app.get("/invoices", response_model=List[schemas.InvoiceOut])
def get_all_invoices(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    invoices = db.query(models.Invoices).offset(skip).limit(limit).all()
    return invoices


@app.put("/invoice/{invoice_id}", response_model=schemas.InvoiceOut)
def update_invoice(
    invoice_id:  int,
    number: str = Form(None),
    paid_status: str = Form(None),
    pdf: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    invoice = db.query(models.Invoices).filter(models.Invoices.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    if pdf:
        pdf_path = f"{INVOICE_UPLOAD_DIR}/{pdf.filename}"
        with open(pdf_path, "wb") as f:
            shutil.copyfileobj(pdf.file, f)
        invoice.pdf_url = f"/static/invoices/{pdf.filename}"

    if number is not None:
        invoice.number = number

    if paid_status is not None:
        invoice.paid_status = paid_status

    db.commit()
    db.refresh(invoice)
    return invoice

@app.delete("/invoice/{invoice_id}")
def delete_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    invoice = db.query(models.Invoices).filter(models.Invoices.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    if invoice.pdf_url:
        file_path = invoice.pdf_url.replace("/static", "app/static")
    if os.path.exists(file_path):
        os.remove(file_path)

    db.delete(invoice)
    db.commit()
    return {"message": "Invoice deleted successfully"}

@app.post("/payments", response_model=schemas.PaymentOut)
def create_payment(
    payment: schemas.PaymentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
# Verify booking exists
    booking = db.query(models.Booking).filter(models.Booking.id == payment.booking_id).first()
    if not booking:
        raise HTTPException(404, "Booking not found")
    
# Create payment
    db_payment = models.Payment(
    booking_id=payment.booking_id,
    invoice_id=payment.invoice_id,
    amount=payment.amount,
    payment_method=payment.payment_method,
    transaction_id=payment.transaction_id,
    payment_status=models.PaidStatus.paid,
    paid_at=datetime.utcnow()
)
    db.add(db_payment)

# Update invoice status if invoice exists
    if payment.invoice_id:
        invoice = db.query(models.Invoices).filter(models.Invoices.id == payment.invoice_id).first()
    if invoice:
        invoice.paid_status = models.PaidStatus.paid

    db.commit()
    db.refresh(db_payment)

# 🔔 Notify serviceman about payment
    notification = models.Notification(
    user_id=booking.serviceman_id,
    title="Payment Received",
    message=f"Payment of ₹{payment.amount} received for booking #{booking.id}",
    type="payment_received",
    reference_id=booking.id
)
    db.add(notification)
    db.commit()
    return db_payment

@app.get("/payments", response_model=List[schemas.PaymentOut], tags=["Payments"])
def get_payments(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.Payment).offset(skip).limit(limit).all()


@app.get("/payments/{payment_id}", response_model=schemas.PaymentOut, tags=["Payments"])
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    payment = db.query(models.Payment).filter(models.Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(404, "Payment not found")
    return payment



@app.get("/notifications", response_model=List[schemas.NotificationOut], tags=["Notifications"])
def get_notifications(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    notifications = db.query(models.Notification).filter(models.Notification.user_id == current_user.id).order_by(models.Notification.created_at.desc()).offset(skip).limit(limit).all()
    return notifications

@app.get("/notifications/unread/count", tags=["Notifications"])
def get_unread_count(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get unread notification count"""

    count = db.query(models.Notification).filter(models.Notification.user_id == current_user.id,models.Notification.is_read == False).count()
    return {"count": count}

@app.put("/notifications/{notification_id}/read", tags=["Notifications"])
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Mark notification as read"""

    notification = db.query(models.Notification).filter(models.Notification.id == notification_id,models.Notification.user_id == current_user.id).first()
    if not notification:
        raise HTTPException(404, "Notification not found")
    notification.is_read = True
    db.commit()
    return {"message": "Notification marked as read"}



@app.put("/notifications/mark-all-read", tags=["Notifications"])
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Mark all notifications as read"""
    db.query(models.Notification).filter(models.Notification.user_id == current_user.id,models.Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read"}



@app.post("/email_logs", response_model=schemas.EmailLogOut, tags=["Email Logs"])
def create_email_log(
    to: str = Form(...),
    subject: str = Form(...),
    template: str = Form(...),
    status: str = Form(...),
    error: str = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    """Create email log (Admin only)"""
    email_log = models.Email_logs(
    to=to,
    subject=subject,
    template=template,
    status=status,
    error=error,
)
    db.add(email_log)
    db.commit()
    db.refresh(email_log)
    return email_log


@app.get("/email_logs", response_model=List[schemas.EmailLogOut], tags=["Email Logs"])
def get_all_email_logs(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    """Get all email logs (Admin only)"""
    return db.query(models.Email_logs).offset(skip).limit(limit).all()



@app.get("/email_logs/{email_id}", response_model=schemas.EmailLogOut, tags=["Email Logs"])
def get_email_log(
    email_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    """Get email log by ID (Admin only)"""
    email_log = db.query(models.Email_logs).filter(models.Email_logs.id == email_id).first()
    if not email_log:
        raise HTTPException(status_code=404, detail="Email log not found")
    return email_log



@app.put("/email_logs/{email_id}", response_model=schemas.EmailLogOut, tags=["Email Logs"])
def update_email_log(
    email_id: int,
    to: str = Form(None),
    subject: str = Form(None),
    template: str = Form(None),
    status: str = Form(None),
    error: str = Form(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    """Update email log (Admin only)"""
    email_log = db.query(models.Email_logs).filter(models.Email_logs.id == email_id).first()
    if not email_log:
        raise HTTPException(status_code=404, detail="Email log not found")
    if to is not None:
        email_log.to = to
    if subject is not None:
        email_log.subject = subject
    if template is not None:
        email_log.template = template
    if status is not None:
        email_log.status = status
    if error is not None:
        email_log.error = error

    db.commit()
    db.refresh(email_log)
    return email_log



@app.delete("/email_logs/{email_id}", tags=["Email Logs"])
def delete_email_log(
    email_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_only)
):
    """Delete email log (Admin only)"""
    email_log = db.query(models.Email_logs).filter(models.Email_logs.id == email_id).first()
    if not email_log:
        raise HTTPException(status_code=404, detail="Email log not found")
    db.delete(email_log)
    db.commit()
    return {"message": "Email log deleted successfully"}