package com.dayos.app.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.dayos.app.DayosApplication
import com.dayos.app.data.local.*
import com.dayos.app.data.remote.*
import com.dayos.app.data.sync.SyncWorker
import com.google.gson.Gson
import com.google.gson.JsonObject
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import retrofit2.HttpException

data class AiChatBubble(
    val id: String,
    val isUser: Boolean,
    val text: String,
    val proposedActions: List<AIProposedActionDto> = emptyList()
)

class DayosViewModel(application: Application) : AndroidViewModel(application) {
    private val app = application as DayosApplication
    private val repo = app.repository
    private val sessionManager = app.sessionManager
    private val realtimeClient = app.realtimeClient

    val session: StateFlow<AuthSession?> = sessionManager.session
    val baseUrl: StateFlow<String> = sessionManager.baseUrl
    val biometricEnabled: StateFlow<Boolean> = sessionManager.biometricEnabled
    val isDarkMode: StateFlow<Boolean> = sessionManager.isDarkMode
    val liveState: StateFlow<LiveState> = realtimeClient.liveState

    val dashboardOverview: StateFlow<DashboardOverviewDto?> = repo.dashboardOverview
    val financeSummary: StateFlow<FinanceSummaryDto?> = repo.financeSummary
    val accounts: StateFlow<List<FinancialAccountDto>> = repo.accounts
    val pendingAiActions: StateFlow<List<AIProposedActionDto>> = repo.pendingAiActions
    val inbox: StateFlow<List<EmailMessageDto>> = repo.inbox
    val contacts: StateFlow<List<ContactDto>> = repo.contacts
    val courses: StateFlow<List<CourseDto>> = repo.courses
    val documents: StateFlow<List<DocumentDto>> = repo.documents
    val automations: StateFlow<List<AutomationDto>> = repo.automations
    val meetings: StateFlow<List<MeetingDto>> = repo.meetings
    val musicState: StateFlow<MusicStateDto?> = repo.musicState
    val integrations: StateFlow<List<IntegrationDto>> = repo.integrations

    val tasks: StateFlow<List<TaskEntity>> = repo.tasks
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val projects: StateFlow<List<ProjectEntity>> = repo.projects
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val transactions: StateFlow<List<TransactionEntity>> = repo.transactions
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val khataLoans: StateFlow<List<KhataLoanEntity>> = repo.khataLoans
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val calendarEvents: StateFlow<List<CalendarEventEntity>> = repo.calendarEvents
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _isBusy = MutableStateFlow(false)
    val isBusy: StateFlow<Boolean> = _isBusy.asStateFlow()

    private val _statusMessage = MutableStateFlow<String?>(null)
    val statusMessage: StateFlow<String?> = _statusMessage.asStateFlow()

    private val _aiMessages = MutableStateFlow<List<AiChatBubble>>(
        listOf(
            AiChatBubble(
                id = "welcome",
                isUser = false,
                text = "DAYOS Executive Orchestrator online. Ask me to plan your day, create tasks, log expenses, or review your schedule."
            )
        )
    )
    val aiMessages: StateFlow<List<AiChatBubble>> = _aiMessages.asStateFlow()
    private var activeConversationId: String? = null

    init {
        viewModelScope.launch {
            session.collect { auth ->
                if (auth != null) {
                    realtimeClient.start()
                    SyncWorker.enqueue(app)
                    repo.refreshAll()
                } else {
                    realtimeClient.stop()
                }
            }
        }
    }

    fun clearStatusMessage() {
        _statusMessage.value = null
    }

    fun updateServerUrl(url: String) {
        sessionManager.setBaseUrl(url)
        if (session.value != null) {
            realtimeClient.restart()
            refreshAll()
        }
    }

