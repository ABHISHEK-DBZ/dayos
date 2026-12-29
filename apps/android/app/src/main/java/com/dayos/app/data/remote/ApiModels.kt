package com.dayos.app.data.remote

import com.google.gson.annotations.SerializedName

// --- Auth ---

data class LoginRequest(
    val email: String,
    val password: String
)

data class RegisterRequest(
    val email: String,
    val password: String,
    @SerializedName("full_name") val fullName: String
)

data class ProfileUpdateRequest(
    @SerializedName("full_name") val fullName: String? = null,
    @SerializedName("workspace_name") val workspaceName: String? = null
)

data class PasswordChangeRequest(
    @SerializedName("current_password") val currentPassword: String,
    @SerializedName("new_password") val newPassword: String
)

data class UserDto(
    val id: String,
    val email: String,
    @SerializedName("full_name") val fullName: String,
    @SerializedName("avatar_url") val avatarUrl: String? = null,
    @SerializedName("active_workspace_id") val activeWorkspaceId: String? = null,
    @SerializedName("workspace_name") val workspaceName: String? = null
)

data class TokenResponse(
    @SerializedName("access_token") val accessToken: String,
    @SerializedName("token_type") val tokenType: String = "bearer",
    val user: UserDto
)

// --- Dashboard ---

data class DashboardUserContextDto(
    @SerializedName("full_name") val fullName: String,
    val greeting: String,
    @SerializedName("date_formatted") val dateFormatted: String,
    val location: String,
    @SerializedName("weather_temperature") val weatherTemperature: String,
    @SerializedName("week_number") val weekNumber: Int
)

data class DashboardDeadlineDto(
    val id: String,
    val title: String,
    val type: String,
    @SerializedName("formatted_date") val formattedDate: String
)

data class DashboardRecentActivityDto(
    val id: String,
    val title: String,
    val source: String,
    @SerializedName("time_ago") val timeAgo: String,
    val type: String
)

data class DashboardFinanceSnapshotDto(
    @SerializedName("spent_minor") val spentMinor: Long,
    @SerializedName("budget_minor") val budgetMinor: Long,
    @SerializedName("expenses_minor") val expensesMinor: Long,
    @SerializedName("income_minor") val incomeMinor: Long,
    @SerializedName("savings_minor") val savingsMinor: Long,
    @SerializedName("budget_used_percent") val budgetUsedPercent: Int
)

data class DashboardOverviewDto(
    val user: DashboardUserContextDto,
    @SerializedName("daily_briefing") val dailyBriefing: String,
    @SerializedName("weekly_progress_percent") val weeklyProgressPercent: Int,
    val schedule: List<CalendarEventDto>,
    @SerializedName("priority_tasks") val priorityTasks: List<TaskDto>,
    @SerializedName("upcoming_deadlines") val upcomingDeadlines: List<DashboardDeadlineDto>,
    @SerializedName("finance_snapshot") val financeSnapshot: DashboardFinanceSnapshotDto,
    @SerializedName("recent_activities") val recentActivities: List<DashboardRecentActivityDto>
)

// --- Work (Projects & Tasks) ---

data class ProjectDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    val title: String,
    val description: String? = null,
    val category: String = "PERSONAL",
    val status: String = "ACTIVE",
    val color: String? = "#7C3AED",
    val deadline: String? = null,
    @SerializedName("progress_percent") val progressPercent: Int = 0,
    @SerializedName("task_count") val taskCount: Int = 0,
    @SerializedName("completed_task_count") val completedTaskCount: Int = 0,
    @SerializedName("created_at") val createdAt: String? = null
)

data class ProjectCreateRequest(
    val title: String,
    val description: String? = null,
    val category: String = "PERSONAL",
    val status: String = "ACTIVE",
    val color: String = "#7C3AED"
)

data class TaskDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    val title: String,
    val description: String? = null,
    val status: String = "TODO",
    val priority: String = "MEDIUM",
    @SerializedName("due_date") val dueDate: String? = null,
    @SerializedName("estimated_minutes") val estimatedMinutes: Int? = null,
    @SerializedName("project_id") val projectId: String? = null,
    val source: String = "MANUAL",
    @SerializedName("is_completed") val isCompleted: Boolean = false,
    @SerializedName("created_at") val createdAt: String? = null,
    @SerializedName("project_title") val projectTitle: String? = null
)

