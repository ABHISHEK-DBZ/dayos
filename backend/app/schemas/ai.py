from typing import Optional, List, Dict, Any
from datetime import datetime
from app.schemas.base import BaseModel

class AIChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    voice_input: bool = False

class AIProposedActionResponse(BaseModel):
    id: str
    agent_name: str
    action_type: str
    title: str
    parameters: Dict[str, Any]
    risk_level: str
    status: str
    requires_approval: bool
    created_at: datetime


class AIChatResponse(BaseModel):
    reply: str
    conversation_id: str
    proposed_actions: List[AIProposedActionResponse] = []