    private fun parseApiError(e: Exception, fallback: String): String {
        if (e is HttpException) {
            val raw = try { e.response()?.errorBody()?.string() } catch (_: Exception) { null }
            if (!raw.isNullOrBlank()) {
                try {
                    val obj = Gson().fromJson(raw, JsonObject::class.java)
                    val detail = obj?.get("detail")
                    if (detail != null) {
                        return if (detail.isJsonPrimitive) detail.asString else detail.toString()
                    }
                } catch (_: Exception) {
                }
            }
            return "Request failed (HTTP ${e.code()})"
        }
        val msg = e.message.orEmpty()
        return if (
            msg.contains("Failed to connect", ignoreCase = true) ||
            msg.contains("Unable to resolve host", ignoreCase = true) ||
            msg.contains("timeout", ignoreCase = true)
        ) {
            "Network unavailable. Please check your internet connection and try again."
        } else {
            msg.ifBlank { fallback }
        }
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            _isBusy.value = true
            _statusMessage.value = null
            try {
                repo.login(email, password)
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Login failed. Check your email and password.")
            } finally {
                _isBusy.value = false
            }
        }
    }

    fun register(fullName: String, email: String, password: String) {
        viewModelScope.launch {
            _isBusy.value = true
            _statusMessage.value = null
            try {
                repo.register(fullName, email, password)
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Registration failed. Check your inputs.")
            } finally {
                _isBusy.value = false
            }
        }
    }

    fun setBiometricEnabled(enabled: Boolean) {
        sessionManager.setBiometricEnabled(enabled)
    }

    fun toggleDarkMode() {
        sessionManager.setDarkMode(!isDarkMode.value)
    }

    fun updateProfile(fullName: String, workspaceName: String?) {
        viewModelScope.launch {
            _isBusy.value = true
            try {
                repo.updateProfile(fullName, workspaceName)
                _statusMessage.value = "Profile updated"
            } catch (e: Exception) {
                _statusMessage.value = e.message ?: "Failed to update profile"
            } finally {
                _isBusy.value = false
            }
        }
    }

    fun changePassword(currentPassword: String, newPassword: String) {
        viewModelScope.launch {
            _isBusy.value = true
            try {
                repo.changePassword(currentPassword, newPassword)
                _statusMessage.value = "Password updated securely"
            } catch (e: Exception) {
                _statusMessage.value = e.message ?: "Password change failed"
            } finally {
                _isBusy.value = false
            }
        }
    }

    fun logout() {
        viewModelScope.launch {
            repo.logout()
            activeConversationId = null
            _aiMessages.value = listOf(
                AiChatBubble(
                    id = "welcome",
                    isUser = false,
                    text = "DAYOS Executive Orchestrator online. Ask me to plan your day, create tasks, log expenses, or review your schedule."
                )
            )
        }
    }

    fun refreshAll() {
        viewModelScope.launch {
            _isBusy.value = true
            try {
                repo.refreshAll()
            } catch (e: Exception) {
                _statusMessage.value = "Sync failed: ${e.message}"
            } finally {
                _isBusy.value = false
            }
        }
    }

    // --- Tasks ---

    fun createTask(title: String, priority: String = "MEDIUM", description: String? = null) {
        if (title.isBlank()) return
        viewModelScope.launch {
            repo.createTask(title.trim(), priority, description?.trim())
        }
    }

    fun toggleTask(task: TaskEntity) {
        viewModelScope.launch {
            try {
                repo.toggleTaskCompletion(task)
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not update task")
            }
        }
    }

    fun deleteTask(task: TaskEntity) {
        viewModelScope.launch {
            repo.deleteTask(task)
        }
    }

    // --- Projects ---

    fun createProject(title: String, category: String, description: String? = null) {
        if (title.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createProject(title.trim(), category, description?.trim())
            } catch (e: Exception) {
                _statusMessage.value = "Could not create project: ${e.message}"
            }
        }
    }

    fun deleteProject(projectId: String) {
        viewModelScope.launch {
            try {
                repo.deleteProject(projectId)
            } catch (e: Exception) {
                _statusMessage.value = "Could not delete project: ${e.message}"
            }
        }
    }

    // --- Calendar ---

    fun createCalendarEvent(
        title: String,
        eventType: String,
        startIso: String,
        endIso: String,
        location: String? = null
    ) {
        if (title.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createCalendarEvent(title.trim(), eventType, startIso, endIso, location?.trim())
            } catch (e: Exception) {
                _statusMessage.value = "Could not schedule event: ${e.message}"
            }
        }
    }

    // --- Finance & Khata ---

    fun createTransaction(
        description: String,
        category: String,
        amountRupees: Double,
        transactionType: String = "EXPENSE",
        accountId: String? = null
    ) {
        if (description.isBlank() || amountRupees <= 0.0) return
        val amountMinor = (amountRupees * 100).toLong()
        viewModelScope.launch {
            repo.createTransaction(description.trim(), category, amountMinor, transactionType, accountId)
        }
    }

    fun createKhataLoan(contactName: String, direction: String, amountRupees: Double, notes: String? = null) {
        if (contactName.isBlank() || amountRupees <= 0.0) return
        val amountMinor = (amountRupees * 100).toLong()
        viewModelScope.launch {
            try {
                repo.createKhataLoan(contactName.trim(), direction, amountMinor, notes?.trim())
            } catch (e: Exception) {
                _statusMessage.value = "Could not add Khata entry: ${e.message}"
            }
        }
    }

    fun settleKhataLoan(loanId: String, amountRupees: Double) {
        if (amountRupees <= 0.0) return
        val amountMinor = (amountRupees * 100).toLong()
        viewModelScope.launch {
            try {
                repo.settleKhataLoan(loanId, amountMinor)
            } catch (e: Exception) {
                _statusMessage.value = "Settlement failed: ${e.message}"
            }
        }
    }

    // --- AI Executive ---

    fun sendAiMessage(text: String, voiceInput: Boolean = false) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val userBubble = AiChatBubble(
            id = "u_${System.currentTimeMillis()}",
            isUser = true,
            text = clean
        )
        _aiMessages.value = _aiMessages.value + userBubble

        viewModelScope.launch {
            _isBusy.value = true
            try {
                val res = repo.sendAiChat(clean, activeConversationId, voiceInput)
                activeConversationId = res.conversationId
                val aiBubble = AiChatBubble(
                    id = "a_${System.currentTimeMillis()}",
                    isUser = false,
                    text = res.reply,
                    proposedActions = res.proposedActions
                )
                _aiMessages.value = _aiMessages.value + aiBubble
            } catch (e: Exception) {
                _aiMessages.value = _aiMessages.value + AiChatBubble(
                    id = "err_${System.currentTimeMillis()}",
                    isUser = false,
                    text = "Unable to reach AI Executive: ${e.message ?: "Network error"}"
                )
            } finally {
                _isBusy.value = false
            }
        }
    }

    fun approveAiAction(actionId: String) {
        viewModelScope.launch {
            try {
                repo.approveAiAction(actionId)
                _statusMessage.value = "Action approved & executed"
            } catch (e: Exception) {
                _statusMessage.value = "Approve failed: ${e.message}"
            }
        }
    }

    fun rejectAiAction(actionId: String) {
        viewModelScope.launch {
            try {
                repo.rejectAiAction(actionId)
                _statusMessage.value = "Action rejected"
            } catch (e: Exception) {
                _statusMessage.value = "Reject failed: ${e.message}"
            }
        }
    }

    fun toggleAutomation(id: String) {
        viewModelScope.launch {
            try {
                repo.toggleAutomation(id)
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Automation toggle failed")
            }
        }
    }

    fun createContact(name: String, email: String?, phone: String?, organization: String?, role: String?) {
        if (name.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createContact(name.trim(), email?.trim()?.ifBlank { null }, phone?.trim()?.ifBlank { null }, organization?.trim()?.ifBlank { null }, role?.trim()?.ifBlank { null })
                _statusMessage.value = "Contact saved"
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not save contact")
            }
        }
    }

    fun deleteContact(id: String) {
        viewModelScope.launch {
            try {
                repo.deleteContact(id)
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not delete contact")
            }
        }
    }

    fun createCourse(code: String, name: String, faculty: String?, room: String?, timing: String?) {
        if (code.isBlank() || name.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createCourse(code.trim(), name.trim(), faculty?.trim()?.ifBlank { null }, room?.trim()?.ifBlank { null }, timing?.trim()?.ifBlank { null })
                _statusMessage.value = "Course added"
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not add course")
            }
        }
    }

    fun createDocument(title: String, category: String, docType: String) {
        if (title.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createDocument(title.trim(), category, docType)
                _statusMessage.value = "Document added"
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not add document")
            }
        }
    }

    fun createAutomation(name: String, description: String?, triggerType: String, actionType: String) {
        if (name.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createAutomation(name.trim(), description?.trim()?.ifBlank { null }, triggerType, actionType)
                _statusMessage.value = "Automation created"
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not create automation")
            }
        }
    }

    fun createMeeting(title: String, platform: String, summary: String?) {
        if (title.isBlank()) return
        viewModelScope.launch {
            try {
                repo.createMeeting(title.trim(), platform, summary?.trim()?.ifBlank { null })
                _statusMessage.value = "Meeting scheduled"
            } catch (e: Exception) {
                _statusMessage.value = parseApiError(e, "Could not schedule meeting")
            }
        }
    }
}
