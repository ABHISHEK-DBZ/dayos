import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, BigInteger, Integer
from sqlalchemy.orm import relationship
from app.database.session import Base
from app.models.identity import generate_uuid, utc_now

class FinancialAccount(Base):
    __tablename__ = "financial_accounts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False) # e.g. "HDFC Bank", "Cash Wallet"
    account_type = Column(String(50), nullable=False, default="BANK") # BANK, CASH, WALLET, CREDIT
    balance_minor = Column(BigInteger, nullable=False, default=0) # in paise (100 paise = 1 INR)
    currency = Column(String(10), nullable=False, default="INR")
    created_at = Column(DateTime(timezone=True), default=utc_now)

    transactions = relationship("Transaction", back_populates="account")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    account_id = Column(String(36), ForeignKey("financial_accounts.id"), nullable=False, index=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=True)
    transaction_type = Column(String(50), nullable=False, default="EXPENSE") # INCOME, EXPENSE, TRANSFER
    category = Column(String(100), nullable=False) # Food, Travel, College, Project, Other
    amount_minor = Column(BigInteger, nullable=False) # positive integer in paise
    description = Column(String(500), nullable=False)
    transaction_date = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    account = relationship("FinancialAccount", back_populates="transactions")


class KhataLoan(Base):
    """
    Digital Khata Book for personal lending & borrowing.
    Direction:
      - 'LENT': Money lent to someone (they owe user money)
      - 'BORROWED': Money borrowed from someone (user owes them money)
    """
    __tablename__ = "khata_loans"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    workspace_id = Column(String(36), ForeignKey("workspaces.id"), nullable=False, index=True)
    contact_name = Column(String(255), nullable=False)
    direction = Column(String(50), nullable=False) # LENT, BORROWED
    amount_minor = Column(BigInteger, nullable=False) # total amount in paise
    settled_amount_minor = Column(BigInteger, nullable=False, default=0)
    status = Column(String(50), nullable=False, default="PENDING") # PENDING, PARTIALLY_SETTLED, SETTLED
    due_date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    settlements = relationship("KhataSettlement", back_populates="loan", cascade="all, delete-orphan")


class KhataSettlement(Base):
    __tablename__ = "khata_settlements"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    loan_id = Column(String(36), ForeignKey("khata_loans.id"), nullable=False, index=True)
    amount_minor = Column(BigInteger, nullable=False) # partial or full settlement in paise
    settlement_date = Column(DateTime(timezone=True), nullable=False, default=utc_now)
    notes = Column(Text, nullable=True)

    loan = relationship("KhataLoan", back_populates="settlements")

