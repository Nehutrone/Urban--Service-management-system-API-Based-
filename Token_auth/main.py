from fastapi import FastAPI, Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from database import Base, engine, SessionLocal
import models, schemas, utils
Base.metadata.create_all(bind=engine)
app = FastAPI()
def get_db():
    db= SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/register", response_model=schemas.CreateResponse)        
def register(user: schemas.RegisterUser, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter_by(username=user.username).first()
    if existing:
        raise HTTPException(status_code=400, detail= "Username Already Exists")

    new_user = models.User(username = user.username, password=user.password)    
    db.add(new_user)
    db.commit()
    return new_user


@app.post("/login")
def login(user: schemas.LoginUser, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter_by(username=user.username,
    password=user.password).first()
    if not db_user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = utils.genrate_token()
    db_token = models.Token(token=token, user_id=db_user.id)
    db.add(db_token)
    db.commit()
    return {"token": token}

@app.post("/logout")
def logout(authorization: str = Header(...), db: Session = Depends(get_db)):
    token = authorization.replace("Token ", "")
    db_token = db.query(models.Token).filter_by(token=token).first()
    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid token")
    db.delete(db_token)
    db.commit()
    return {"message": "Logged out successfully"}


@app.get("/profile")
def profile(authorization: str = Header(...), db: Session = Depends(get_db)):
    token = authorization.replace("Token ", "")
    db_token = db.query(models.Token).filter_by(token=token).first()
    if not db_token:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter_by(id=db_token.user_id).first()
    return {"username": user.username , "id":user.id, "message": "Welcome!"}


