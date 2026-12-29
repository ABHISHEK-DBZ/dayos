package com.dayos.app.data.remote

import retrofit2.http.*

interface DayosApiService {

    // System
    @GET("api/v1/system/health")
    suspend fun health(): Map<String, Any?>

    // Auth
    @POST("api/v1/auth/login")
    suspend fun login(@Body body: LoginRequest): TokenResponse

    @POST("api/v1/auth/register")
    suspend fun register(@Body body: RegisterRequest): TokenResponse

    @GET("api/v1/auth/me")
    suspend fun me(): UserDto

    @PATCH("api/v1/auth/me")
    suspend fun updateProfile(@Body body: ProfileUpdateRequest): UserDto

    @POST("api/v1/auth/change-password")
    suspend fun changePassword(@Body body: PasswordChangeRequest): Map<String, Any?>

    // Dashboard
    @GET("api/v1/dashboard/overview")
    suspend fun getDashboardOverview(): DashboardOverviewDto

    // Tasks
    @GET("api/v1/tasks")
    suspend fun getTasks(): List<TaskDto>

    @POST("api/v1/tasks")
    suspend fun createTask(@Body body: TaskCreateRequest): TaskDto

    @PATCH("api/v1/tasks/{id}")
    suspend fun updateTask(@Path("id") id: String, @Body body: TaskUpdateRequest): TaskDto

    @DELETE("api/v1/tasks/{id}")
    suspend fun deleteTask(@Path("id") id: String)

    // Projects
    @GET("api/v1/projects")
    suspend fun getProjects(): List<ProjectDto>

    @POST("api/v1/projects")
    suspend fun createProject(@Body body: ProjectCreateRequest): ProjectDto

    @DELETE("api/v1/projects/{id}")
    suspend fun deleteProject(@Path("id") id: String)

    // Calendar
    @GET("api/v1/calendar/events")
    suspend fun getCalendarEvents(): List<CalendarEventDto>

    @POST("api/v1/calendar/events")
    suspend fun createCalendarEvent(@Body body: CalendarEventCreateRequest): CalendarEventDto

    // Finance & Khata
    @GET("api/v1/finance/summary")
    suspend fun getFinanceSummary(): FinanceSummaryDto

    @GET("api/v1/finance/accounts")
    suspend fun getFinancialAccounts(): List<FinancialAccountDto>

    @GET("api/v1/finance/transactions")
    suspend fun getTransactions(): List<TransactionDto>

    @POST("api/v1/finance/transactions")
    suspend fun createTransaction(@Body body: TransactionCreateRequest): TransactionDto

    @GET("api/v1/finance/khata")
    suspend fun getKhataLoans(): List<KhataLoanDto>

    @POST("api/v1/finance/khata")
    suspend fun createKhataLoan(@Body body: KhataLoanCreateRequest): KhataLoanDto

    @POST("api/v1/finance/khata/{id}/settle")
    suspend fun settleKhataLoan(
        @Path("id") id: String,
        @Body body: KhataSettlementRequest
    ): KhataLoanDto

    // AI Executive
    @POST("api/v1/ai/chat")
    suspend fun aiChat(@Body body: AIChatRequest): AIChatResponse

    @GET("api/v1/ai/actions/pending")
    suspend fun getPendingAiActions(): List<AIProposedActionDto>

    @POST("api/v1/ai/actions/{id}/approve")
    suspend fun approveAiAction(@Path("id") id: String): Map<String, Any?>

    @POST("api/v1/ai/actions/{id}/reject")
    suspend fun rejectAiAction(@Path("id") id: String): Map<String, Any?>

    // Offline Sync
    @POST("api/v1/sync/push")
    suspend fun pushSync(@Body body: SyncPushRequest): SyncPushResponse

    // Website Parity Modules
    @GET("api/v1/inbox")
    suspend fun getInbox(): List<EmailMessageDto>

    @GET("api/v1/contacts")
    suspend fun getContacts(): List<ContactDto>

    @POST("api/v1/contacts")
    suspend fun createContact(@Body body: ContactCreateRequest): ContactDto

    @DELETE("api/v1/contacts/{id}")
    suspend fun deleteContact(@Path("id") id: String)

    @GET("api/v1/academic/courses")
    suspend fun getCourses(): List<CourseDto>

    @POST("api/v1/academic/courses")
    suspend fun createCourse(@Body body: CourseCreateRequest): CourseDto

    @GET("api/v1/documents")
    suspend fun getDocuments(): List<DocumentDto>

    @POST("api/v1/documents")
    suspend fun createDocument(@Body body: DocumentCreateRequest): DocumentDto

    @GET("api/v1/automations")
    suspend fun getAutomations(): List<AutomationDto>

    @POST("api/v1/automations")
    suspend fun createAutomation(@Body body: AutomationCreateRequest): AutomationDto

    @PATCH("api/v1/automations/{id}/toggle")
    suspend fun toggleAutomation(@Path("id") id: String): Map<String, Any?>

    @GET("api/v1/calendar/meetings")
    suspend fun getMeetings(): List<MeetingDto>

    @POST("api/v1/calendar/meetings")
    suspend fun createMeeting(@Body body: MeetingCreateRequest): MeetingDto

    @GET("api/v1/music/state")
    suspend fun getMusicState(): MusicStateDto

    @GET("api/v1/integrations")
    suspend fun getIntegrations(): List<IntegrationDto>
}
