from database import engine
from models import Profile

Profile.__table__.drop(bind=engine)
Profile.__table__.create(bind=engine)

print("Profile table dropped & recreated successfully")