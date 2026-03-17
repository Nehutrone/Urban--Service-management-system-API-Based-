from sqlalchemy import Column,String,Integer,ForeignKey
from database import Base 
class User(Base):
    __tablename__='users'
    id=Column(Integer,primary_key=True,index=True)
    username=Column(String(20),unique=True,index=True)
    password=Column(String(20))

class Token(Base):
    __tablename__='tokens'
    id=Column(Integer,primary_key=True,index=True)
    token=Column(String(20),unique=True,index=True)
    user_id=Column(Integer,ForeignKey('users.id'))

    