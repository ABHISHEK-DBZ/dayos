from typing import Dict, Any, List
from app.agents.specialists import (
    ScheduleAgent,
    CommunicationAgent,
    WorkAgent,
    FinanceAgent,
    StudentAgent,
    OpportunityAgent,
    RelationshipAgent,
    KnowledgeAgent,
    AutomationAgent,
    SecurityAgent
)

class ExecutiveOrchestrator:
    def __init__(self):
        self.schedule_agent = ScheduleAgent()
        self.communication_agent = CommunicationAgent()
        self.work_agent = WorkAgent()
        self.finance_agent = FinanceAgent()
        self.student_agent = StudentAgent()
        self.opportunity_agent = OpportunityAgent()
        self.relationship_agent = RelationshipAgent()
        self.knowledge_agent = KnowledgeAgent()
        self.automation_agent = AutomationAgent()
        self.security_agent = SecurityAgent()

        self.specialists = [
            self.schedule_agent,
            self.communication_agent,
            self.work_agent,
            self.finance_agent,
            self.student_agent,
            self.opportunity_agent,
            self.relationship_agent,
            self.knowledge_agent,
            self.automation_agent,
            self.security_agent,
        ]

    async def run(self, prompt: str, context: Dict[str, Any]) -> Dict[str, Any]:
        # 1. Security Gate
        security_plan = await self.security_agent.process(prompt, context)
        if security_plan.intent == "SECURITY_BLOCK":
            return {
                "reply": security_plan.explanation,
                "proposed_actions": [],
                "evaluated_agents": ["SecurityAgent"],
                "security_blocked": True
            }
        
        prompt_lower = prompt.lower()
        selected_agents = []
        
        # 2. Intent Routing
        if any(w in prompt_lower for w in ["plan", "day", "calendar", "schedule", "meet", "event", "remind", "focus"]):
            selected_agents.append(self.schedule_agent)
        if any(w in prompt_lower for w in ["email", "inbox", "mail", "gmail", "whatsapp", "message", "reply", "draft"]):
            selected_agents.append(self.communication_agent)
        if any(w in prompt_lower for w in ["task", "todo", "to-do", "project", "work", "deliverable"]):
            selected_agents.append(self.work_agent)
        if any(w in prompt_lower for w in ["expense", "money", "khata", "finance", "budget", "spend", "spent", "payment", "pay", "paid", "income", "earned", "received", "lent", "borrow"]):
            selected_agents.append(self.finance_agent)
        if any(w in prompt_lower for w in ["college", "class", "course", "subject", "assignment"]):
            selected_agents.append(self.student_agent)
        if any(w in prompt_lower for w in ["hackathon", "sprint", "submission"]):
            selected_agents.append(self.opportunity_agent)
        if "contact" in prompt_lower:
            selected_agents.append(self.relationship_agent)

        # Default fallback if nothing matched
        if not selected_agents:
            selected_agents = [self.schedule_agent, self.work_agent]

        # 3. Gather specialist responses
        explanations = []
        proposed_actions = []

        for agent in selected_agents:
            plan = await agent.process(prompt, context)
            if plan.explanation:
                explanations.append(plan.explanation)
            if plan.proposed_actions:
                proposed_actions.extend(plan.proposed_actions)

        # Synthesize executive response
        consolidated_reply = " ".join(explanations)
        if not consolidated_reply:
            consolidated_reply = "Tell me what you'd like to do — e.g. 'Schedule meeting tomorrow at 5pm', 'Add expense 500 for coffee', 'Add income 5000 freelance', 'Lent 1000 to Rohan', or 'Add task finish pitch deck'."

        return {
            "reply": consolidated_reply,
            "proposed_actions": proposed_actions,
            "evaluated_agents": [a.name for a in selected_agents]
        }

orchestrator = ExecutiveOrchestrator()

