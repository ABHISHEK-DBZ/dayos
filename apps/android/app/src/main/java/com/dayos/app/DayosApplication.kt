package com.dayos.app

import android.app.Application
import com.dayos.app.data.local.DAYOSDatabase
import com.dayos.app.data.remote.ApiClient
import com.dayos.app.data.remote.RealtimeClient
import com.dayos.app.data.remote.SessionManager
import com.dayos.app.data.repository.DAYOSRepository

class DayosApplication : Application() {
    val sessionManager: SessionManager by lazy { SessionManager(this) }
    val apiClient: ApiClient by lazy { ApiClient(sessionManager) }
    val database: DAYOSDatabase by lazy { DAYOSDatabase.getDatabase(this) }
    val realtimeClient: RealtimeClient by lazy { RealtimeClient(apiClient, sessionManager) }
    val repository: DAYOSRepository by lazy {
        DAYOSRepository(
            context = this,
            db = database,
            api = apiClient.apiService,
            sessionManager = sessionManager,
            realtimeClient = realtimeClient
        )
    }
}
