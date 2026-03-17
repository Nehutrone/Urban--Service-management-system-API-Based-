from sqlalchemy import Column, Integer, String, Enum, Boolean, DateTime, Text, ForeignKey, Numeric
from database import Base
from sqlalchemy.orm import relationship
from datetime import datetime
import enum


# ==================== ENUMS ====================
class UserRole(enum.Enum):
    admin = "admin"
    customer = "customer"
    serviceman = "serviceman"


class ServiceCategory(enum.Enum):
    carpenter = "carpenter"
    plumber = "plumber"
    electrician = "electrician"


class ServiceUnit(enum.Enum):
    hour = "hour"
    visit = "visit"


class BookingStatus(enum.Enum):
    requested = "requested"
    accepted = "accepted"
    admin_confirmed = "admin_confirmed"
    in_progress = "in_progress"
    completed = "completed"
    cancelled = "cancelled"


class PaidStatus(enum.Enum):
    unpaid = "unpaid"
    paid = "paid"
    refunded = "refunded"


class EmailStatus(enum.Enum):
    sent = "sent"
    failed = "failed"


# ==================== MODELS ====================
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    email = Column(String(255), unique=True, index=True)
    password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    profile = relationship("Profile", back_populates="user", uselist=False)
    servicemen_profile = relationship("Servicemen", back_populates="user", uselist=False)
    bookings_as_customer = relationship("Booking", back_populates="customer", foreign_keys='Booking.customer_id')
    bookings_as_serviceman = relationship("Booking", back_populates="serviceman", foreign_keys='Booking.serviceman_id')
    notifications = relationship("Notification", back_populates="user")
    charges_created = relationship("Charges", back_populates="creator")


class Profile(Base):
    __tablename__ = "profile"

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    phone = Column(String(20), nullable=False, index=True)
    address = Column(Text, nullable=True)
    city = Column(String(100), nullable=True)
    pincode = Column(String(100), nullable=True)
    avatar_url = Column(String(255), nullable=True)
    bio = Column(Text, nullable=True)
    
    user = relationship("User", back_populates="profile")


class Servicemen(Base):
    __tablename__ = "serviceman"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    phone = Column(String(20), nullable=False, index=True)  
    email = Column(String(255), nullable=False)  
    skills = Column(Text)
    rating = Column(Numeric(3, 2), default=0.0)
    service_area = Column(String(255))
    is_verified = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="servicemen_profile")


class Services(Base):
    __tablename__ = "services"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    service_name = Column(String(100), nullable=False)
    base_price = Column(Numeric(10, 2), nullable=False)
    category = Column(Enum(ServiceCategory), nullable=False)
    unit = Column(Enum(ServiceUnit), nullable=False)
    is_active = Column(Boolean, default=True)
    
    bookings = relationship("Booking", back_populates="service")


class Booking(Base):
    __tablename__ = "bookings"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    serviceman_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    status = Column(Enum(BookingStatus), default=BookingStatus.requested, nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    address = Column(Text, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    customer = relationship("User", back_populates="bookings_as_customer", foreign_keys=[customer_id])
    serviceman = relationship("User", back_populates="bookings_as_serviceman", foreign_keys=[serviceman_id])
    service = relationship("Services", back_populates="bookings")
    charge = relationship("Charges", back_populates="booking", uselist=False)
    invoice = relationship("Invoices", back_populates="booking", uselist=False)
    payments = relationship("Payment", back_populates="booking")


class Charges(Base):
    __tablename__ = "charges"
    id = Column(Integer, primary_key=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey('bookings.id'), nullable=False)
    base_price = Column(Numeric(10, 2), nullable=False)  # Original service price
    extra_charges = Column(Numeric(10, 2), default=0.0)  # Extra parts/time
    subtotal = Column(Numeric(10, 2), nullable=False)  # base + extra
    taxes = Column(Numeric(10, 2), nullable=False)  # Tax amount
    discount = Column(Numeric(10, 2), default=0.0)  # Discount applied
    total = Column(Numeric(10, 2), nullable=False)  # Final charge
    currency = Column(String(10), default="INR")
    notes = Column(Text, nullable=True)  # Why extra charges?
    created_by = Column(Integer, ForeignKey('users.id'), nullable=True)  # Serviceman who created
    created_at = Column(DateTime, default=datetime.utcnow)
    
    booking = relationship("Booking", back_populates="charge")
    creator = relationship("User", back_populates="charges_created")


class Invoices(Base):
    __tablename__ = "invoices"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey('bookings.id'), nullable=False)
    number = Column(String(50), nullable=False, unique=True)  # Unique invoice number
    pdf_url = Column(String(255), nullable=True)  # Link to PDF
    issued_at = Column(DateTime, default=datetime.utcnow)
    paid_status = Column(Enum(PaidStatus), default=PaidStatus.unpaid, nullable=False)
    
    booking = relationship("Booking", back_populates="invoice")
    payments = relationship("Payment", back_populates="invoice")


class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    booking_id = Column(Integer, ForeignKey('bookings.id'), nullable=False)
    invoice_id = Column(Integer, ForeignKey('invoices.id'), nullable=True)
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String(10), default="INR")
    payment_method = Column(String(50), nullable=True)  # upi, card, cash, razorpay
    transaction_id = Column(String(255), nullable=True)  # Gateway transaction ID
    payment_status = Column(Enum(PaidStatus), default=PaidStatus.unpaid)
    payment_gateway_response = Column(Text, nullable=True)  # JSON response
    paid_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    booking = relationship("Booking", back_populates="payments")
    invoice = relationship("Invoices", back_populates="payments")


class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), nullable=False)  # new_registration, new_booking, booking_accepted, etc.
    reference_id = Column(Integer, nullable=True)  # Booking/Customer ID reference
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="notifications")


class Email_logs(Base):
    __tablename__ = "email_logs"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    to = Column(String(255), nullable=False)  # Recipient email
    subject = Column(String(255), nullable=False)  # Email subject
    template = Column(String(100), nullable=False)  # Template name
    status = Column(Enum(EmailStatus), nullable=False)  # Delivery status
    error = Column(Text, nullable=True)  # Error message if failed
    sent_at = Column(DateTime, default=datetime.utcnow)