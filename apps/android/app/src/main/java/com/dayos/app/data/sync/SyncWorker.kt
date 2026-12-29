package com.dayos.app.data.sync

import android.content.Context
import androidx.work.*
import com.dayos.app.DayosApplication
import com.dayos.app.data.remote.SyncPushRequest
import com.dayos.app.data.remote.SyncTaskItem
import com.dayos.app.data.remote.SyncTransactionItem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class SyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        try {
            val app = applicationContext as? DayosApplication ?: return@withContext Result.failure()
            if (app.sessionManager.getAccessToken().isNullOrBlank()) {
                return@withContext Result.success()
            }

            val db = app.database
            val dirtyTasks = db.taskDao().getDirtyTasks()
            val dirtyTransactions = db.transactionDao().getDirtyTransactions()

            if (dirtyTasks.isEmpty() && dirtyTransactions.isEmpty()) {
                return@withContext Result.success()
            }

            val payload = SyncPushRequest(
                tasks = dirtyTasks.map {
                    SyncTaskItem(
                        title = it.title,
                        description = it.description,
                        status = it.status,
                        priority = it.priority
                    )
                },
                transactions = dirtyTransactions.map {
                    SyncTransactionItem(
                        accountId = it.accountId.ifBlank { "default" },
                        category = it.category,
                        amountMinor = it.amountMinor,
                        description = it.description
                    )
                }
            )

            app.apiClient.apiService.pushSync(payload)

            dirtyTasks.forEach { task ->
                db.taskDao().updateTask(task.copy(isDirty = false))
            }
            dirtyTransactions.forEach { tx ->
                db.transactionDao().updateTransaction(tx.copy(isDirty = false))
            }

            app.repository.refreshAll()
            Result.success()
        } catch (_: Exception) {
            Result.retry()
        }
    }

    companion object {
        private const val WORK_NAME = "dayos_offline_sync"

        fun enqueue(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()
            val request = OneTimeWorkRequestBuilder<SyncWorker>()
                .setConstraints(constraints)
                .build()
            WorkManager.getInstance(context)
                .enqueueUniqueWork(WORK_NAME, ExistingWorkPolicy.REPLACE, request)
        }
    }
}