data class TaskCreateRequest(
    val title: String,
    val description: String? = null,
    val status: String = "TODO",
    val priority: String = "MEDIUM",
    @SerializedName("project_id") val projectId: String? = null,
    val source: String = "ANDROID"
)

data class TaskUpdateRequest(
    val title: String? = null,
    val description: String? = null,
    val status: String? = null,
    val priority: String? = null,
    @SerializedName("is_completed") val isCompleted: Boolean? = null
)

// --- Calendar ---

data class CalendarEventDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    val title: String,
    val description: String? = null,
    @SerializedName("event_type") val eventType: String = "PERSONAL",
    @SerializedName("start_time") val startTime: String,
    @SerializedName("end_time") val endTime: String,
    val location: String? = null,
    @SerializedName("meet_url") val meetUrl: String? = null,
    @SerializedName("is_all_day") val isAllDay: Boolean = false,
    @SerializedName("project_id") val projectId: String? = null
)

data class CalendarEventCreateRequest(
    val title: String,
    val description: String? = null,
    @SerializedName("event_type") val eventType: String = "PERSONAL",
    @SerializedName("start_time") val startTime: String,
    @SerializedName("end_time") val endTime: String,
    val location: String? = null,
    @SerializedName("is_all_day") val isAllDay: Boolean = false
)

// --- Finance & Khata ---

data class FinancialAccountDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    val name: String,
    @SerializedName("account_type") val accountType: String,
    @SerializedName("balance_minor") val balanceMinor: Long,
    val currency: String
)

data class TransactionDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    @SerializedName("account_id") val accountId: String,
    @SerializedName("project_id") val projectId: String? = null,
    @SerializedName("transaction_type") val transactionType: String,
    val category: String,
    @SerializedName("amount_minor") val amountMinor: Long,
    val description: String,
    @SerializedName("transaction_date") val transactionDate: String,
    @SerializedName("created_at") val createdAt: String? = null
)

data class TransactionCreateRequest(
    @SerializedName("account_id") val accountId: String,
    @SerializedName("transaction_type") val transactionType: String = "EXPENSE",
    val category: String,
    @SerializedName("amount_minor") val amountMinor: Long,
    val description: String
)

data class KhataLoanDto(
    val id: String,
    @SerializedName("workspace_id") val workspaceId: String,
    @SerializedName("contact_name") val contactName: String,
    val direction: String,
    @SerializedName("amount_minor") val amountMinor: Long,
    @SerializedName("settled_amount_minor") val settledAmountMinor: Long,
    @SerializedName("remaining_minor") val remainingMinor: Long,
    val status: String,
    @SerializedName("due_date") val dueDate: String? = null,
    val notes: String? = null,
    @SerializedName("created_at") val createdAt: String? = null
)

data class KhataLoanCreateRequest(
    @SerializedName("contact_name") val contactName: String,
    val direction: String,
    @SerializedName("amount_minor") val amountMinor: Long,
    val notes: String? = null
)

data class KhataSettlementRequest(
    @SerializedName("amount_minor") val amountMinor: Long,
    val notes: String? = null
)

data class CategoryBreakdownDto(
    val category: String,
    @SerializedName("amount_minor") val amountMinor: Long
)

data class FinanceSummaryDto(
    val currency: String = "INR",
    @SerializedName("this_month_total_spent_minor") val thisMonthTotalSpentMinor: Long,
    @SerializedName("monthly_budget_minor") val monthlyBudgetMinor: Long,
    @SerializedName("total_income_minor") val totalIncomeMinor: Long,
    @SerializedName("total_savings_minor") val totalSavingsMinor: Long,
    @SerializedName("budget_used_percent") val budgetUsedPercent: Int,
    @SerializedName("category_breakdown") val categoryBreakdown: List<CategoryBreakdownDto> = emptyList()
)

// --- AI Executive ---

data class AIChatRequest(
    val message: String,
    @SerializedName("conversation_id") val conversationId: String? = null,
    @SerializedName("voice_input") val voiceInput: Boolean = false
)

data class AIProposedActionDto(
    val id: String,
    @SerializedName("agent_name") val agentName: String,
    @SerializedName("action_type") val actionType: String,
    val title: String,
    val parameters: Map<String, Any?> = emptyMap(),
    @SerializedName("risk_level") val riskLevel: String,
    val status: String,
    @SerializedName("requires_approval") val requiresApproval: Boolean,
    @SerializedName("created_at") val createdAt: String
)

