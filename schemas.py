from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

from models import BookingStatus, ServiceCategory, ServiceUnit, UserRole, PaidStatus, EmailStatus

# ==================== USER SCHEMAS ====================
class UserBase(BaseModel):
    email: EmailStr
    role: UserRole
    is_active: bool = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None

class UserOut(UserBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True


# ==================== PROFILE SCHEMAS ====================
class ProfileBase(BaseModel):
    name: str
    phone: str
    address: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None

class ProfileCreate(ProfileBase):
    user_id: int

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    pincode: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None

class ProfileOut(ProfileBase):
    id: int
    user_id: int

    class Config:
        orm_mode = True


# ==================== AUTH SCHEMAS ====================
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    permissions: Optional[List[str]] = None


# ==================== SERVICEMAN SCHEMAS ====================
class ServicemenBase(BaseModel):
    phone: str  # ✅ NEW
    email: EmailStr  # ✅ NEW
    skills: Optional[str] = None
    rating: float = 0.0
    service_area: Optional[str] = None
    is_verified: bool = False

class ServicemanOut(ServicemenBase):
    id: int
    user_id: int

    model_config = {
        "from_attributes": True
    }
class ServicemanUpdate(BaseModel):
    phone: Optional[str] = None 
    email: Optional[EmailStr] = None 
    skills: Optional[str] = None
    rating: Optional[float] = None
    service_area: Optional[str] = None
    is_verified: Optional[bool] = None

class ServicemanOut(ServicemenBase):
    id: int
    user_id: int

    class Config:
        orm_mode = True


# ==================== SERVICE SCHEMAS ====================
class ServiceBase(BaseModel):
    category: ServiceCategory
    service_name: str
    base_price: float
    unit: ServiceUnit
    is_active: bool = True

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    category: Optional[ServiceCategory] = None
    service_name: Optional[str] = None
    base_price: Optional[float] = None
    unit: Optional[ServiceUnit] = None
    is_active: Optional[bool] = None

class ServiceOut(ServiceBase):
    id: int
    
    class Config:
        orm_mode = True


# ==================== BOOKING SCHEMAS ====================
class BookingBase(BaseModel):
    service_id: int
    serviceman_id: Optional[int] = None
    scheduled_at: datetime
    address: str
    notes: Optional[str] = None
    status: BookingStatus = BookingStatus.requested

class BookingCreate(BaseModel):
    service_id: int
    serviceman_id: int  # Customer selects serviceman
    scheduled_at: datetime
    address: str
    notes: Optional[str] = None

class BookingUpdate(BaseModel):
    serviceman_id: Optional[int] = None
    status: Optional[BookingStatus] = None
    scheduled_at: Optional[datetime] = None
    address: Optional[str] = None
    notes: Optional[str] = None

class BookingOut(BookingBase):
    id: int
    customer_id: int
    created_at: datetime

    class Config:
        orm_mode = True


# ==================== CHARGE SCHEMAS ====================
class ChargeBase(BaseModel):
    base_price: float
    extra_charges: float = 0.0
    subtotal: float
    taxes: float
    discount: float = 0.0
    total: float
    currency: str = "INR"
    notes: Optional[str] = None

class ChargeCreate(BaseModel):
    booking_id: int
    base_price: float
    extra_charges: float = 0.0
    taxes: float
    discount: float = 0.0
    notes: Optional[str] = None

class ChargeUpdate(BaseModel):
    base_price: Optional[float] = None
    extra_charges: Optional[float] = None
    subtotal: Optional[float] = None
    taxes: Optional[float] = None
    discount: Optional[float] = None
    total: Optional[float] = None
    currency: Optional[str] = None
    notes: Optional[str] = None

class ChargeOut(ChargeBase):
    id: int
    booking_id: int
    created_by: Optional[int] = None
    created_at: datetime
    
    class Config:
        orm_mode = True


# ==================== INVOICE SCHEMAS ====================
class InvoiceBase(BaseModel):
    number: str
    pdf_url: Optional[str] = None
    paid_status: PaidStatus

class InvoiceCreate(BaseModel):
    booking_id: int
    number: str
    paid_status: PaidStatus = PaidStatus.unpaid

class InvoiceUpdate(BaseModel):
    number: Optional[str] = None
    pdf_url: Optional[str] = None
    paid_status: Optional[PaidStatus] = None

class InvoiceOut(InvoiceBase):
    id: int
    booking_id: int
    issued_at: datetime

    class Config:
        orm_mode = True


# ==================== EMAIL LOG SCHEMAS ====================
class EmailLogBase(BaseModel):
    to: EmailStr
    subject: str
    template: str
    status: EmailStatus
    error: Optional[str] = None

class EmailLogCreate(EmailLogBase):
    pass

class EmailLogUpdate(BaseModel):
    to: Optional[EmailStr] = None
    subject: Optional[str] = None
    template: Optional[str] = None
    status: Optional[EmailStatus] = None
    error: Optional[str] = None

class EmailLogOut(EmailLogBase):
    id: int
    sent_at: datetime

    class Config:
        orm_mode = True


# ==================== NOTIFICATION SCHEMAS ====================
class NotificationBase(BaseModel):
    title: str
    message: str
    type: str  # "new_registration", "new_booking", "booking_accepted", "booking_completed", "payment"
    reference_id: Optional[int] = None
    is_read: bool = False

class NotificationCreate(NotificationBase):
    user_id: int

class NotificationUpdate(BaseModel):
    is_read: Optional[bool] = None

class NotificationOut(NotificationBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        orm_mode = True


# ==================== PAYMENT SCHEMAS ====================
class PaymentBase(BaseModel):
    amount: float
    currency: str = "INR"
    payment_method: Optional[str] = None  # "upi", "card", "cash", "razorpay"
    transaction_id: Optional[str] = None
    payment_status: PaidStatus = PaidStatus.unpaid
    payment_gateway_response: Optional[str] = None

class PaymentCreate(BaseModel):
    booking_id: int
    invoice_id: Optional[int] = None
    amount: float
    payment_method: Optional[str] = None
    transaction_id: Optional[str] = None

class PaymentUpdate(BaseModel):
    payment_status: Optional[PaidStatus] = None
    transaction_id: Optional[str] = None
    payment_gateway_response: Optional[str] = None
    paid_at: Optional[datetime] = None

class PaymentOut(PaymentBase):
    id: int
    booking_id: int
    invoice_id: Optional[int] = None
    paid_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        orm_mode = True