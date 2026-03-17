from database import engine
from models import Booking

print("Dropping bookings table...")
Booking.__table__.drop(bind=engine, checkfirst=True)

print("Creating bookings table again...")
Booking.__table__.create(bind=engine, checkfirst=True)

print("Bookings table reset successfully ")