data class AIChatResponse(
    val reply: String,
    @SerializedName("conversation_id") val conversationId: String,
    @SerializedName("proposed_actions") val proposedActions: List<AIProposedActionDto> = emptyList()
)

// --- Offline Sync ---

data class SyncTaskItem(
    val title: String,
    val description: String? = null,
    val status: String = "TODO",
    val priority: String = "MEDIUM"
)

data class SyncTransactionItem(
    @SerializedName("account_id") val accountId: String = "default",
    val category: String = "General",
    @SerializedName("amount_minor") val amountMinor: Long,
    val description: String = "Mobile Quick Expense"
)

data class SyncPushRequest(
    val tasks: List<SyncTaskItem> = emptyList(),
    val transactions: List<SyncTransactionItem> = emptyList()
)

data class SyncPushResultDto(
    @SerializedName("tasks_applied") val tasksApplied: Int,
    @SerializedName("transactions_applied") val transactionsApplied: Int
)

data class SyncPushResponse(
    val status: String,
    val synced: SyncPushResultDto
)

// --- Website Parity Modules (Inbox, Contacts, College, Documents, Automations, Meetings) ---

data class EmailMessageDto(
    val id: String,
    val sender: String,
    @SerializedName("sender_email") val senderEmail: String? = null,
    val subject: String,
    val preview: String? = null,
    val tag: String = "GENERAL",
    @SerializedName("is_read") val isRead: Boolean = false
)

data class ContactDto(
    val id: String,
    val name: String,
    val email: String? = null,
    val phone: String? = null,
    val organization: String? = null,
    val role: String? = null,
    val category: String? = "PROFESSIONAL",
    val notes: String? = null
)

data class ContactCreateRequest(
    val name: String,
    val email: String? = null,
    val phone: String? = null,
    val organization: String? = null,
    val role: String? = null,
    val category: String = "PROFESSIONAL"
)

data class CourseDto(
    val id: String,
    val code: String,
    val name: String,
    val faculty: String? = null,
    val room: String? = null,
    val timing: String? = null,
    @SerializedName("attendance_percent") val attendancePercent: Int = 0,
    @SerializedName("assignments_pending") val assignmentsPending: Int = 0
)

data class CourseCreateRequest(
    val code: String,
    val name: String,
    val faculty: String? = null,
    val room: String? = null,
    val timing: String? = null,
    @SerializedName("attendance_percent") val attendancePercent: Int = 85
)

data class DocumentDto(
    val id: String,
    val title: String,
    val category: String = "PERSONAL",
    @SerializedName("doc_type") val docType: String = "Document",
    @SerializedName("size_label") val sizeLabel: String? = null
)

data class DocumentCreateRequest(
    val title: String,
    val category: String = "PERSONAL",
    @SerializedName("doc_type") val docType: String = "Notes",
    @SerializedName("size_label") val sizeLabel: String = "1.0 MB"
)

data class AutomationDto(
    val id: String,
    val name: String,
    val description: String? = null,
    @SerializedName("trigger_type") val triggerType: String? = null,
    @SerializedName("action_type") val actionType: String? = null,
    @SerializedName("is_active") val isActive: Boolean = true
)

data class AutomationCreateRequest(
    val name: String,
    val description: String? = null,
    @SerializedName("trigger_type") val triggerType: String = "SCHEDULE",
    @SerializedName("action_type") val actionType: String = "NOTIFY"
)

data class MeetingDto(
    val id: String,
    val title: String,
    val platform: String = "GOOGLE_MEET",
    val summary: String? = null
)

data class MeetingCreateRequest(
    val title: String,
    val platform: String = "GOOGLE_MEET",
    val summary: String? = null
)

data class MusicTrackDto(
    val id: String,
    val title: String,
    val artist: String = "DAYOS Focus",
    val duration: String = "3:45",
    @SerializedName("is_favorite") val isFavorite: Boolean = false
)

data class MusicStateDto(
    val tracks: List<MusicTrackDto> = emptyList(),
    @SerializedName("spotify_connected") val spotifyConnected: Boolean = false
)

data class IntegrationDto(
    val provider: String,
    val status: String = "DISCONNECTED",
    @SerializedName("connected_account") val connectedAccount: String? = null,
    @SerializedName("health_status") val healthStatus: String? = null
)


