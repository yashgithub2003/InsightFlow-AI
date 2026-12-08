from sqlalchemy import Column, Integer, String, ForeignKey, JSON
from app.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)


class Source(Base):
    __tablename__ = "sources"

    id = Column(Integer, primary_key=True, index=True)
    cust_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    dbname = Column(String(255), nullable=False)
    dbURL = Column("dbURL", String(1000), nullable=False)


class History(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    cust_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    history = Column(JSON, nullable=False)
    