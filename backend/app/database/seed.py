from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.core.security import get_password_hash
from app.models.identity import User, Workspace, WorkspaceMember
from app.models.work import Project, Task
from app.models.calendar import CalendarEvent, Meeting
from app.models.finance import FinancialAccount, Transaction, KhataLoan
from app.models.crm import Contact
from app.models.automation import Automation
from app.models.document import Document
from app.models.inbox import EmailMessage
from app.models.academic import Course


def seed_extras(db: Session, user: User):
    """Idempotently add modules introduced after the first seed run."""
    workspace = db.query(Workspace).filter(Workspace.owner_id == user.id).first()
    if not workspace:
        return
    now = datetime(2026, 11, 9, 8, 30, 0, tzinfo=timezone.utc)

    if db.query(Document).filter(Document.workspace_id == workspace.id).count() == 0:
        db.add_all([
            Document(workspace_id=workspace.id, title="Flip The Switch - Pitch Deck & Architecture",
                     category="HACKATHON", doc_type="PDF Presentation", size_label="4.2 MB"),
            Document(workspace_id=workspace.id, title="DBMS Relational Calculus & Indexing Notes",
                     category="COLLEGE", doc_type="Markdown / LaTeX", size_label="1.1 MB"),
            Document(workspace_id=workspace.id, title="Lexacore AI Lab - Master System Spec v2",
                     category="STARTUP", doc_type="Technical RFC", size_label="2.8 MB"),
            Document(workspace_id=workspace.id, title="Operating Systems - Virtual Memory Lab Sheet",
                     category="COLLEGE", doc_type="PDF Document", size_label="850 KB"),
            Document(workspace_id=workspace.id, title="Exit Capsule Protocol - Cryptographic Whitepaper",
                     category="STARTUP", doc_type="Draft Whitepaper", size_label="3.5 MB"),
        ])

    if db.query(EmailMessage).filter(EmailMessage.workspace_id == workspace.id).count() == 0:
        db.add_all([
            EmailMessage(
                workspace_id=workspace.id, sender="Flip the Switch Hackathon",
                sender_email="submissions@hackathon.dev",
                subject="Final Submission Reminder & Project Deliverables Checklist",
                preview="Only 2 days remaining before the final judging cutoff. Ensure your demo video, GitHub repository link, and pitch slides are submitted.",
                body="Hello builders! Only 2 days remain before the final judging cutoff. Ensure your demo video, GitHub repository link, and pitch slides are submitted via the portal.",
                tag="HACKATHON", is_read=False, received_at=now,
            ),
            EmailMessage(
                workspace_id=workspace.id, sender="Prof. R. Verma (DBMS Dept)",
                sender_email="rverma@college.edu",
                subject="DBMS Lab Assignment 4: Query Optimization & Indexing",
                preview="Problem sheet for Lab 4. B-Tree index analysis and explain-plan writeups are due before Friday 5 PM.",
                body="Please find attached the problem sheet for Lab 4. B-Tree index analysis and explain-plan writeups are due on the portal before Friday 5 PM.",
                tag="COLLEGE", is_read=False, received_at=now - timedelta(hours=2),
            ),
            EmailMessage(
                workspace_id=workspace.id, sender="Vikram Malhotra",
                sender_email="vikram@lexacore.io",
                subject="Investor Demo Architecture & Tool Security Sandbox",
                preview="Loved the proposed autonomous execution flow. Let's highlight the human approval step during the Friday pitch.",
                body="Loved the proposed autonomous execution flow. Let's make sure the human approval step is clearly highlighted during the Friday pitch.",
                tag="STARTUP", is_read=True, received_at=now - timedelta(days=1),
            ),
        ])

    if db.query(Course).filter(Course.workspace_id == workspace.id).count() == 0:
        db.add_all([
            Course(workspace_id=workspace.id, code="CS501", name="Database Management Systems",
                   faculty="Prof. R. Verma", room="Room 204", timing="Mon, Wed, Fri • 9:00 AM",
                   attendance_percent=88, assignments_pending=1),
            Course(workspace_id=workspace.id, code="CS502", name="Operating Systems",
                   faculty="Dr. S. K. Gupta", room="Room 302", timing="Tue, Thu • 10:30 AM",
                   attendance_percent=92, assignments_pending=1),
            Course(workspace_id=workspace.id, code="CS503", name="Computer Networks & Sockets",
                   faculty="Prof. M. Sen", room="Lab 2", timing="Mon, Wed • 2:00 PM",
                   attendance_percent=85, assignments_pending=0),
        ])

    db.commit()


