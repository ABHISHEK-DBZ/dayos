// DAYOS Canonical Shared TypeScript Types

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type ProjectCategory = 'COLLEGE' | 'HACKATHON' | 'STARTUP' | 'PERSONAL';
export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
export type EventType = 'CLASS' | 'MEETING' | 'HACKATHON' | 'FOCUS' | 'PERSONAL';
export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';
export type KhataDirection = 'LENT' | 'BORROWED';
export type KhataStatus = 'PENDING' | 'PARTIALLY_SETTLED' | 'SETTLED';
export type ActionApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXECUTED';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  activeWorkspaceId: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
}

export interface Task {
  id: string;
  workspaceId: string;
  projectId?: string;
  projectTitle?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  estimatedMinutes?: number;
  isCompleted: boolean;
  source: 'MANUAL' | 'AI' | 'EMAIL' | 'MEETING';
  createdAt: string;
}

export interface Project {
  id: string;
  workspaceId: string;
  title: string;
  description?: string;
  category: ProjectCategory;
  status: ProjectStatus;
  color?: string;
  progressPercent: number;
  taskCount: number;
  completedTaskCount: number;
  deadline?: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  workspaceId: string;
  projectId?: string;
  title: string;
  description?: string;
  eventType: EventType;
  startTime: string; // ISO 8601
  endTime: string;
  location?: string;
  meetUrl?: string;
  isAllDay: boolean;
}

export interface Meeting {
  id: string;
  workspaceId: string;
  eventId?: string;
  title: string;
  platform: 'GOOGLE_MEET' | 'ZOOM' | 'DISCORD' | 'IN_PERSON';
  summary?: string;
  decisions: string[];
  actionItems: Array<{ task: string; owner?: string; dueDate?: string }>;
  transcriptUrl?: string;
  createdAt: string;
}

export interface FinancialAccount {
  id: string;
  workspaceId: string;
  name: string;
  accountType: 'BANK' | 'CASH' | 'WALLET' | 'CREDIT';
  balanceMinor: number; // In paise (100 paise = 1 INR)
  currency: string;
}

export interface Transaction {
  id: string;
  workspaceId: string;
  accountId: string;
  projectId?: string;
  transactionType: TransactionType;
  category: string;
  amountMinor: number; // Always positive integer in paise
  description: string;
  transactionDate: string;
  createdAt: string;
}

export interface KhataLoan {
  id: string;
  workspaceId: string;
  contactName: string;
  direction: KhataDirection;
  amountMinor: number;
  settledAmountMinor: number;
  remainingMinor: number;
  status: KhataStatus;
  dueDate?: string;
  notes?: string;
  createdAt: string;
}

export interface FinanceSummary {
  currency: string;
  thisMonthTotalSpentMinor: number;
  monthlyBudgetMinor: number;
  totalIncomeMinor: number;
  totalSavingsMinor: number;
  budgetUsedPercent: number;
  categoryBreakdown: Array<{
    category: string;
    amountMinor: number;
    percentage: number;
  }>;
}

export interface Contact {
  id: string;
  workspaceId: string;
  name: string;
  email?: string;
  phone?: string;
  organization?: string;
  role?: string;
  category: 'COLLEGE' | 'PROFESSIONAL' | 'HACKATHON' | 'FRIEND';
  notes?: string;
  lastContactedAt?: string;
  nextFollowupDate?: string;
}

export interface AIProposedAction {
  actionId: string;
  agentName: string;
  actionType: string;
  title: string;
  parameters: Record<string, unknown>;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  status: ActionApprovalStatus;
  createdAt: string;
}

export interface DashboardOverview {
  user: {
    fullName: string;
    greeting: string;
    dateFormatted: string;
    location: string;
    weatherTemperature: string;
    weekNumber: number;
  };
  dailyBriefing: string;
  weeklyProgressPercent: number;
  schedule: CalendarEvent[];
  priorityTasks: Task[];
  upcomingDeadlines: Array<{
    id: string;
    title: string;
    type: 'HACKATHON' | 'ASSIGNMENT' | 'MEETING';
    formattedDate: string;
  }>;
  financeSnapshot: {
    spentMinor: number;
    budgetMinor: number;
    expensesMinor: number;
    incomeMinor: number;
    savingsMinor: number;
  };
  recentActivities: Array<{
    id: string;
    title: string;
    source: string;
    timeAgo: string;
    type: 'EMAIL' | 'MEETING' | 'EXPENSE' | 'TASK';
  }>;
}

