package com.dayos.app.data.repository

import android.content.Context
import com.dayos.app.data.local.*
import com.dayos.app.data.remote.*
import com.dayos.app.data.sync.SyncWorker
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant

class DAYOSRepository(
    private val context: Context,
    private val db: DAYOSDatabase,
    private val api: DayosApiService,
    val sessionManager: SessionManager,
    val realtimeClient: RealtimeClient
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    val tasks: Flow<List<TaskEntity>> = db.taskDao().getAllTasks()
    val projects: Flow<List<ProjectEntity>> = db.projectDao().getAllProjects()
    val transactions: Flow<List<TransactionEntity>> = db.transactionDao().getAllTransactions()
    val khataLoans: Flow<List<KhataLoanEntity>> = db.khataDao().getAllLoans()
    val calendarEvents: Flow<List<CalendarEventEntity>> = db.calendarDao().getAllEvents()

    private val _dashboardOverview = MutableStateFlow<DashboardOverviewDto?>(null)
    val dashboardOverview: StateFlow<DashboardOverviewDto?> = _dashboardOverview.asStateFlow()

    private val _financeSummary = MutableStateFlow<FinanceSummaryDto?>(null)
    val financeSummary: StateFlow<FinanceSummaryDto?> = _financeSummary.asStateFlow()

    private val _accounts = MutableStateFlow<List<FinancialAccountDto>>(emptyList())
    val accounts: StateFlow<List<FinancialAccountDto>> = _accounts.asStateFlow()

    private val _pendingAiActions = MutableStateFlow<List<AIProposedActionDto>>(emptyList())
    val pendingAiActions: StateFlow<List<AIProposedActionDto>> = _pendingAiActions.asStateFlow()

    private val _inbox = MutableStateFlow<List<EmailMessageDto>>(emptyList())
    val inbox: StateFlow<List<EmailMessageDto>> = _inbox.asStateFlow()

    private val _contacts = MutableStateFlow<List<ContactDto>>(emptyList())
    val contacts: StateFlow<List<ContactDto>> = _contacts.asStateFlow()

    private val _courses = MutableStateFlow<List<CourseDto>>(emptyList())
    val courses: StateFlow<List<CourseDto>> = _courses.asStateFlow()

    private val _documents = MutableStateFlow<List<DocumentDto>>(emptyList())
    val documents: StateFlow<List<DocumentDto>> = _documents.asStateFlow()

    private val _automations = MutableStateFlow<List<AutomationDto>>(emptyList())
    val automations: StateFlow<List<AutomationDto>> = _automations.asStateFlow()

    private val _meetings = MutableStateFlow<List<MeetingDto>>(emptyList())
    val meetings: StateFlow<List<MeetingDto>> = _meetings.asStateFlow()

    private val _musicState = MutableStateFlow<MusicStateDto?>(null)
    val musicState: StateFlow<MusicStateDto?> = _musicState.asStateFlow()

    private val _integrations = MutableStateFlow<List<IntegrationDto>>(emptyList())
    val integrations: StateFlow<List<IntegrationDto>> = _integrations.asStateFlow()

    init {
        scope.launch {
            realtimeClient.mutations.collect { path ->
                handleRealtimeMutation(path)
            }
        }
    }

    private suspend fun handleRealtimeMutation(path: String) {
        if (sessionManager.getAccessToken().isNullOrBlank()) return
        when {
            path.contains("/tasks") -> {
                refreshTasks()
                refreshDashboard()
                refreshProjects()
            }
            path.contains("/projects") -> {
                refreshProjects()
                refreshDashboard()
            }
            path.contains("/calendar") -> {
                refreshCalendar()
                refreshDashboard()
            }
            path.contains("/finance") || path.contains("/khata") -> {
                refreshFinance()
                refreshDashboard()
            }
            path.contains("/ai") -> {
                refreshPendingAiActions()
                refreshAll()
            }
            else -> refreshAll()
        }
    }

    // --- Auth ---

    suspend fun login(email: String, password: String): AuthSession {
        val resp = api.login(LoginRequest(email.trim(), password))
        sessionManager.saveSession(resp.accessToken, resp.user)
        realtimeClient.start()
        refreshAll()
        return sessionManager.session.value!!
    }

    suspend fun register(fullName: String, email: String, password: String): AuthSession {
        val resp = api.register(RegisterRequest(email.trim(), password, fullName.trim()))
        sessionManager.saveSession(resp.accessToken, resp.user)
        realtimeClient.start()
        refreshAll()
        return sessionManager.session.value!!
    }

    suspend fun updateProfile(fullName: String, workspaceName: String? = null): UserDto {
        val updated = api.updateProfile(
            ProfileUpdateRequest(
                fullName = fullName.trim().ifBlank { null },
                workspaceName = workspaceName?.trim()?.ifBlank { null }
            )
        )
        val token = sessionManager.getAccessToken()
        if (!token.isNullOrBlank()) {
            sessionManager.saveSession(token, updated)
        }
        refreshDashboard()
        return updated
    }

    suspend fun changePassword(currentPassword: String, newPassword: String) {
        api.changePassword(PasswordChangeRequest(currentPassword, newPassword))
    }

    suspend fun logout() {
        realtimeClient.stop()
        sessionManager.clearSession()
        withContext(Dispatchers.IO) {
            db.clearAllTables()
        }
        _dashboardOverview.value = null
        _financeSummary.value = null
        _accounts.value = emptyList()
        _pendingAiActions.value = emptyList()
        _inbox.value = emptyList()
        _contacts.value = emptyList()
        _courses.value = emptyList()
        _documents.value = emptyList()
        _automations.value = emptyList()
        _meetings.value = emptyList()
        _musicState.value = null
        _integrations.value = emptyList()
    }

    // --- Full & Targeted Refresh ---

    suspend fun refreshAll() {
        if (sessionManager.getAccessToken().isNullOrBlank()) return
        coroutineScopeCatching { refreshDashboard() }
        coroutineScopeCatching { refreshTasks() }
        coroutineScopeCatching { refreshProjects() }
        coroutineScopeCatching { refreshCalendar() }
        coroutineScopeCatching { refreshFinance() }
        coroutineScopeCatching { refreshPendingAiActions() }
        coroutineScopeCatching { refreshModules() }
    }

    suspend fun refreshModules() {
        coroutineScopeCatching { _inbox.value = api.getInbox() }
        coroutineScopeCatching { _contacts.value = api.getContacts() }
        coroutineScopeCatching { _courses.value = api.getCourses() }
        coroutineScopeCatching { _documents.value = api.getDocuments() }
        coroutineScopeCatching { _automations.value = api.getAutomations() }
        coroutineScopeCatching { _meetings.value = api.getMeetings() }
        coroutineScopeCatching { _musicState.value = api.getMusicState() }
        coroutineScopeCatching { _integrations.value = api.getIntegrations() }
    }

    suspend fun toggleAutomation(id: String) {
        api.toggleAutomation(id)
        _automations.value = api.getAutomations()
    }

    suspend fun createContact(name: String, email: String?, phone: String?, organization: String?, role: String?) {
        api.createContact(ContactCreateRequest(name, email, phone, organization, role))
        _contacts.value = api.getContacts()
    }

    suspend fun deleteContact(id: String) {
        api.deleteContact(id)
        _contacts.value = api.getContacts()
    }

    suspend fun createCourse(code: String, name: String, faculty: String?, room: String?, timing: String?) {
        api.createCourse(CourseCreateRequest(code, name, faculty, room, timing))
        _courses.value = api.getCourses()
    }

    suspend fun createDocument(title: String, category: String, docType: String) {
        api.createDocument(DocumentCreateRequest(title, category, docType))
        _documents.value = api.getDocuments()
    }

    suspend fun createAutomation(name: String, description: String?, triggerType: String, actionType: String) {
        api.createAutomation(AutomationCreateRequest(name, description, triggerType, actionType))
        _automations.value = api.getAutomations()
    }

    suspend fun createMeeting(title: String, platform: String, summary: String?) {
        api.createMeeting(MeetingCreateRequest(title, platform, summary))
        _meetings.value = api.getMeetings()
    }

    private inline fun coroutineScopeCatching(block: () -> Unit) {
        try {
            block()
        } catch (_: Exception) {
        }
    }

    suspend fun refreshDashboard() {
        val overview = api.getDashboardOverview()
        _dashboardOverview.value = overview
    }

    suspend fun refreshTasks() {
        val remote = api.getTasks()
        db.taskDao().clearCleanTasks()
        db.taskDao().insertTasks(remote.map { it.toEntity() })
    }

    suspend fun refreshProjects() {
        val remote = api.getProjects()
        db.projectDao().clearAll()
        db.projectDao().insertProjects(remote.map { it.toEntity() })
    }

    suspend fun refreshCalendar() {
        val remote = api.getCalendarEvents()
        db.calendarDao().clearAll()
        db.calendarDao().insertEvents(remote.map { it.toEntity() })
    }

    suspend fun refreshFinance() {
        val summary = api.getFinanceSummary()
        _financeSummary.value = summary

        val remoteAccounts = api.getFinancialAccounts()
        _accounts.value = remoteAccounts

        val remoteTx = api.getTransactions()
        db.transactionDao().clearCleanTransactions()
        db.transactionDao().insertTransactions(remoteTx.map { it.toEntity() })

        val remoteKhata = api.getKhataLoans()
        db.khataDao().clearCleanLoans()
        db.khataDao().insertLoans(remoteKhata.map { it.toEntity() })
    }

    suspend fun refreshPendingAiActions() {
        _pendingAiActions.value = api.getPendingAiActions()
    }

    // --- Mutations (Online-first with Offline Room + WorkManager fallback) ---

    suspend fun createTask(title: String, priority: String = "MEDIUM", description: String? = null) {
        try {
            val created = api.createTask(
                TaskCreateRequest(title = title, description = description, priority = priority)
            )
            db.taskDao().insertTask(created.toEntity())
            refreshDashboard()
        } catch (_: Exception) {
            db.taskDao().insertTask(
                TaskEntity(title = title, description = description, priority = priority, isDirty = true)
            )
            SyncWorker.enqueue(context)
        }
    }

    suspend fun toggleTaskCompletion(task: TaskEntity) {
        val nextDone = !task.isCompleted
        val nextStatus = if (nextDone) "DONE" else "TODO"
        val optimistic = task.copy(
            isCompleted = nextDone,
            status = nextStatus,
            localUpdatedAt = System.currentTimeMillis()
        )
        db.taskDao().updateTask(optimistic)
        try {
            val updated = api.updateTask(
                task.id,
                TaskUpdateRequest(isCompleted = nextDone, status = nextStatus)
            )
            db.taskDao().insertTask(updated.toEntity())
            refreshDashboard()
        } catch (e: Exception) {
            // Revert optimistic update instead of setting isDirty=true, preventing duplicate sync/push rows
            db.taskDao().updateTask(task)
            throw e
        }
    }

    suspend fun deleteTask(task: TaskEntity) {
        db.taskDao().deleteById(task.id)
        try {
            api.deleteTask(task.id)
            refreshDashboard()
        } catch (_: Exception) {
            // Re-sync will restore if delete failed remotely
        }
    }

    suspend fun createProject(title: String, category: String, description: String? = null) {
        try {
            val created = api.createProject(
                ProjectCreateRequest(title = title, category = category, description = description)
            )
            db.projectDao().insertProjects(listOf(created.toEntity()))
            refreshDashboard()
        } catch (_: Exception) {
            db.projectDao().insertProjects(
                listOf(ProjectEntity(title = title, category = category, description = description))
            )
        }
    }

    suspend fun deleteProject(projectId: String) {
        db.projectDao().deleteById(projectId)
        try {
            api.deleteProject(projectId)
            refreshDashboard()
        } catch (_: Exception) {
        }
    }

    suspend fun createCalendarEvent(
        title: String,
        eventType: String,
        startTimeIso: String,
        endTimeIso: String,
        location: String? = null
    ) {
        try {
            val created = api.createCalendarEvent(
                CalendarEventCreateRequest(
                    title = title,
                    eventType = eventType,
                    startTime = startTimeIso,
                    endTime = endTimeIso,
                    location = location
                )
            )
            db.calendarDao().insertEvent(created.toEntity())
            refreshDashboard()
        } catch (_: Exception) {
            db.calendarDao().insertEvent(
                CalendarEventEntity(
                    title = title,
                    eventType = eventType,
                    startTime = startTimeIso,
                    endTime = endTimeIso,
                    location = location
                )
            )
        }
    }

    suspend fun createTransaction(
        description: String,
        category: String,
        amountMinor: Long,
        transactionType: String = "EXPENSE",
        accountIdOverride: String? = null
    ) {
        val accountId = accountIdOverride ?: _accounts.value.firstOrNull()?.id ?: "default"
        try {
            val created = api.createTransaction(
                TransactionCreateRequest(
                    accountId = accountId,
                    transactionType = transactionType,
                    category = category,
                    amountMinor = amountMinor,
                    description = description
                )
            )
            db.transactionDao().insertTransaction(created.toEntity())
            refreshFinance()
            refreshDashboard()
        } catch (_: Exception) {
            db.transactionDao().insertTransaction(
                TransactionEntity(
                    accountId = accountId,
                    description = description,
                    category = category,
                    amountMinor = amountMinor,
                    transactionType = transactionType,
                    isDirty = true
                )
            )
            SyncWorker.enqueue(context)
        }
    }

    suspend fun createKhataLoan(
        contactName: String,
        direction: String,
        amountMinor: Long,
        notes: String? = null
    ) {
        try {
            val created = api.createKhataLoan(
                KhataLoanCreateRequest(
                    contactName = contactName,
                    direction = direction,
                    amountMinor = amountMinor,
                    notes = notes
                )
            )
            db.khataDao().insertLoan(created.toEntity())
            refreshFinance()
        } catch (_: Exception) {
            db.khataDao().insertLoan(
                KhataLoanEntity(
                    contactName = contactName,
                    direction = direction,
                    amountMinor = amountMinor,
                    remainingMinor = amountMinor,
                    notes = notes,
                    isDirty = true
                )
            )
        }
    }

    suspend fun settleKhataLoan(loanId: String, amountMinor: Long, notes: String? = null) {
        try {
            val updated = api.settleKhataLoan(loanId, KhataSettlementRequest(amountMinor, notes))
            db.khataDao().insertLoan(updated.toEntity())
            refreshFinance()
        } catch (_: Exception) {
            val current = db.khataDao().getAllLoans().first().find { it.id == loanId } ?: return
            val settled = (current.settledAmountMinor + amountMinor).coerceAtMost(current.amountMinor)
            val remaining = (current.amountMinor - settled).coerceAtLeast(0L)
            db.khataDao().updateLoan(
                current.copy(
                    settledAmountMinor = settled,
                    remainingMinor = remaining,
                    status = if (remaining == 0L) "SETTLED" else "PARTIAL",
                    isDirty = true
                )
            )
        }
    }

    // --- AI Executive ---

    suspend fun sendAiChat(
        message: String,
        conversationId: String?,
        voiceInput: Boolean = false
    ): AIChatResponse {
        val response = api.aiChat(AIChatRequest(message, conversationId, voiceInput))
        refreshPendingAiActions()
        return response
    }

    suspend fun approveAiAction(actionId: String) {
        api.approveAiAction(actionId)
        refreshPendingAiActions()
        refreshAll()
    }

    suspend fun rejectAiAction(actionId: String) {
        api.rejectAiAction(actionId)
        refreshPendingAiActions()
    }

    // --- Mappers ---

    private fun TaskDto.toEntity() = TaskEntity(
        id = id,
        title = title,
        description = description,
        status = status,
        priority = priority,
        dueDate = dueDate,
        projectId = projectId,
        projectTitle = projectTitle,
        isCompleted = isCompleted,
        isDirty = false,
        localUpdatedAt = System.currentTimeMillis()
    )

    private fun ProjectDto.toEntity() = ProjectEntity(
        id = id,
        title = title,
        description = description,
        category = category,
        status = status,
        color = color ?: "#7C3AED",
        progressPercent = progressPercent,
        taskCount = taskCount,
        completedTaskCount = completedTaskCount,
        deadline = deadline
    )

    private fun CalendarEventDto.toEntity() = CalendarEventEntity(
        id = id,
        title = title,
        description = description,
        eventType = eventType,
        startTime = startTime,
        endTime = endTime,
        location = location
    )

    private fun TransactionDto.toEntity(): TransactionEntity {
        val millis = try {
            Instant.parse(transactionDate).toEpochMilli()
        } catch (_: Exception) {
            System.currentTimeMillis()
        }
        return TransactionEntity(
            id = id,
            accountId = accountId,
            description = description,
            category = category,
            amountMinor = amountMinor,
            transactionType = transactionType,
            transactionDate = millis,
            dateLabel = transactionDate.take(10),
            isDirty = false
        )
    }

    private fun KhataLoanDto.toEntity() = KhataLoanEntity(
        id = id,
        contactName = contactName,
        direction = direction,
        amountMinor = amountMinor,
        settledAmountMinor = settledAmountMinor,
        remainingMinor = remainingMinor,
        status = status,
        notes = notes,
        isDirty = false
    )
}
