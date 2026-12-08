from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.routes import router
from app.database import Base, engine

# Import models before creating tables
from app.models import Customer, Source, History


app = FastAPI(
    title="Monitoring Dashboards"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


app.include_router(router)


@app.get("/")
def home():
    return {"message": "Monitoring Dashboards API Running"}