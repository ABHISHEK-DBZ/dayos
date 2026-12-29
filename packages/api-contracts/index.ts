// DAYOS API Contracts & Endpoint Definitions
import type {
  DashboardOverview,
  Task,
  Project,
  CalendarEvent,
  Meeting,
  Transaction,
  KhataLoan,
  FinanceSummary,
  AIProposedAction,
  Contact,
} from '../shared-types';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiEndpoints {
  // Auth
  'POST /auth/register': {
    request: { email: string; password: string; fullName: string };
    response: ApiResponse<{ token: string; user: { id: string; email: string; fullName: string } }>;
  };
  'POST /auth/login': {
    request: { email: string; password: string };
    response: ApiResponse<{ token: string; user: { id: string; email: string; fullName: string } }>;
  };

  // Dashboard
  'GET /dashboard/overview': {
    response: ApiResponse<DashboardOverview>;
  };

  // Tasks
  'GET /tasks': {
    query?: { status?: string; projectId?: string; priority?: string };
    response: ApiResponse<Task[]>;
  };
  'POST /tasks': {
    request: Omit<Task, 'id' | 'workspaceId' | 'createdAt'>;
    response: ApiResponse<Task>;
  };
  'PATCH /tasks/:id': {
    request: Partial<Task>;
    response: ApiResponse<Task>;
  };

  // Projects
  'GET /projects': {
    response: ApiResponse<Project[]>;
  };
  'POST /projects': {
    request: Omit<Project, 'id' | 'workspaceId' | 'progressPercent' | 'taskCount' | 'completedTaskCount' | 'createdAt'>;
    response: ApiResponse<Project>;
  };

  // Calendar
  'GET /calendar/events': {
    query?: { startDate?: string; endDate?: string };
    response: ApiResponse<CalendarEvent[]>;
  };

  // Finance
  'GET /finance/summary': {
    response: ApiResponse<FinanceSummary>;
  };
  'GET /finance/transactions': {
    response: ApiResponse<Transaction[]>;
  };
  'POST /finance/transactions': {
    request: {
      accountId: string;
      transactionType: 'INCOME' | 'EXPENSE' | 'TRANSFER';
      category: string;
      amountMinor: number;
      description: string;
      transactionDate: string;
    };
    response: ApiResponse<Transaction>;
  };
  'GET /finance/khata': {
    response: ApiResponse<KhataLoan[]>;
  };
  'POST /finance/khata/:id/settle': {
    request: { amountMinor: number; notes?: string };
    response: ApiResponse<KhataLoan>;
  };

  // AI Orchestrator
  'POST /ai/chat': {
    request: { message: string; conversationId?: string; voiceInput?: boolean };
    response: ApiResponse<{
      reply: string;
      conversationId: string;
      proposedActions: AIProposedAction[];
    }>;
  };
  'POST /ai/actions/:id/approve': {
    response: ApiResponse<{ status: 'EXECUTED'; result: unknown }>;
  };
  'POST /ai/actions/:id/reject': {
    response: ApiResponse<{ status: 'REJECTED' }>;
  };
}

