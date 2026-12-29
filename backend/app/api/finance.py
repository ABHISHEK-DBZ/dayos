from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
from app.database.session import get_db
from app.auth.deps import get_current_user_and_workspace
from app.models.finance import FinancialAccount, Transaction, KhataLoan, KhataSettlement
from app.schemas.finance import (
    TransactionCreate,
    TransactionResponse,
    KhataLoanCreate,
    KhataSettlementCreate,
    KhataLoanResponse,
    FinanceSummaryResponse,
    FinancialAccountResponse
)

router = APIRouter(prefix="/finance", tags=["Finance & Khata Book"])

@router.get("/summary", response_model=FinanceSummaryResponse)
def get_finance_summary(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current

    now = datetime.now(timezone.utc)
    month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    month_txs = (
        db.query(Transaction)
        .filter(
            Transaction.workspace_id == workspace.id,
            Transaction.transaction_date >= month_start,
        )
        .all()
    )

    expenses_minor = sum(t.amount_minor for t in month_txs if t.transaction_type == "EXPENSE")
    income_minor = sum(t.amount_minor for t in month_txs if t.transaction_type == "INCOME")

    monthly_budget_minor = 2500000  # ₹25,000 in paise

    by_category: dict[str, int] = {}
    for t in month_txs:
        if t.transaction_type == "EXPENSE":
            by_category[t.category] = by_category.get(t.category, 0) + t.amount_minor

    breakdown = [
        {
            "category": category,
            "amount_minor": amount,
            "percentage": int(amount / expenses_minor * 100) if expenses_minor else 0,
        }
        for category, amount in sorted(by_category.items(), key=lambda kv: kv[1], reverse=True)
    ]

    return {
        "currency": "INR",
        "this_month_total_spent_minor": expenses_minor,
        "monthly_budget_minor": monthly_budget_minor,
        "total_income_minor": income_minor,
        "total_savings_minor": income_minor - expenses_minor,
        "budget_used_percent": int(expenses_minor / monthly_budget_minor * 100) if monthly_budget_minor else 0,
        "category_breakdown": breakdown,
    }

@router.get("/accounts", response_model=List[FinancialAccountResponse])
def list_accounts(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    accounts = db.query(FinancialAccount).filter(FinancialAccount.workspace_id == workspace.id).all()
    if not accounts:
        default_acc = FinancialAccount(
            workspace_id=workspace.id,
            name="Primary Wallet",
            account_type="WALLET",
            balance_minor=0,
            currency="INR",
        )
        db.add(default_acc)
        db.commit()
        db.refresh(default_acc)
        accounts = [default_acc]
    return [FinancialAccountResponse.model_validate(a) for a in accounts]

@router.get("/transactions", response_model=List[TransactionResponse])
def list_transactions(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    txs = (
        db.query(Transaction)
        .filter(Transaction.workspace_id == workspace.id)
        .order_by(Transaction.transaction_date.desc())
        .all()
    )
    return [TransactionResponse.model_validate(t) for t in txs]

@router.post("/transactions", response_model=TransactionResponse)
def create_transaction(
    req: TransactionCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current

    account = (
        db.query(FinancialAccount)
        .filter(
            FinancialAccount.id == req.account_id,
            FinancialAccount.workspace_id == workspace.id
        )
        .first()
    )
    if not account:
        account = db.query(FinancialAccount).filter(FinancialAccount.workspace_id == workspace.id).first()
    if not account:
        account = FinancialAccount(
            workspace_id=workspace.id,
            name="Primary Wallet",
            account_type="WALLET",
            balance_minor=0,
            currency="INR",
        )
        db.add(account)
        db.flush()

    tx = Transaction(
        workspace_id=workspace.id,
        account_id=account.id,
        project_id=req.project_id,
        transaction_type=req.transaction_type,
        category=req.category,
        amount_minor=req.amount_minor,
        description=req.description,
        transaction_date=req.transaction_date or datetime.now(timezone.utc)
    )
    db.add(tx)

    if req.transaction_type == "INCOME":
        account.balance_minor += req.amount_minor
    elif req.transaction_type == "EXPENSE":
        account.balance_minor -= req.amount_minor

    db.commit()
    db.refresh(tx)
    return TransactionResponse.model_validate(tx)

@router.post("/transfer")
def transfer_between_accounts(
    payload: dict,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    """
    Executes internal transfer between two financial accounts.
    Strictly preserves total income and total expense integrity (zero net effect).
    """
    _, workspace = current
    src_id = payload.get("source_account_id")
    dst_id = payload.get("destination_account_id")
    amt_minor = payload.get("amount_minor", 0)
    desc = payload.get("description", "Internal Account Transfer")

    if not src_id or not dst_id or src_id == dst_id:
        raise HTTPException(status_code=400, detail="Distinct source and destination accounts are required")
    if not isinstance(amt_minor, int) or amt_minor <= 0:
        raise HTTPException(status_code=400, detail="Transfer amount must be a positive integer in paise")

    src = db.query(FinancialAccount).filter(FinancialAccount.id == src_id, FinancialAccount.workspace_id == workspace.id).first()
    dst = db.query(FinancialAccount).filter(FinancialAccount.id == dst_id, FinancialAccount.workspace_id == workspace.id).first()
    if not src or not dst:
        raise HTTPException(status_code=404, detail="Source or destination account not found in this workspace")

    if src.balance_minor < amt_minor:
        raise HTTPException(status_code=400, detail="Insufficient funds in source account")

    src.balance_minor -= amt_minor
    dst.balance_minor += amt_minor

    tx = Transaction(
        workspace_id=workspace.id,
        account_id=src.id,
        transaction_type="TRANSFER",
        category="Internal Transfer",
        amount_minor=amt_minor,
        description=f"Transfer to {dst.name}: {desc}",
        transaction_date=datetime.now(timezone.utc)
    )
    db.add(tx)
    db.commit()
    return {
        "status": "SUCCESS",
        "transferred_paise": amt_minor,
        "source_new_balance": src.balance_minor,
        "destination_new_balance": dst.balance_minor
    }

@router.get("/khata", response_model=List[KhataLoanResponse])
def list_khata_loans(
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    loans = (
        db.query(KhataLoan)
        .filter(KhataLoan.workspace_id == workspace.id)
        .order_by(KhataLoan.created_at.desc())
        .all()
    )

    items = []
    for l in loans:
        remaining = l.amount_minor - l.settled_amount_minor
        items.append(
            KhataLoanResponse(
                id=l.id,
                workspace_id=l.workspace_id,
                contact_name=l.contact_name,
                direction=l.direction,
                amount_minor=l.amount_minor,
                settled_amount_minor=l.settled_amount_minor,
                remaining_minor=remaining,
                status=l.status,
                due_date=l.due_date,
                notes=l.notes,
                created_at=l.created_at
            )
        )
    return items

@router.post("/khata", response_model=KhataLoanResponse)
def create_khata_loan(
    req: KhataLoanCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    loan = KhataLoan(
        workspace_id=workspace.id,
        contact_name=req.contact_name,
        direction=req.direction,
        amount_minor=req.amount_minor,
        settled_amount_minor=0,
        status="PENDING",
        due_date=req.due_date,
        notes=req.notes
    )
    db.add(loan)
    db.commit()
    db.refresh(loan)

    return KhataLoanResponse(
        id=loan.id,
        workspace_id=loan.workspace_id,
        contact_name=loan.contact_name,
        direction=loan.direction,
        amount_minor=loan.amount_minor,
        settled_amount_minor=0,
        remaining_minor=loan.amount_minor,
        status=loan.status,
        due_date=loan.due_date,
        notes=loan.notes,
        created_at=loan.created_at
    )

@router.post("/khata/{id}/settle", response_model=KhataLoanResponse)
def settle_khata_loan(
    id: str,
    req: KhataSettlementCreate,
    current=Depends(get_current_user_and_workspace),
    db: Session = Depends(get_db)
):
    _, workspace = current
    loan = (
        db.query(KhataLoan)
        .filter(KhataLoan.id == id, KhataLoan.workspace_id == workspace.id)
        .first()
    )
    if not loan:
        raise HTTPException(status_code=404, detail="Khata loan record not found")

    new_settled = loan.settled_amount_minor + req.amount_minor
    if new_settled > loan.amount_minor:
        raise HTTPException(status_code=400, detail="Settlement amount exceeds remaining loan balance")

    loan.settled_amount_minor = new_settled
    if loan.settled_amount_minor >= loan.amount_minor:
        loan.status = "SETTLED"
    else:
        loan.status = "PARTIALLY_SETTLED"

    settlement = KhataSettlement(
        loan_id=loan.id,
        amount_minor=req.amount_minor,
        notes=req.notes
    )
    db.add(settlement)
    db.commit()
    db.refresh(loan)

    return KhataLoanResponse(
        id=loan.id,
        workspace_id=loan.workspace_id,
        contact_name=loan.contact_name,
        direction=loan.direction,
        amount_minor=loan.amount_minor,
        settled_amount_minor=loan.settled_amount_minor,
        remaining_minor=loan.amount_minor - loan.settled_amount_minor,
        status=loan.status,
        due_date=loan.due_date,
        notes=loan.notes,
        created_at=loan.created_at
    )
