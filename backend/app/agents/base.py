from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional
from pydantic import BaseModel

class AgentTool(BaseModel):
    name: str
    description: str
    parameters_schema: Dict[str, Any]
    requires_approval: bool = False
    risk_level: str = "LOW" # LOW, MEDIUM, HIGH

class AgentExecutionPlan(BaseModel):
    agent_name: str
    intent: str
    explanation: str
    proposed_actions: List[Dict[str, Any]] = []

class BaseSpecialistAgent(ABC):
    def __init__(self, name: str, role: str, permitted_tools: List[AgentTool]):
        self.name = name
        self.role = role
        self.permitted_tools = permitted_tools

    @abstractmethod
    async def process(self, prompt: str, context: Dict[str, Any]) -> AgentExecutionPlan:
        pass