def seed_initial_data(db: Session):
    existing_user = db.query(User).filter(User.email == "abhishek@dayos.ai").first()
    if existing_user:
        seed_extras(db, existing_user)
        return existing_user

    now = datetime(2026, 11, 9, 8, 30, 0, tzinfo=timezone.utc)

    # 1. User & Workspace
    user = User(
        email="abhishek@dayos.ai",
        hashed_password=get_password_hash("dayos2026!"),
        full_name="Abhishek",
        avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
        is_active=True
    )
    db.add(user)
    db.flush()

    workspace = Workspace(
        owner_id=user.id,
        name="Abhishek's Personal Workspace",
        slug="personal-abhishek"
    )
    db.add(workspace)
    db.flush()

    member = WorkspaceMember(
        workspace_id=workspace.id,
        user_id=user.id,
        role="OWNER"
    )
    db.add(member)

    # 2. Projects
    p_lexacore = Project(
        workspace_id=workspace.id,
        title="Lexacore",
        description="Autonomous AI Agent infrastructure & sprint execution",
        category="STARTUP",
        status="ACTIVE",
        color="#7C3AED",
        deadline=now + timedelta(days=14)
    )
    p_exit = Project(
        workspace_id=workspace.id,
        title="Exit Capsule",
        description="Digital legacy preservation protocol",
        category="STARTUP",
        status="ACTIVE",
        color="#38BDF8",
        deadline=now + timedelta(days=30)
    )
    p_hackathon = Project(
        workspace_id=workspace.id,
        title="Hackathon - Flip the Switch",
        description="National generative AI sprint & prototype delivery",
        category="HACKATHON",
        status="ACTIVE",
        color="#F59E0B",
        deadline=now + timedelta(days=2)
    )
    p_college = Project(
        workspace_id=workspace.id,
        title="College - Sem 5",
        description="Computer Science Semester 5 (DBMS, OS, Networks, Labs)",
        category="COLLEGE",
        status="ACTIVE",
        color="#10B981",
        deadline=now + timedelta(days=45)
    )
    db.add_all([p_lexacore, p_exit, p_hackathon, p_college])
    db.flush()

    # 3. Tasks
    t1 = Task(
        workspace_id=workspace.id,
        project_id=p_hackathon.id,
        title="Finalize hackathon submission",
        description="Complete demo video, polish presentation deck, submit GitHub link",
        status="IN_PROGRESS",
        priority="HIGH",
        due_date=now + timedelta(hours=10),
        estimated_minutes=120,
        is_completed=False,
        source="AI"
    )
    t2 = Task(
        workspace_id=workspace.id,
        project_id=p_lexacore.id,
        title="Update project README",
        description="Document API endpoints, deployment instructions, architecture specs",
        status="TODO",
        priority="HIGH",
        due_date=now + timedelta(hours=12),
        estimated_minutes=60,
        is_completed=False,
        source="MANUAL"
    )
    t3 = Task(
        workspace_id=workspace.id,
        project_id=p_college.id,
        title="Complete college assignment - OS",
        description="Process scheduling algorithms simulation & report writeup",
        status="TODO",
        priority="MEDIUM",
        due_date=now + timedelta(days=1),
        estimated_minutes=90,
        is_completed=False,
        source="MANUAL"
    )
    t4 = Task(
        workspace_id=workspace.id,
        project_id=p_lexacore.id,
        title="Plan next week's schedule",
        description="Align sprint goals, review PR backlog, client syncs",
        status="TODO",
        priority="LOW",
        due_date=now + timedelta(days=3),
        estimated_minutes=45,
        is_completed=False,
        source="MANUAL"
    )
    db.add_all([t1, t2, t3, t4])

    # 4. Calendar Events
    e1 = CalendarEvent(
        workspace_id=workspace.id,
        project_id=p_college.id,
        title="DBMS Class",
        description="Room 204 - Relational Algebra & Query Optimization",
        event_type="CLASS",
        start_time=datetime(2026, 11, 9, 9, 0, 0, tzinfo=timezone.utc),
        end_time=datetime(2026, 11, 9, 10, 0, 0, tzinfo=timezone.utc),
        location="College - Room 204"
    )
    e2 = CalendarEvent(
        workspace_id=workspace.id,
        project_id=p_lexacore.id,
        title="Lexacore - Team Sync",
        description="Sprint alignment, architecture review, blocker resolution",
        event_type="MEETING",
        start_time=datetime(2026, 11, 9, 11, 0, 0, tzinfo=timezone.utc),
        end_time=datetime(2026, 11, 9, 11, 45, 0, tzinfo=timezone.utc),
        meet_url="https://meet.google.com/lex-core-sync"
    )
    e3 = CalendarEvent(
        workspace_id=workspace.id,
        project_id=p_hackathon.id,
        title="Hackathon Review",
        description="Submission checklist run-through with teammates",
        event_type="HACKATHON",
        start_time=datetime(2026, 11, 9, 16, 0, 0, tzinfo=timezone.utc),
        end_time=datetime(2026, 11, 9, 17, 0, 0, tzinfo=timezone.utc),
        location="Discord Voice"
    )
    e4 = CalendarEvent(
        workspace_id=workspace.id,
        project_id=p_hackathon.id,
        title="Focus - Build & Submit",
        description="Deep work block: zero distractions",
        event_type="FOCUS",
        start_time=datetime(2026, 11, 9, 19, 0, 0, tzinfo=timezone.utc),
        end_time=datetime(2026, 11, 9, 21, 0, 0, tzinfo=timezone.utc)
    )
    db.add_all([e1, e2, e3, e4])

    # 5. Financial Accounts & Transactions
    acc_hdfc = FinancialAccount(
        workspace_id=workspace.id,
        name="HDFC Salary & Savings",
        account_type="BANK",
        balance_minor=4500000, # ₹45,000
        currency="INR"
    )
    acc_cash = FinancialAccount(
        workspace_id=workspace.id,
        name="Cash Wallet",
        account_type="CASH",
        balance_minor=350000, # ₹3,500
        currency="INR"
    )
    db.add_all([acc_hdfc, acc_cash])
    db.flush()

    tr1 = Transaction(
        workspace_id=workspace.id,
        account_id=acc_hdfc.id,
        transaction_type="EXPENSE",
        category="Food",
        amount_minor=35000, # ₹350
        description="Zomato - Healthy lunch",
        transaction_date=now - timedelta(hours=3)
    )
    tr2 = Transaction(
        workspace_id=workspace.id,
        account_id=acc_cash.id,
        transaction_type="EXPENSE",
        category="Travel",
        amount_minor=18000, # ₹180
        description="Auto to Campus",
        transaction_date=now - timedelta(hours=5)
    )
    tr3 = Transaction(
        workspace_id=workspace.id,
        account_id=acc_cash.id,
        transaction_type="EXPENSE",
        category="College",
        amount_minor=12000, # ₹120
        description="Printout & Lab manual binding",
        transaction_date=now - timedelta(days=1)
    )
    tr4 = Transaction(
        workspace_id=workspace.id,
        account_id=acc_hdfc.id,
        project_id=p_hackathon.id,
        transaction_type="EXPENSE",
        category="Project",
        amount_minor=99900, # ₹999
        description="Domain registration & API credits",
        transaction_date=now - timedelta(days=2)
    )
    tr5 = Transaction(
        workspace_id=workspace.id,
        account_id=acc_hdfc.id,
        transaction_type="INCOME",
        category="Freelance",
        amount_minor=3000000, # ₹30,000
        description="Lexacore Sprint Milestone Retainer",
        transaction_date=now - timedelta(days=5)
    )
    db.add_all([tr1, tr2, tr3, tr4, tr5])

    # 6. Khata Book
    k1 = KhataLoan(
        workspace_id=workspace.id,
        contact_name="Rohan",
        direction="LENT",
        amount_minor=200000, # Owes you ₹2,000
        settled_amount_minor=0,
        status="PENDING",
        due_date=now + timedelta(days=7),
        notes="Hackathon travel ticket advance"
    )
    k2 = KhataLoan(
        workspace_id=workspace.id,
        contact_name="Aman",
        direction="BORROWED",
        amount_minor=50000, # You owe ₹500
        settled_amount_minor=0,
        status="PENDING",
        due_date=now + timedelta(days=3),
        notes="Shared team dinner bill"
    )
    k3 = KhataLoan(
        workspace_id=workspace.id,
        contact_name="Priya",
        direction="LENT",
        amount_minor=120000, # Owes you ₹1,200
        settled_amount_minor=0,
        status="PENDING",
        due_date=now + timedelta(days=10),
        notes="Cloud hosting shared cost"
    )
    db.add_all([k1, k2, k3])

    # 7. Contacts
    c1 = Contact(
        workspace_id=workspace.id,
        name="Rohan Sharma",
        email="rohan@campus.edu",
        organization="College CSE",
        role="Class Representative",
        category="COLLEGE"
    )
    c2 = Contact(
        workspace_id=workspace.id,
        name="Priya Patel",
        email="priya@hackathon.dev",
        organization="DevRel Community",
        role="Frontend Lead",
        category="HACKATHON"
    )
    c3 = Contact(
        workspace_id=workspace.id,
        name="Vikram Malhotra",
        email="vikram@lexacore.io",
        organization="Lexacore",
        role="Co-founder & CTO",
        category="PROFESSIONAL"
    )
    db.add_all([c1, c2, c3])

    # 8. Automations
    auto1 = Automation(
        workspace_id=workspace.id,
        name="Hackathon Deadline Alert -> Focus Block",
        trigger_type="DEADLINE_APPROACHING",
        trigger_config={"hours_before": 24},
        conditions=[{"field": "project_category", "operator": "==", "value": "HACKATHON"}],
        action_type="CREATE_CALENDAR_EVENT",
        action_config={"event_type": "FOCUS", "duration_minutes": 120},
        is_active=True
    )
    db.add(auto1)
    db.commit()

    seed_extras(db, user)
    return user
