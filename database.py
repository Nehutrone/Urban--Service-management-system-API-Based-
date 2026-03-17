from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base,sessionmaker


#sqlite enigine
DATABASE_URL='sqlite:///./auth_demo.db'
engine=create_engine(DATABASE_URL,connect_args={'check_same_thread':False})
SessionLocal=sessionmaker(bind=engine)
Base=declarative_base()
# DATABASE_URL = "mysql+pymysql://root:1234@localhost:3306/service_app"
# engine = create_engine(DATABASE_URL)
# SessionLocal = sessionmaker(bind=engine)
# Base = declarative_base()
def get_db():
    db=SessionLocal()
    try:
        yield db
    finally:
        db.close()

        