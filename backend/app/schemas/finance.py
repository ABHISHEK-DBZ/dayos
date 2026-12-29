from pydantic import Field
from typing import Optional, List
from datetime import datetime
from app.schemas.base import BaseModel

class FinancialAccountResponse(BaseModel):
    id: str
    workspace_id: str
    name: str
    account_type: str
    balance_minor: int
    currency: str


class TransactionCreate(BaseModel):
    account_id: str
    transaction_type: str = "EXPENSE" # INCOME, EXPENSE, TRANSFER
    category: str
    amount_minor: int = Field(..., gt=0, description="Amount in minor units (paise)")
    description: str
    transaction_date: Optional[datetime] = None
    project_id: Optional[str] = None

class TransactionResponse(BaseModel):
    id: str
    workspace_id: str
    account_id: str
    project_id: Optional[str] = None
    transaction_type: str
    category: str
    amount_minor: int
    description: str
    transaction_date: datetime
    created_at: datetime


class KhataLoanCreate(BaseModel):
    contact_name: str
    direction: str # LENT, BORROWED
    amount_minor: int = Field(..., gt=0)
    due_date: Optional[datetime] = None
    notes: Optional[str] = None

class KhataSettlementCreate(BaseModel):
    amount_minor: int = Field(..., gt=0)
    notes: Optional[str] = None

class KhataLoanResponse(BaseModel):
    id: str
    workspace_id: str
    contact_name: str
    direction: str
    amount_minor: int
    settled_amount_minor: int
    remaining_minor: int
    status: str
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime


class FinanceSummaryResponse(BaseModel):
    currency: str = "INR"
    this_month_total_spent_minor: int
    monthly_budget_minor: int
    total_income_minor: int
    total_savings_minor: int
    budget_used_percent: int
    category_breakdown: List[dict]
