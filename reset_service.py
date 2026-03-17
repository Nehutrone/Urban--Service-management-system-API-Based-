from database import engine
from models import Services

Services.__table__.drop(engine, checkfirst=True)
Services.__table__.create(engine, checkfirst=True)
