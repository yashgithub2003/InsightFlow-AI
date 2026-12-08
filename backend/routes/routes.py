
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from fastapi.encoders import jsonable_encoder

from datetime import datetime, timezone
import traceback

from graph.builder import graph

from app.database import get_db
from app.models import Customer, History, Source
from app.schemas import RegisterSchema, LoginSchema, TokenResponse

from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_customer
)


router = APIRouter()


# ==========================================
# REQUEST SCHEMAS
# ==========================================

class SourceRequest(BaseModel):
    dbname: str
    dbURL: str


class ChatRequest(BaseModel):
    query: str
    source_id: int


# ==========================================
# CUSTOMER REGISTRATION
# ==========================================

@router.post("/register")
def register(
    data: RegisterSchema,
    db: Session = Depends(get_db)
):

    existing_customer = db.query(Customer).filter(
        Customer.email == data.email
    ).first()

    if existing_customer:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    customer = Customer(
        name=data.name,
        email=data.email,
        password=hash_password(data.password)
    )

    try:
        db.add(customer)
        db.commit()
        db.refresh(customer)

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to register customer"
        )

    return {
        "success": True,
        "message": "Registration successful",
        "customer": {
            "id": customer.id,
            "name": customer.name,
            "email": customer.email
        }
    }


# ==========================================
# CUSTOMER LOGIN
# ==========================================

@router.post("/login", response_model=TokenResponse)
def login(
    data: LoginSchema,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.email == data.email
    ).first()

    if not customer or not verify_password(
        data.password,
        customer.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(customer.id)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# ==========================================
# GET CUSTOMER PROFILE
# ==========================================

@router.get("/me")
def get_profile(
    current_customer: Customer = Depends(get_current_customer)
):

    return {
        "success": True,
        "customer": {
            "id": current_customer.id,
            "name": current_customer.name,
            "email": current_customer.email
        }
    }


# ==========================================
# ADD DATABASE SOURCE
# ==========================================

@router.post("/sources")
def add_source(
    data: SourceRequest,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    if not data.dbname.strip():
        raise HTTPException(
            status_code=400,
            detail="Database name cannot be empty"
        )

    if not data.dbURL.strip():
        raise HTTPException(
            status_code=400,
            detail="Database URL cannot be empty"
        )

    source = Source(
        cust_id=current_customer.id,
        dbname=data.dbname.strip(),
        dbURL=data.dbURL.strip()
    )

    try:
        db.add(source)
        db.commit()
        db.refresh(source)

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to add database source"
        )

    return {
        "success": True,
        "message": "Database source added successfully",
        "source": {
            "id": source.id,
            "dbname": source.dbname
        }
    }


# ==========================================
# GET CUSTOMER DATABASE SOURCES
# ==========================================

@router.get("/sources")
def get_sources(
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    sources = (
        db.query(Source)
        .filter(
            Source.cust_id == current_customer.id
        )
        .order_by(Source.id.desc())
        .all()
    )

    return {
        "success": True,
        "total": len(sources),
        "sources": [
            {
                "id": source.id,
                "dbname": source.dbname
            }
            for source in sources
        ]
    }


# ==========================================
# DELETE DATABASE SOURCE
# ==========================================

@router.delete("/sources/{source_id}")
def delete_source(
    source_id: int,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    source = db.query(Source).filter(
        Source.id == source_id,
        Source.cust_id == current_customer.id
    ).first()

    if not source:
        raise HTTPException(
            status_code=404,
            detail="Database source not found"
        )

    try:
        db.delete(source)
        db.commit()

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete database source"
        )

    return {
        "success": True,
        "message": "Database source deleted successfully"
    }


# ==========================================
# CHAT API WITH SAVED DATABASE SOURCE
# ==========================================

@router.post("/chat")
async def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    try:

        # ----------------------------------
        # Validate query
        # ----------------------------------

        if not payload.query.strip():
            raise HTTPException(
                status_code=400,
                detail="Query cannot be empty."
            )

        # ----------------------------------
        # Find customer's database source
        # ----------------------------------

        source = db.query(Source).filter(
            Source.id == payload.source_id,
            Source.cust_id == current_customer.id
        ).first()

        if not source:
            raise HTTPException(
                status_code=404,
                detail="Database source not found"
            )

        # ----------------------------------
        # Run AI analysis graph
        # ----------------------------------

        result = await graph.ainvoke({
            "query": payload.query,
            "url": source.dbURL
        })

        # ----------------------------------
        # Extract answer
        # ----------------------------------

        answer = result.get(
            "final_result",
            ""
        )

        visualizations = result.get(
            "visualizations",
            []
        )

        if not isinstance(visualizations, list):
            visualizations = []

        # ----------------------------------
        # Prepare API response
        # ----------------------------------

        response_data = {
            "success": True,
            "status": "success",
            "message": "Analysis completed successfully.",
            "data": {
                "answer": answer,
                "visualizations": visualizations
            },
            "meta": {
                "visualization_count": len(visualizations),
                "source_id": source.id,
                "dbname": source.dbname
            },
            "error": None
        }

        # ----------------------------------
        # Prepare chat history
        # ----------------------------------

        history_data = {
            "query": payload.query,
            "answer": answer,
            "visualizations": visualizations,
            "source_id": source.id,
            "dbname": source.dbname,
            "created_at": datetime.now(
                timezone.utc
            ).isoformat()
        }

        history_record = History(
            cust_id=current_customer.id,
            history=jsonable_encoder(history_data)
        )

        # ----------------------------------
        # Save history
        # ----------------------------------

        try:
            db.add(history_record)
            db.commit()

        except Exception:
            db.rollback()
            traceback.print_exc()

            raise HTTPException(
                status_code=500,
                detail="Analysis completed but history could not be saved."
            )

        return response_data

    except HTTPException:
        raise

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to complete the analysis."
        )


# ==========================================
# GET CUSTOMER CHAT HISTORY
# ==========================================

@router.get("/history")
def get_chat_history(
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    records = (
        db.query(History)
        .filter(
            History.cust_id == current_customer.id
        )
        .order_by(History.id.desc())
        .all()
    )

    return {
        "success": True,
        "total": len(records),
        "history": [
            {
                "id": record.id,
                "cust_id": record.cust_id,
                "history": record.history
            }
            for record in records
        ]
    }


# ==========================================
# DELETE CHAT HISTORY
# ==========================================

@router.delete("/history/{history_id}")
def delete_chat_history(
    history_id: int,
    db: Session = Depends(get_db),
    current_customer: Customer = Depends(get_current_customer)
):

    record = db.query(History).filter(
        History.id == history_id,
        History.cust_id == current_customer.id
    ).first()

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Chat history not found"
        )

    try:
        db.delete(record)
        db.commit()

    except Exception:
        db.rollback()
        traceback.print_exc()

        raise HTTPException(
            status_code=500,
            detail="Unable to delete chat history"
        )

    return {
        "success": True,
        "message": "Chat history deleted successfully"
    }
